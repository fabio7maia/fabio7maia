import type { contactSubmissionSchema } from "@fabio7maia/domain";
import { z } from "zod";

type ContactSubmission = z.infer<typeof contactSubmissionSchema>;

export type ContactResult =
	| { status: "sent" }
	| { status: "invalid"; fields: Record<string, string[]> }
	| { status: "turnstile" }
	| { status: "rate_limited" };

/** The web app answered with a status the form cannot turn into a result. */
export class ContactDeliveryError extends Error {
	readonly status: number;
	constructor(status: number) {
		super(`Sending the contact message failed (HTTP ${status})`);
		this.name = "ContactDeliveryError";
		this.status = status;
	}
}

const rejectionSchema = z.object({
	error: z.enum(["invalid", "turnstile"]),
	fields: z.record(z.string(), z.array(z.string())).optional(),
});

/**
 * Forwards a validated message to the web app. 201, 400 and 429 become results; 401, 5xx and
 * anything unexpected throw, so a broken integration is never shown as a user mistake.
 */
export async function submitContact(
	locals: App.Locals,
	submission: ContactSubmission,
): Promise<ContactResult> {
	if (locals.contactIngestToken === undefined) {
		throw new Error("CONTACT_INGEST_TOKEN is not configured");
	}
	const request = new Request(new URL("/api/public/contact", locals.blogWebUrl), {
		method: "POST",
		headers: {
			accept: "application/json",
			"content-type": "application/json",
			"x-contact-ingest-token": locals.contactIngestToken,
		},
		body: JSON.stringify(submission),
	});
	const response = await (locals.blogWeb ? locals.blogWeb.fetch(request) : fetch(request));
	if (response.status === 201) return { status: "sent" };
	if (response.status === 429) return { status: "rate_limited" };
	if (response.status === 400) {
		const json: unknown = await response.json();
		const rejection = rejectionSchema.parse(json);
		return rejection.error === "turnstile"
			? { status: "turnstile" }
			: { status: "invalid", fields: rejection.fields ?? {} };
	}
	throw new ContactDeliveryError(response.status);
}
