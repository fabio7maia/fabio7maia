import { contactSubmissionSchema } from "@fabio7maia/domain";
import { z } from "zod";
import { formatNotification } from "./format.ts";
import { hashIp, safeEqual } from "./ip-hash.ts";
import type { ContactRepository } from "./repository.ts";
import { sendTelegramMessage, TelegramError } from "./telegram.ts";
import { TurnstileUnavailable, verifyTurnstile } from "./turnstile.ts";

export const maxBodyBytes = 16 * 1024;
export const perIpLimit = 5;
export const perIpWindowMs = 60 * 60 * 1000;
export const globalLimit = 30;
export const globalWindowMs = 60 * 60 * 1000;
export const ingestTokenHeader = "x-contact-ingest-token";

export type ContactConfig = {
	ingestToken?: string | undefined;
	turnstileSecret?: string | undefined;
	telegramBotToken?: string | undefined;
	telegramChatId?: string | undefined;
	ipHashSecret?: string | undefined;
};

export type ContactDeps = {
	config: ContactConfig;
	repository: ContactRepository;
	fetch: typeof fetch;
	/** Keeps the Worker alive for work that outlives the response. */
	waitUntil: (promise: Promise<unknown>) => void;
	now?: () => Date;
	randomUUID?: () => string;
};

function json(body: unknown, status: number, headers?: Record<string, string>): Response {
	return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

function describeError(error: unknown): string {
	const text = error instanceof Error ? error.message : "Unknown error";
	return text.slice(0, 500);
}

/**
 * Handles `POST /api/public/contact`. Order of checks: ingest token (401, 503 when unset on the
 * server), content type (415), body size (413), body shape (400), rate limits (429), Turnstile
 * (400, 502), insert (201). A D1 failure propagates so the framework answers 500.
 */
export async function handleContactSubmission(
	request: Request,
	deps: ContactDeps,
): Promise<Response> {
	const { config, repository } = deps;
	if (config.ingestToken === undefined) {
		console.error("CONTACT_INGEST_TOKEN is not configured; contact submissions are refused");
		return json({ error: "unavailable" }, 503);
	}
	const presented = request.headers.get(ingestTokenHeader);
	if (presented === null || !(await safeEqual(presented, config.ingestToken))) {
		return json({ error: "unauthorized" }, 401);
	}
	if (!(request.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) {
		return json({ error: "unsupported_media_type" }, 415);
	}
	const declared = Number(request.headers.get("content-length"));
	if (Number.isFinite(declared) && declared > maxBodyBytes) {
		return json({ error: "too_large" }, 413);
	}
	const raw = await request.text();
	if (new TextEncoder().encode(raw).length > maxBodyBytes) {
		return json({ error: "too_large" }, 413);
	}
	let payload: unknown;
	try {
		payload = JSON.parse(raw);
	} catch {
		return json({ error: "invalid", fields: {} }, 400);
	}
	const parsed = contactSubmissionSchema.safeParse(payload);
	if (!parsed.success) {
		return json({ error: "invalid", fields: z.flattenError(parsed.error).fieldErrors }, 400);
	}
	const { turnstileToken, clientIp, ...message } = parsed.data;

	const now = (deps.now ?? (() => new Date()))();
	const ipHash =
		config.ipHashSecret === undefined ? null : await hashIp(config.ipHashSecret, clientIp);
	const ipSince = new Date(now.getTime() - perIpWindowMs).toISOString();
	const globalSince = new Date(now.getTime() - globalWindowMs).toISOString();
	const [fromIp, overall] = await Promise.all([
		ipHash === null ? Promise.resolve(0) : repository.countSince(ipSince, ipHash),
		repository.countSince(globalSince),
	]);
	if (fromIp >= perIpLimit) {
		return json({ error: "rate_limited" }, 429, {
			"Retry-After": String(perIpWindowMs / 1000),
		});
	}
	if (overall >= globalLimit) {
		return json({ error: "rate_limited" }, 429, {
			"Retry-After": String(globalWindowMs / 1000),
		});
	}

	if (config.turnstileSecret !== undefined) {
		if (turnstileToken === undefined) return json({ error: "turnstile" }, 400);
		try {
			const result = await verifyTurnstile({
				secret: config.turnstileSecret,
				token: turnstileToken,
				remoteIp: clientIp,
				fetch: deps.fetch,
			});
			if (!result.success) {
				console.warn("Turnstile refused a token", result.errorCodes);
				return json({ error: "turnstile" }, 400);
			}
		} catch (error) {
			if (!(error instanceof TurnstileUnavailable)) throw error;
			console.error("Turnstile verification failed", describeError(error));
			return json({ error: "turnstile_unavailable" }, 502);
		}
	}

	const notify = config.telegramBotToken !== undefined && config.telegramChatId !== undefined;
	const id = (deps.randomUUID ?? (() => crypto.randomUUID()))();
	const createdAt = now.toISOString();
	await repository.insert({
		id,
		...message,
		ipHash,
		notificationState: notify ? "pending" : "disabled",
		createdAt,
		updatedAt: createdAt,
	});

	if (config.telegramBotToken !== undefined && config.telegramChatId !== undefined) {
		deps.waitUntil(
			notifyTelegram({
				id,
				botToken: config.telegramBotToken,
				chatId: config.telegramChatId,
				text: formatNotification(message),
				deps,
			}),
		);
	}
	return json({ id }, 201);
}

export type NotifyInput = {
	id: string;
	botToken: string;
	chatId: string;
	text: string;
	deps: ContactDeps;
};

/** Never rejects: the outcome is stored on the row and the failure is logged without the URL. */
export async function notifyTelegram(input: NotifyInput): Promise<void> {
	const { id, deps } = input;
	const clock = deps.now ?? (() => new Date());
	let outcome: { state: "sent" | "failed"; error: string | null };
	try {
		await sendTelegramMessage({
			botToken: input.botToken,
			chatId: input.chatId,
			text: input.text,
			fetch: deps.fetch,
		});
		outcome = { state: "sent", error: null };
	} catch (error) {
		const detail =
			error instanceof TelegramError
				? { code: error.code, description: error.message }
				: { code: undefined, description: "Unexpected error sending the notification" };
		console.error("Telegram notification failed", id, detail);
		outcome = { state: "failed", error: describeError(new Error(detail.description)) };
	}
	try {
		await deps.repository.recordNotification(id, { ...outcome, at: clock().toISOString() });
	} catch (error) {
		console.error("Could not record the notification outcome", id, describeError(error));
	}
}
