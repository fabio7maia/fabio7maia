import { z } from "zod";

export const turnstileVerifyUrl = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

const responseSchema = z.object({
	success: z.boolean(),
	"error-codes": z.array(z.string()).default([]),
});

export type TurnstileResult = { success: true } | { success: false; errorCodes: string[] };

/** Siteverify could not be reached or answered with something unusable. */
export class TurnstileUnavailable extends Error {}

type VerifyInput = {
	secret: string;
	token: string;
	remoteIp: string;
	fetch: typeof fetch;
};

/** A refused token is a result; network failures, 5xx and malformed answers throw. */
export async function verifyTurnstile(input: VerifyInput): Promise<TurnstileResult> {
	let response: Response;
	try {
		response = await input.fetch(turnstileVerifyUrl, {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({
				secret: input.secret,
				response: input.token,
				remoteip: input.remoteIp,
			}),
			signal: AbortSignal.timeout(5_000),
		});
	} catch (error) {
		throw new TurnstileUnavailable("Turnstile siteverify is unreachable", { cause: error });
	}
	if (response.status >= 500) {
		throw new TurnstileUnavailable(`Turnstile siteverify answered ${response.status}`);
	}
	let body: unknown;
	try {
		body = await response.json();
	} catch (error) {
		throw new TurnstileUnavailable("Turnstile siteverify returned a non-JSON body", {
			cause: error,
		});
	}
	const parsed = responseSchema.safeParse(body);
	if (!parsed.success) {
		throw new TurnstileUnavailable("Turnstile siteverify returned an unexpected body");
	}
	return parsed.data.success
		? { success: true }
		: { success: false, errorCodes: parsed.data["error-codes"] };
}
