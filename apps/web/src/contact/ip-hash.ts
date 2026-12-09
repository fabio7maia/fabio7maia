const encoder = new TextEncoder();

function toHex(bytes: Uint8Array): string {
	return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** HMAC-SHA-256 of the IP address, hex encoded. The address itself is never stored. */
export async function hashIp(secret: string, ip: string): Promise<string> {
	const key = await crypto.subtle.importKey(
		"raw",
		encoder.encode(secret),
		{ name: "HMAC", hash: "SHA-256" },
		false,
		["sign"],
	);
	return toHex(new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(ip))));
}

/** Constant-time string comparison: both sides are hashed so lengths do not leak. */
export async function safeEqual(a: string, b: string): Promise<boolean> {
	const [left, right] = await Promise.all(
		[a, b].map(
			async (value) => new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(value))),
		),
	);
	if (!left || !right) return false;
	let difference = 0;
	for (let index = 0; index < left.length; index += 1) {
		difference |= (left[index] ?? 0) ^ (right[index] ?? 0);
	}
	return difference === 0;
}
