# Sebastian AI Provider — MVP

Primeira implementação do provedor próprio, usando Cloudflare Workers + Workers AI.

## Estado real

Implementado neste primeiro corte:
- `GET /health` público;
- autenticação Bearer por chave Sebastian em `PROVIDER_API_KEYS`;
- `GET /v1/models`;
- `POST /v1/chat/completions`, formato não-streaming;
- allowlist de modelos candidatos;
- resposta de chat em formato OpenAI-style.

Ainda NÃO implementado:
- D1, R2 e Vectorize;
- orçamento diário real por Neuron;
- rate limiting persistente;
- embeddings e memória;
- tool calling;
- streaming;
- AI Gateway;
- painel/site comercial.

A lista de modelos é uma allowlist técnica, não prova que todos estejam habilitados na conta Cloudflare. O primeiro smoke test deve confirmar acesso real ao modelo padrão.

## Preparação

1. Instale Node.js e npm em um ambiente de desenvolvimento.
2. Entre na pasta `provider/`.
3. Execute `npm install`.
4. Faça login com `npx wrangler login`.
5. Configure a chave de cliente como secret:

```sh
npx wrangler secret put PROVIDER_API_KEYS
```

Use uma chave longa, aleatória e exclusiva. Não coloque a chave em arquivos versionados.

## Desenvolvimento e deploy

```sh
npm run typecheck
npm run dev
```

Após o smoke test local e a confirmação da conta:

```sh
npm run deploy
```

## Smoke tests

```sh
curl -i http://127.0.0.1:8787/health

curl -sS http://127.0.0.1:8787/v1/models \
  -H "Authorization: Bearer SUA_CHAVE_SEBASTIAN"

curl -sS http://127.0.0.1:8787/v1/chat/completions \
  -H "Authorization: Bearer SUA_CHAVE_SEBASTIAN" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "@cf/zai-org/glm-4.7-flash",
    "messages": [{"role":"user","content":"Responda somente: PROVIDER OK"}],
    "max_tokens": 40
  }'
```

## Contrato e limites

O endpoint é compatível com o subconjunto básico de Chat Completions, não com toda a API OpenAI. Streaming e tool calling retornam indisponibilidade explícita.

O contador de Neurons e o hard stop ainda não estão ligados. Até a Fase 3, usar chamadas de teste pequenas e monitorar o painel Cloudflare. Não anunciar este MVP como pronto para clientes.
