export interface Env {
  AI: {
    run(model: string, input: Record<string, unknown>): Promise<unknown>;
  };
  PROVIDER_API_KEYS: string;
  DEFAULT_MODEL?: string;
}

const MODELS = [
  {
    id: "@cf/zai-org/glm-4.7-flash",
    object: "model",
    owned_by: "sebastian-provider",
    status: "candidate"
  },
  {
    id: "@cf/google/gemma-4-26b-a4b-it",
    object: "model",
    owned_by: "sebastian-provider",
    status: "benchmark-candidate"
  },
  {
    id: "@cf/openai/gpt-oss-20b",
    object: "model",
    owned_by: "sebastian-provider",
    status: "benchmark-candidate"
  }
] as const;

type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}

function safeEqual(a: string, b: string): boolean {
  const length = Math.max(a.length, b.length);
  let mismatch = a.length ^ b.length;
  for (let i = 0; i < length; i++) {
    mismatch |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return mismatch === 0;
}

function authorized(request: Request, env: Env): boolean {
  const header = request.headers.get("authorization") || "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match || !env.PROVIDER_API_KEYS) return false;

  const supplied = match[1];
  return env.PROVIDER_API_KEYS
    .split(",")
    .map((key) => key.trim())
    .filter(Boolean)
    .some((key) => safeEqual(supplied, key));
}

function error(message: string, status: number, type = "invalid_request_error") {
  return json({ error: { message, type } }, status);
}

function isChatMessage(value: unknown): value is ChatMessage {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    ["system", "user", "assistant"].includes(String(item.role)) &&
    typeof item.content === "string"
  );
}

function extractText(result: unknown): string {
  if (typeof result === "string") return result;
  if (!result || typeof result !== "object") return "";
  const value = result as Record<string, unknown>;
  if (typeof value.response === "string") return value.response;
  if (typeof value.output_text === "string") return value.output_text;
  return "";
}

async function handleChat(request: Request, env: Env): Promise<Response> {
  let body: Record<string, unknown>;
  try {
    body = await request.json() as Record<string, unknown>;
  } catch {
    return error("Corpo JSON inválido.", 400);
  }

  const messages = body.messages;
  if (!Array.isArray(messages) || messages.length === 0 || !messages.every(isChatMessage)) {
    return error("Informe messages como uma lista não vazia de mensagens válidas.", 400);
  }

  if (body.stream === true) {
    return error("Streaming ainda não está disponível no MVP.", 501, "unsupported_operation");
  }

  const requestedModel = typeof body.model === "string"
    ? body.model
    : (env.DEFAULT_MODEL || MODELS[0].id);

  if (!MODELS.some((model) => model.id === requestedModel)) {
    return error("Modelo não permitido ou não cadastrado.", 400);
  }

  try {
    const result = await env.AI.run(requestedModel, {
      messages,
      ...(typeof body.max_tokens === "number"
        ? { max_tokens: Math.min(Math.max(body.max_tokens, 1), 2048) }
        : {})
    });

    const content = extractText(result);
    if (!content) {
      return error("O modelo respondeu em formato não reconhecido pelo adaptador.", 502, "provider_error");
    }

    const providerResult = result && typeof result === "object"
      ? result as Record<string, unknown>
      : {};

    return json({
      id: crypto.randomUUID(),
      object: "chat.completion",
      created: Math.floor(Date.now() / 1000),
      model: requestedModel,
      choices: [{
        index: 0,
        message: { role: "assistant", content },
        finish_reason: "stop"
      }],
      usage: providerResult.usage ?? null,
      provider: {
        name: "sebastian-ai-provider",
        usage_is_reported_by_model: providerResult.usage != null
      }
    });
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : "Falha desconhecida no Workers AI.";
    return error(message, 502, "provider_error");
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/health") {
      return json({ status: "ok", service: "sebastian-ai-provider", stage: "mvp" });
    }

    if (url.pathname.startsWith("/v1/") && !authorized(request, env)) {
      return error("Chave Sebastian ausente ou inválida.", 401, "authentication_error");
    }

    if (request.method === "GET" && url.pathname === "/v1/models") {
      return json({
        object: "list",
        data: MODELS.map(({ status: _status, ...model }) => model)
      });
    }

    if (request.method === "POST" && url.pathname === "/v1/chat/completions") {
      return handleChat(request, env);
    }

    return error("Rota não encontrada.", 404, "not_found_error");
  }
};
