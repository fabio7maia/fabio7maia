export async function readiness(probe: () => Promise<unknown>): Promise<Response> {
	try {
		await probe();
		return Response.json({ status: "ready" });
	} catch (error) {
		console.error("D1 readiness check failed", error);
		return Response.json({ status: "unavailable" }, { status: 503 });
	}
}
