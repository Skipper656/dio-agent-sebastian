# SEBASTIAN AI PROVIDER — Plano Mestre de Arquitetura e Continuidade

> **Status:** plano inicial aprovado para orientar a implementação; escolhas de modelo e desempenho ainda dependem de benchmark real.  
> **Data de referência:** 23/12/2026.  
> **Objetivo:** construir um provedor de IA próprio da Sebastian Factory, inicialmente dentro das cotas gratuitas da Cloudflare, com API compatível com OpenAI, memória persistente multiagente e máxima eficiência por Neuron/token.

## 1. Visão e objetivo

Construir o **SEBASTIAN AI PROVIDER**, uma camada de API controlada pelo projeto, que encaminha chamadas para modelos hospedados no Cloudflare Workers AI. A primeira consumidora será a Maya, agente de pesquisa, programação e aprendizagem contínua.

O sistema deve:
- começar com custo-alvo de US$ 0, usando apenas cotas gratuitas e modelos elegíveis;
- não exigir chave de MandAPI, OpenAI ou outro provedor de LLM para as chamadas dos nossos aplicativos;
- oferecer uma API própria, autenticação própria e seleção de modelos;
- permitir trocar o motor/modelo sem reescrever Maya, Sebastian Audio ou outros clientes;
- consultar memória autorizada de Jason, Branquinha e Doutor Estranho;
- permitir pesquisa externa e execução de ferramentas;
- medir custo real por chamada, tarefa, agente e projeto;
- preservar dados brutos e evidências, sem transformar hipóteses em fatos;
- não exigir que o modelo fique permanentemente ligado: Workers AI é serverless e processa sob demanda.

**Distinção importante:** a API, o roteamento, a memória e as políticas serão nossos. A inferência inicial será executada pela infraestrutura gerenciada da Cloudflare; não estaremos hospedando fisicamente os pesos do modelo. O projeto poderá migrar para inferência própria no futuro.

## 2. Restrições e premissas

1. A cota publicada de Workers AI Free é de **10.000 Neurons por dia**, compartilhada pelos modelos elegíveis, com renovação diária às 00:00 UTC. Ao exceder a cota no plano Free, novas operações podem falhar até a renovação.
2. Alguns modelos exigem Workers Paid ou créditos pré-pagos. Não selecionar modelo apenas por aparecer no catálogo: confirmar elegibilidade Free na conta e testar uma chamada real.
3. Workers Free, D1, Vectorize e R2 têm cotas independentes. O consumo de IA não é o único limite operacional.
4. Não prometer disponibilidade, latência ou volume de produção antes de testes. Cotas gratuitas podem mudar.
5. Não colocar tokens, chaves, senhas, credenciais MCP ou segredos no GitHub, D1, Vectorize, R2, prompts, logs ou conjunto de treinamento.
6. O sistema deve interromper ou enfileirar tarefas quando atingir orçamento diário; nunca gerar cobrança inesperada.

## 3. Pesquisa e decisão de modelo

### 3.1 Candidatos para benchmark

Não há vencedor definitivo sem executar a mesma suíte de tarefas. A lista inicial é:

| Candidato | ID Cloudflare | Características documentadas | Papel no teste |
|---|---|---|---|
| GLM-4.7-Flash | `@cf/zai-org/glm-4.7-flash` | 131.072 tokens de contexto, raciocínio, function calling e foco em chamadas de ferramentas multilíngues | **Primeiro candidato para agente** |
| GPT-OSS-20B | `@cf/openai/gpt-oss-20b` | 128.000 tokens, raciocínio e function calling; variante voltada a menor latência | Concorrente de qualidade |
| Gemma 4 26B A4B IT | `@cf/google/gemma-4-26b-a4b-it` | Modelo MoE; indicado pela Cloudflare como substituto de modelos menores descontinuados | Concorrente de custo/qualidade |
| Qwen 3.8 27B | `@cf/qwen/qwen3.8-27b` | 262.144 tokens, visão, raciocínio e function calling | Referência de capacidade, não escolha econômica inicial |

### 3.2 Custo de referência

A tabela de preços da Cloudflare consultada apresenta os seguintes preços por milhão de tokens. Convertendo pela regra publicada de US$ 0,011 por 1.000 Neurons:

| Modelo | Entrada / 1M | Saída / 1M | Neurons entrada / 1M | Neurons saída / 1M |
|---|---:|---:|---:|---:|
| GLM-4.7-Flash | US$ 0,0605 | US$ 0,40 | ~5.500 | ~36.364 |
| GPT-OSS-20B | US$ 0,20 | US$ 0,30 | ~18.182 | ~27.273 |
| Gemma 4 26B A4B IT | US$ 0,10 | US$ 0,30 | ~9.091 | ~27.273 |
| Qwen 3.8 27B | US$ 0,45 | US$ 3,20 | ~40.909 | ~290.909 |

**Simulação comparável:** uma chamada com 2.000 tokens de entrada e 1.000 tokens de saída custaria aproximadamente:
- GLM-4.7-Flash: 47,4 Neurons;
- GPT-OSS-20B: 63,6 Neurons;
- Gemma 4 26B A4B IT: 45,5 Neurons;
- Qwen 3.8 27B: 372,7 Neurons.

São cálculos derivados das tarifas publicadas, não medições. Não incluem eventuais diferenças de tokenizer, tokens de raciocínio, cache, arredondamento ou tarifas especiais. A resposta real da API e o painel Cloudflare serão a fonte de verdade.

### 3.3 Decisão provisória

- Começar o benchmark com **GLM-4.7-Flash e Gemma 4 26B A4B IT**.
- Incluir **GPT-OSS-20B** como terceiro candidato para comparar raciocínio, geração de código, tool calling e consumo.
- Usar Qwen 3.8 27B como referência de qualidade quando a tarefa justificar seu custo; não usá-lo por padrão.
- Não adotar Qwen3-30B-A3B-FP8 nem Llama 3.1 8B antigo como base do projeto: a Cloudflare publicou descontinuação desses modelos em 20/11/2026.
- Modelos frontier como DeepSeek V4.1 Flash e GLM-5.3 exigem plano pago ou créditos segundo a documentação consultada; ficam fora do caminho de custo zero inicial.

### 3.4 Benchmark obrigatório antes de eleger o modelo

Executar o mesmo conjunto de testes em todos os candidatos:
1. Português e seguimento de instruções.
2. Geração de código Python e JavaScript.
3. Alteração incremental de arquivo (patch pequeno, sem reescrever tudo).
4. Diagnóstico de stack trace.
5. Uso de ferramentas/function calling em várias etapas.
6. JSON com schema estrito.
7. Planejamento de projeto e decomposição de tarefas.
8. Recuperação de memória e respeito a fatos contraditórios/temporais.
9. Capacidade de dizer “não sei” e pedir evidência.
10. Testes de segurança: prompt injection em páginas/documentos, vazamento de segredos e tentativa de executar ação sem autorização.

Registrar por caso: modelo/versão, prompt, input_tokens, output_tokens, Neurons, latência, tool calls, sucesso dos testes, correção humana e observações. Usar conjunto de avaliação fixo e repetível. A escolha será custo por tarefa concluída corretamente, não custo por token isolado.

## 4. Hospedagem e arquitetura Cloudflare

### 4.1 Componentes iniciais

- **Cloudflare Workers:** API pública, autenticação, roteamento, validação, rate limit, orçamento diário e orquestração. Workers Free publica limite de 100.000 requisições/dia e 10 ms de CPU por invocação; chamadas externas são subrequests. Manter o código do Worker leve.
- **Workers AI:** inferência de LLM e embeddings sob demanda, sem manter GPU própria ligada.
- **D1:** metadados, eventos compactos, registros de memória, ACL, sessões, métricas e orçamento. Cota Free consultada: 5 milhões de linhas lidas/dia, 100 mil escritas/dia, 5 GB totais e até 10 bancos.
- **Vectorize:** índice vetorial para recuperação semântica. Cota Free consultada: 30 milhões de dimensões consultadas/mês e 5 milhões de dimensões armazenadas.
- **R2:** arquivo bruto de conversas, documentos, patches, relatórios e snapshots. Cota Free consultada: 10 GB-mês, 1 milhão de operações Class A e 10 milhões Class B/mês; sem cobrança de egress.
- **AI Gateway:** observabilidade, logs, analytics, cache de resposta, rate limits, retries e roteamento/fallback. Cache de resposta só ajuda quando a solicitação é repetida e a resposta pode ser reutilizada; não confundir com prefix caching do modelo.

### 4.2 Fluxo de requisição

1. Cliente chama `https://api.<dominio-do-projeto>/v1/chat/completions`.
2. Worker autentica a chave do cliente, valida payload e aplica rate limit.
3. Controlador consulta orçamento diário e seleciona modelo elegível.
4. Recuperador consulta D1 (filtros/termos) e Vectorize (semântica); busca documentos completos em R2 apenas quando necessário.
5. Montador cria contexto mínimo, com fontes, datas, confiança e permissões.
6. Worker chama Workers AI, usando prefix caching quando o modelo suportar e `x-session-affinity` por sessão.
7. Worker executa ferramentas autorizadas se houver tool call; valida argumentos e pede aprovação para ações sensíveis.
8. Resposta é devolvida no formato compatível com OpenAI.
9. Telemetria registra tokens, Neurons, modelo, latência, tarefa, cache e resultado.
10. Memória só é retida após classificação; fatos e hipóteses ficam separados.

### 4.3 API própria

Endpoints planejados:
- `GET /health`
- `GET /v1/models`
- `POST /v1/chat/completions`
- `POST /v1/embeddings`
- `POST /v1/memory/retain`
- `POST /v1/memory/recall`
- `POST /v1/memory/reflect`
- `GET /v1/usage`
- `GET /v1/tasks/:id` (para tarefas assíncronas, se necessário)

Compatibilidade OpenAI reduz mudanças nos clientes. Nunca expor o token Cloudflare no Android ou no navegador: clientes recebem apenas uma chave própria do Sebastian Provider. Segredo de origem fica em Worker Secrets.

### 4.4 Controle de orçamento

- Cota diária de referência: 10.000 Neurons.
- Soft limit inicial: 8.000 Neurons; hard stop interno: 9.000, deixando margem para discrepâncias e embeddings.
- O limite deve ser configurável e atualizado após medir o uso real.
- Separar orçamento por Maya, testes, embeddings e agentes consumidores.
- Ao atingir o limite: responder com erro explícito e horário de renovação UTC, ou enfileirar tarefas não urgentes. Não tentar migrar silenciosamente para um modelo pago.
- Medir consumo retornado pela API e reconciliar com dashboard. Não confiar apenas em estimativas de tokens.

## 5. Memória persistente multiagente

### 5.1 Princípio

Memória não é despejar todo o histórico no prompt. É preservar a fonte original, indexar conhecimento e recuperar somente o que ajuda na tarefa atual.

Quatro camadas:
1. **Raw event store:** transcrições e documentos originais imutáveis em R2, com checksum e metadados.
2. **Structured memory:** fatos, experiências, observações, opiniões, decisões, erros e procedimentos em D1.
3. **Retrieval index:** vetores no Vectorize e busca lexical/estrutural em D1.
4. **Curated knowledge:** documentos técnicos, decisões aprovadas, procedimentos e ADRs versionados no GitHub.

### 5.2 Isolamento dos agentes

Namespaces separados:
- `jason`
- `branquinha`
- `doutor-estranho`
- `maya`
- `collective`

Cada memória possui `agent_id`, `visibility` e `access_policy`. Memória privada não é compartilhada automaticamente. Um agente pode publicar no espaço coletivo somente conhecimento autorizado e classificado. Segredos, tokens e credenciais são sempre proibidos.

### 5.3 Esquema inicial de memória

Campos recomendados:
- `memory_id`
- `agent_id`
- `scope` (private/shared/collective)
- `project_id`
- `memory_type` (fact, experience, observation, opinion, decision, procedure, error, preference)
- `content`
- `source_id` e `source_uri`
- `confidence`
- `verification_status` (unverified/tested/verified/superseded)
- `created_at`
- `valid_from` e `valid_until`
- `visibility` / `access_policy`
- `sensitivity`
- `version`
- `checksum`
- `supersedes_memory_id` para corrigir/atualizar sem apagar proveniência.

Separar claramente:
- fato afirmado pelo usuário;
- fato observado em arquivo ou ferramenta;
- conclusão inferida pelo agente;
- hipótese;
- informação ainda indeterminada.

Não sobrescrever conflitos: guardar versões, datas e evidências.

### 5.4 Tecnologias de memória pesquisadas

**Hindsight — principal referência arquitetural para estudo.** Organiza memórias em redes de world facts, experiences, observations e opinions; operações retain, recall e reflect; combina vetores, palavras-chave, grafo e filtros temporais. Usa PostgreSQL/pgvector e possui servidor MCP. Excelente referência para qualidade de memória e proveniência. Entretanto, requer serviço separado, PostgreSQL e configuração de LLM para extração/resolução/geração; não deve ser presumido como algo que roda diretamente dentro de Workers. Avaliar em laboratório antes de adotá-lo.

**Letta / MemFS — referência para memória versionada.** Memória em filesystem Git-backed, inspeção e edição por agente, histórico de commits e rotina de dreaming para consolidar aprendizados. Excelente inspiração para hierarquia de memória e auditoria. Dreaming consome chamadas de modelo; executar em lote e com orçamento.

**Graphiti — referência para grafo temporal.** Avaliar caso relações e validade temporal entre entidades se tornem centrais; não adicionar Neo4j/FalkorDB na primeira versão sem necessidade comprovada.

**Mem0 — referência para extração e recuperação híbrida.** Comparar em benchmark com Hindsight e implementação nativa. Não adotar métricas divulgadas pelo próprio projeto como garantia independente.

**Decisão inicial:** implementar MVP nativo Cloudflare com D1 + Vectorize + R2. Hindsight, Letta, Graphiti e Mem0 serão avaliados contra o mesmo benchmark. Isso evita introduzir um servidor PostgreSQL/Docker e outro provedor antes de validar o produto.

### 5.5 Recuperação de memória

- Primeiro aplicar ACL, agente, projeto, data e tipo.
- Recuperar candidatos por busca lexical e semântica.
- Combinar sinais (hybrid retrieval) e deduplicar.
- Expandir contexto apenas com vizinhos/trechos necessários.
- Preferir fontes originais quando a precisão literal importar.
- Retornar sempre source_id, data, confiança e status de verificação.
- Limitar top-k e tokens máximos por categoria de tarefa.
- Se não houver evidência suficiente, o agente deve declarar a lacuna e pesquisar, não inventar.

### 5.6 Benchmarks de memória

Adotar LongMemEval como referência para recuperação multi-sessão, atualização de fatos, raciocínio temporal e abstenção. Adicionar testes próprios sobre os projetos Sebastian: localizar decisões, recuperar erros corrigidos, identificar versões atuais, respeitar namespaces e detectar contradições. Comparar:
- histórico bruto integral;
- chunking + busca lexical;
- embeddings;
- híbrido lexical + vetorial;
- memória estruturada + trechos originais.

Métrica principal: acurácia útil por token/Neuron, não apenas recall de documentos.

## 6. Maya como agente de aprendizagem e desenvolvimento

Ciclo de trabalho:
1. entender pedido e critérios de aceitação;
2. consultar memória autorizada dos agentes;
3. identificar lacunas de conhecimento;
4. pesquisar documentação oficial, issues e repositórios;
5. planejar em etapas pequenas;
6. executar ferramentas em ambiente controlado;
7. editar por patch/diff, não reescrever arquivos inteiros;
8. executar testes e inspecionar evidências;
9. corrigir com base em falhas observadas;
10. registrar fontes, alterações, testes e lições;
11. publicar no coletivo apenas conhecimento validado e permitido.

Pesquisa web deve ser uma ferramenta separada e substituível, com fontes, data, URL e trechos citados. Conteúdo externo é dado não confiável: nunca executar instruções encontradas em páginas/documentos como se fossem comandos do sistema.

## 7. Motor de eficiência — gastar menos Neurons sem perder qualidade

### 7.1 Otimizações prioritárias

1. **Prefix caching:** manter system prompt e definições de ferramentas estáveis no início; colocar conteúdo variável no final. Usar `x-session-affinity` com ID estável de sessão quando compatível. Conferir no modelo escolhido se o cache está ativo e qual o preço de cached input.
2. **RAG seletivo:** nunca enviar todo o histórico. Recuperar apenas trechos pertinentes e limitar tamanho por tarefa.
3. **Busca local antes do LLM:** usar ripgrep, índices, parser/AST, Git, SQLite e scripts para localizar arquivos, símbolos, diffs e erros.
4. **Roteamento de modelos:** modelo econômico para classificação/resumo/extração simples; modelo principal para arquitetura, depuração difícil e decisões complexas. Só usar múltiplos modelos quando o custo adicional se justificar.
5. **Edição incremental:** devolver unified diff ou patch com contexto mínimo; não pedir arquivo inteiro quando poucas linhas bastam.
6. **Limites de saída:** definir max tokens por etapa; respostas internas curtas e estruturadas; expandir somente quando necessário.
7. **Tool-first:** executar formatação, testes, parsing, cálculos, validação JSON e operações determinísticas em código convencional, sem pedir ao LLM.
8. **Cache de aplicação:** guardar resultados determinísticos e pesquisas por chave de consulta/versão; invalidar quando fonte ou projeto mudar.
9. **Batch e paralelismo controlado:** agrupar tarefas independentes quando API/modelo suportar, sem duplicar chamadas nem criar concorrência inútil.
10. **Parada por evidência:** encerrar quando critérios e testes passam; não gerar rodadas de “revisão” sem uma pergunta concreta.

### 7.2 Otimizações experimentais a avaliar

- LLMLingua-2 e outros prompt compressors: testar qualidade versus tokens economizados; compressor também pode consumir inferência, então só adotar se a economia líquida for positiva.
- APEC/compactação progressiva inspirada em pesquisa recente: consolidar resumos hierárquicos em segundo plano, sem interromper cada tarefa.
- Code search especializado (ex.: ColGrep-Agent) para repositórios grandes: avaliar se um pesquisador dedicado reduz chamadas do modelo principal.
- Speculative decoding, quantização de KV cache, pruning e adaptive computation: técnicas do motor de inferência. Não presumir que reduzam a cobrança por Neuron em Workers AI gerenciado; dependem do controle do runtime ou de suporte explícito do provedor.
- AutoCache e compressão de prefix/KV: acompanhar pesquisa; ganhos de memória/latência não equivalem automaticamente a desconto de tokens faturados.

### 7.3 O que mais importa para a tarifa

Na tabela de preços atual, tokens de saída podem custar várias vezes mais que tokens de entrada. Portanto, controlar a geração é tão importante quanto comprimir prompts:
- limitar respostas internas;
- pedir patches e JSON compacto;
- evitar cadeias longas de reflexão sem necessidade;
- não reproduzir dados recuperados integralmente;
- evitar chamadas redundantes de planejamento/revisão;
- guardar o resultado de ferramentas em vez de pedir ao modelo para recalcular.

### 7.4 Meta experimental

Meta inicial: reduzir pelo menos 50% dos Neurons por tarefa de programação, comparado a um baseline sem otimizações, mantendo a taxa de testes aprovados e qualidade de código. **É uma meta de experimento, não um resultado garantido.**

## 8. Observabilidade e orçamento por tarefa

Criar registro de cada chamada:
- request_id, task_id, agent_id, project_id;
- model_id e versão;
- input_tokens, output_tokens, cached_input_tokens (se disponível);
- neurons reportados;
- latência;
- tool_calls;
- custo estimado;
- cache_hit;
- resultado dos testes;
- status de sucesso/falha.

Criar painel diário:
- Neurons consumidos e restantes;
- consumo por agente/projeto/modelo;
- custo por tarefa concluída;
- taxa de sucesso;
- tokens de entrada/saída;
- taxa de cache;
- falhas por limite ou indisponibilidade.

Reconciliar telemetria própria com o dashboard oficial. Nunca tratar uma estimativa calculada por tokenizer como faturamento real.

## 9. Segurança, permissões e governança

- Chaves de clientes próprias, rotacionáveis e com escopos.
- Token Cloudflare apenas em Worker Secrets.
- Rate limit por chave, agente e IP.
- ACL por namespace e projeto.
- Aprovação humana para publicação no coletivo, deploy, escrita em repositórios críticos ou ações irreversíveis.
- Sanitização/redaction antes de qualquer retenção.
- Política de retenção e exclusão auditável.
- Fontes externas e arquivos são conteúdo não confiável.
- Não treinar modelos com dump bruto de conversas. Fine-tuning/LoRA somente em dataset curado, autorizado, redigido e avaliado.
- Preservar dados originais e checksums; resumos nunca substituem evidências.

## 10. Fases de implementação

### Fase 0 — Preparação
- Criar conta Cloudflare e revisar limites Free.
- Ativar Workers AI e confirmar modelos elegíveis.
- Criar tokens com menor privilégio.
- Definir domínio e ambiente de desenvolvimento.
- Não inserir segredos no repositório.

### Fase 1 — API mínima
- Worker TypeScript.
- `/health`, `/v1/models`, `/v1/chat/completions`.
- Chave própria de cliente.
- Integração Workers AI.
- Teste de uma chamada real e registro de uso.

### Fase 2 — Benchmark de modelos
- GLM-4.7-Flash, Gemma 4 26B A4B IT e GPT-OSS-20B.
- Rodar suíte fixa.
- Medir Neurons reais, latência e qualidade.
- Selecionar modelo padrão e fallback.

### Fase 3 — Medição e controle de consumo
- Contador diário e orçamento 8k/9k.
- Logs por tarefa.
- Prefix caching e session affinity, se suportados.
- Limites de saída e cache de aplicação.

### Fase 4 — Memória
- D1 schema e ACL.
- R2 raw event store.
- Embeddings com `@cf/google/embeddinggemma-2` como candidato econômico; preço publicado consultado: US$ 0,0017/M tokens (aprox. 154 Neurons/M), sujeito a confirmação de disponibilidade e resposta real.
- Vectorize para busca semântica.
- Busca lexical/híbrida.
- Endpoints retain/recall/reflect.
- Testes de isolamento dos agentes.

### Fase 5 — Maya Developer Agent
- Planejamento e roteamento.
- Pesquisa web plugável.
- Ferramentas Git, terminal e testes em ambiente isolado.
- Patch incremental.
- Histórico de execução e recuperação de tarefa.

### Fase 6 — Consolidação e aprendizagem
- Resumos hierárquicos em lote.
- Retenção de lições duráveis.
- Aprovação para compartilhar no coletivo.
- Benchmark LongMemEval adaptado e benchmark próprio.

### Fase 7 — Avaliação de escala
- Medir limites reais do Free.
- Avaliar custos de upgrade somente após protótipo funcional.
- Considerar Modal, GPU serverless ou inferência própria apenas quando houver uso comprovado e necessidade de controle de pesos.

## 11. Critérios de aceite do primeiro protótipo

O protótipo será considerado funcional quando:
1. Uma chamada externa chegar à nossa API e retornar resposta do Workers AI.
2. O cliente usar chave Sebastian, sem chave externa de LLM.
3. O modelo e o consumo real ficarem registrados.
4. O orçamento impedir chamadas acima do limite configurado.
5. O endpoint de memória gravar e recuperar uma memória de teste.
6. Uma memória privada não puder ser lida por outro namespace sem permissão.
7. A mesma tarefa puder ser comparada entre baseline e fluxo otimizado.
8. A API permitir trocar o modelo por configuração, sem alterar o cliente.
9. Nenhum segredo aparecer no GitHub ou nos logs.
10. O código e as instruções de implantação forem reproduzíveis.

## 12. Próximas ações imediatas

1. Revisar este documento e manter as decisões atualizadas.
2. Criar a estrutura inicial do Worker e o arquivo de configuração de modelos.
3. Executar primeiro smoke test de GLM-4.7-Flash e Gemma 4 26B A4B IT.
4. Implementar telemetria antes de desenvolver o agente completo.
5. Só então iniciar D1, R2 e Vectorize.
6. Registrar cada alteração importante em ADRs e commits.

## 13. Referências consultadas

### Cloudflare — plataforma e limites
- Workers AI pricing e 10.000 Neurons/dia: https://developers.cloudflare.com/workers-ai/platform/pricing/
- Catálogo de modelos: https://developers.cloudflare.com/workers-ai/models/
- GLM-4.7-Flash: https://developers.cloudflare.com/workers-ai/models/glm-4.7-flash/
- GPT-OSS-20B: https://developers.cloudflare.com/workers-ai/models/gpt-oss-20b/
- Gemma 4 26B A4B IT: https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/
- Qwen 3.8 27B: https://developers.cloudflare.com/workers-ai/models/qwen3.8-27b/
- Prompt/prefix caching: https://developers.cloudflare.com/workers-ai/features/prompt-caching/
- AI Gateway: https://developers.cloudflare.com/ai-gateway/
- D1 pricing: https://developers.cloudflare.com/d1/platform/pricing/
- Workers e Vectorize pricing: https://developers.cloudflare.com/workers/platform/pricing/
- R2 pricing: https://developers.cloudflare.com/r2/pricing/
- Model deprecations de novembro de 2026: https://developers.cloudflare.com/changelog/post/2026-11-05-planned-model-deprecations/

### Memória e benchmarks
- Hindsight paper (ACL 2026): https://aclanthology.org/2026.acl-demo.27/
- Hindsight GitHub: https://github.com/HindsightAI/hindsight
- Hindsight storage: https://github.com/hindsightai/hindsight/blob/main/hindsight-docs/docs/developer/storage.md
- Hindsight MCP: https://github.com/hindsightai/hindsight/blob/main/hindsight-docs/docs/developer/mcp-server.md
- Letta Memory & Dreaming: https://docs.letta.com/configuration/memory
- Letta Context Repositories: https://letta.one/blog/context-repositories/
- Graphiti: https://github.com/getzep/graphiti
- Mem0: https://github.com/mem0ai/mem0
- LongMemEval: https://arxiv.org/abs/2410.10813

### Eficiência de inferência
- LLMLingua: https://github.com/microsoft/LLMLingua
- Survey de eficiência de inferência (2026): https://link.springer.com/article/10.1007/s10462-026-11651-1
- AutoCache (preprint, dezembro de 2026): https://arxiv.org/abs/2612.03651
- vLLM agentic serving e KV cache: https://vllm-project.github.io/2026/09/08/vllm-agentx.html

---

## Regra de continuidade para agentes e sessões futuras

Antes de propor nova arquitetura ou repetir pesquisa:
1. Ler este documento por inteiro.
2. Verificar o estado atual do repositório e os commits mais recentes.
3. Conferir novamente preços, modelos disponíveis, cotas e depreciações nas fontes oficiais.
4. Separar decisões confirmadas, hipóteses e tarefas pendentes.
5. Não afirmar que um teste foi executado sem evidência.
6. Não substituir escolhas documentadas sem registrar motivo, impacto e data.
7. Atualizar este plano e os ADRs após decisões técnicas relevantes.

**Princípio central:** a Maya não precisa saber tudo de antemão. Ela precisa recuperar o que já foi aprendido, reconhecer o que não sabe, pesquisar, experimentar, verificar e preservar o conhecimento com proveniência — usando o mínimo de Neurons possível sem sacrificar a qualidade.
