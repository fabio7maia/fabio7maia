import { newPostSchema, postIdSchema, revisedPostSchema } from "@fabio7maia/domain";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { authenticateAgent } from "../../auth/agent.ts";
import {
	EditorialConflict,
	getPostForRevision,
	listRevisionRequests,
	submitPost,
	submitRevision,
} from "../../editorial/repository.ts";

export const dynamic = "force-dynamic";

async function runTool(run: () => Promise<Record<string, unknown>>): Promise<CallToolResult> {
	try {
		const result = await run();
		return { content: [{ type: "text", text: JSON.stringify(result) }], structuredContent: result };
	} catch (error) {
		if (error instanceof EditorialConflict)
			return { isError: true, content: [{ type: "text", text: error.message }] };
		console.error("Editorial MCP tool failed", error instanceof Error ? error.name : typeof error);
		return {
			isError: true,
			content: [{ type: "text", text: "O serviço editorial não conseguiu concluir a operação." }],
		};
	}
}

export async function POST(request: Request): Promise<Response> {
	const origin = request.headers.get("origin");
	if (origin && ![new URL(request.url).origin, "https://chatgpt.com"].includes(origin)) {
		return Response.json({ error: "Origem MCP inválida." }, { status: 403 });
	}
	const agent = await authenticateAgent(request);
	if (!agent.ok) return agent.response;

	const server = new McpServer(
		{ name: "fabio-maia-editorial", version: "1.0.0" },
		{
			instructions:
				"Submete textos em português de Portugal e em Markdown para revisão de Fábio Maia. Consulta os pedidos de revisão antes de enviar correções. A publicação é feita no backoffice.",
		},
	);
	server.registerTool(
		"submit_post",
		{
			title: "Submeter artigo",
			description:
				"Cria um artigo para revisão. Usa um slug estável com letras minúsculas, números e hífen. Reutiliza a mesma submissionKey ao repetir o mesmo pedido.",
			inputSchema: newPostSchema,
			annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false },
		},
		(input) => runTool(() => submitPost(agent.identity, input)),
	);
	server.registerTool(
		"list_revision_requests",
		{
			title: "Listar pedidos de revisão",
			description:
				"Lista os artigos com pedidos de revisão pendentes. Usa get_post_for_revision para abrir o texto e os comentários.",
			annotations: { readOnlyHint: true, openWorldHint: false },
		},
		() => runTool(async () => ({ requests: await listRevisionRequests() })),
	);
	server.registerTool(
		"get_post_for_revision",
		{
			title: "Abrir artigo para revisão",
			description:
				"Obtém a versão atual em Markdown e os comentários enviados com o pedido de revisão. Usa o baseVersionId ao submeter a correção.",
			inputSchema: z.strictObject({ postId: postIdSchema }),
			annotations: { readOnlyHint: true, openWorldHint: false },
		},
		({ postId }) => runTool(() => getPostForRevision(postId)),
	);
	server.registerTool(
		"submit_revision",
		{
			title: "Submeter versão revista",
			description:
				"Entrega uma nova versão completa de um artigo para revisão. Envia o baseVersionId recebido em get_post_for_revision e reutiliza a submissionKey ao repetir o mesmo pedido.",
			inputSchema: revisedPostSchema,
			annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false },
		},
		(input) => runTool(() => submitRevision(agent.identity, input)),
	);

	const transport = new WebStandardStreamableHTTPServerTransport({
		sessionIdGenerator: undefined,
		enableJsonResponse: true,
	});
	await server.connect(transport);
	try {
		return await transport.handleRequest(request);
	} finally {
		await server.close();
	}
}

export function GET(): Response {
	return new Response(null, { status: 405, headers: { Allow: "POST" } });
}
