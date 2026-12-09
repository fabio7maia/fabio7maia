import { z } from "zod";

export const telegramMaxText = 4_096;

const responseSchema = z.object({
	ok: z.boolean(),
	error_code: z.number().optional(),
	description: z.string().optional(),
});

/**
 * The bot token is part of the request URL, so this error carries only the Telegram error code
 * and description, never the URL or the underlying fetch error.
 */
export class TelegramError extends Error {
	readonly code: number | undefined;
	constructor(message: string, code?: number) {
		super(message);
		this.name = "TelegramError";
		this.code = code;
	}
}

type SendInput = {
	botToken: string;
	chatId: string;
	text: string;
	fetch: typeof fetch;
	timeoutMs?: number;
};

export async function sendTelegramMessage(input: SendInput): Promise<void> {
	if (input.text.length > telegramMaxText) {
		throw new TelegramError(`Message exceeds ${telegramMaxText} characters`);
	}
	let response: Response;
	try {
		response = await input.fetch(`https://api.telegram.org/bot${input.botToken}/sendMessage`, {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({
				chat_id: input.chatId,
				text: input.text,
				link_preview_options: { is_disabled: true },
			}),
			signal: AbortSignal.timeout(input.timeoutMs ?? 5_000),
		});
	} catch (error) {
		const reason = error instanceof Error ? error.name : "unknown error";
		throw new TelegramError(`Telegram request failed (${reason})`);
	}
	let body: unknown;
	try {
		body = await response.json();
	} catch {
		throw new TelegramError(`Telegram answered ${response.status} with a non-JSON body`);
	}
	const parsed = responseSchema.safeParse(body);
	if (!parsed.success) {
		throw new TelegramError(`Telegram answered ${response.status} with an unexpected body`);
	}
	if (!parsed.data.ok) {
		throw new TelegramError(
			parsed.data.description ?? "Telegram refused the message",
			parsed.data.error_code,
		);
	}
}
