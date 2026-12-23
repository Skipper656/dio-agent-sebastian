# Sebastian AI Provider — quadro de trabalho

## Papéis e entregas

- **Sebastian (direção e validação):** define prioridade, testa pelo Android/Termux, fornece resultados reais da conta Cloudflare e aprova deploys.
- **Jason (arquitetura e integração):** mantém o plano técnico, implementa o Worker/API, integra os componentes e registra decisões.
- **Branquinha (revisão de memória e experiência):** lê os handoffs e verifica continuidade, clareza das respostas, recuperação de contexto e distinção entre fato/hipótese. Escrita no repositório somente após autorização explícita.
- **Doutor Estranho (QA e auditoria):** revisa diffs, valida contratos, executa testes, procura falhas de autenticação, vazamento de segredos e regressões; registra evidências sem alterar a arquitetura por conta própria.

## Regra de colaboração

Nenhum agente deve afirmar que executou um teste sem log ou evidência. Decisões e resultados precisam indicar autor, data, status (planejado/executado/testado/confirmado) e evidência.

## Próxima rodada

1. Sebastian confirma que consegue acessar a conta Cloudflare e se Workers AI está habilitado.
2. Jason prepara smoke test e corrige o contrato conforme a resposta real do binding.
3. Doutor Estranho audita o diff e os casos de erro.
4. Branquinha recebe os arquivos de arquitetura e faz a prova de leitura/continuidade.
5. Sebastian autoriza deploy após revisar os resultados.
