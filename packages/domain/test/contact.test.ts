import assert from "node:assert/strict";
import { test } from "node:test";
import {
	contactInboxActionSchema,
	contactMessageSchema,
	contactSubmissionSchema,
} from "../src/index.ts";

const valid = {
	name: "  Ana  ",
	email: " ana@example.com ",
	kind: "contacto",
	message: "  Olá, gostava de falar consigo.  ",
};

test("contact message trims its fields", () => {
	const parsed = contactMessageSchema.parse(valid);
	assert.equal(parsed.name, "Ana");
	assert.equal(parsed.email, "ana@example.com");
	assert.equal(parsed.message, "Olá, gostava de falar consigo.");
});

test("contact message enforces limits, kind and strictness", () => {
	assert.equal(contactMessageSchema.safeParse({ ...valid, name: "   " }).success, false);
	assert.equal(contactMessageSchema.safeParse({ ...valid, name: "x".repeat(121) }).success, false);
	assert.equal(contactMessageSchema.safeParse({ ...valid, email: "nope" }).success, false);
	assert.equal(
		contactMessageSchema.safeParse({ ...valid, email: `${"a".repeat(250)}@example.com` }).success,
		false,
	);
	assert.equal(contactMessageSchema.safeParse({ ...valid, kind: "outro" }).success, false);
	assert.equal(contactMessageSchema.safeParse({ ...valid, message: "curta" }).success, false);
	assert.equal(
		contactMessageSchema.safeParse({ ...valid, message: "x".repeat(5_001) }).success,
		false,
	);
	assert.equal(contactMessageSchema.safeParse({ ...valid, extra: 1 }).success, false);
	assert.equal(contactMessageSchema.safeParse({ ...valid, kind: "sugestao" }).success, true);
});

test("contact submission requires an IPv4 or IPv6 client address", () => {
	assert.equal(
		contactSubmissionSchema.safeParse({ ...valid, clientIp: "203.0.113.7" }).success,
		true,
	);
	assert.equal(
		contactSubmissionSchema.safeParse({ ...valid, clientIp: "2001:db8::1", turnstileToken: "t" })
			.success,
		true,
	);
	assert.equal(
		contactSubmissionSchema.safeParse({ ...valid, clientIp: "not-an-ip" }).success,
		false,
	);
	assert.equal(contactSubmissionSchema.safeParse(valid).success, false);
});

test("inbox action needs a uuid and a known action", () => {
	const id = "0b8f6c1e-5d0e-4c43-9a43-7d0a8f3b1a11";
	assert.equal(contactInboxActionSchema.safeParse({ id, action: "archive" }).success, true);
	assert.equal(contactInboxActionSchema.safeParse({ id: "1", action: "archive" }).success, false);
	assert.equal(contactInboxActionSchema.safeParse({ id, action: "explode" }).success, false);
});
