# DIO Agent Sebastian

### Agentes de IA usando apenas Android e Termux

Este projeto documenta uma adaptação independente da experiência DIO Agent para Android, utilizando Termux como ambiente de desenvolvimento, sem exigir um computador.

O ambiente de execução e a interface funcionam localmente no celular. A conexão com o modelo de inteligência artificial é feita pela internet, por meio da MandAPI.

## Comece por aqui

Consulte o [guia de instalação no Android](docs/instalacao-termux.md) para preparar o ambiente pelo Termux.

## Próxima evolução: provedor próprio

Estamos planejando o **SEBASTIAN AI PROVIDER**: uma API própria, inicialmente baseada no Cloudflare Workers AI, com memória persistente multiagente e otimização de consumo. O plano ainda é uma especificação de arquitetura; não representa funcionalidades já implantadas.

Consulte o [Plano Mestre do Sebastian AI Provider](docs/SEBASTIAN_AI_PROVIDER_MASTER_PLAN.md) para ver a arquitetura, os modelos candidatos, os limites gratuitos, a estratégia de memória, as otimizações de Neurons e as fases de implementação.

## Por que este projeto existe?

Nem todas as pessoas têm acesso a um computador para estudar programação e inteligência artificial.

Esta iniciativa nasceu da experiência prática de adaptar e executar um agente de IA utilizando somente um celular Android.

Nosso objetivo é compartilhar um caminho reproduzível para outras pessoas que enfrentam a mesma limitação.

## O que conseguimos realizar

- Preparar um ambiente de desenvolvimento no Android com Termux.
- Instalar e executar o OpenCode.
- Conectar o OpenCode à MandAPI e utilizar o modelo DeepSeek.
- Configurar uma persona e utilizar skills.
- Executar o servidor local do OpenCode.
- Acessar a interface do agente pelo navegador do celular.
- Proteger configurações locais e credenciais.

## Tecnologias utilizadas

- Android
- Termux
- OpenCode
- MandAPI
- DeepSeek
- Git e GitHub

## Estrutura do projeto

- `docs/`: documentação, tutoriais e planos técnicos.
- `config/`: exemplos de configuração sem credenciais.
- `agent/`: identidade e documentação do agente Sebastian.

## Projeto de referência

Este trabalho foi inspirado na experiência educacional DIO Agent, da Digital Innovation One.

Repositório original:
https://github.com/digitalinnovationone/dio-agent

Esta é uma iniciativa independente. Não representa um projeto oficial da DIO e não reivindica autoria sobre o material original.

## Segurança

Nunca publique chaves de API, senhas, tokens de autenticação ou arquivos de configuração pessoal.

## Público-alvo

Pessoas que desejam estudar e experimentar agentes de inteligência artificial, mas possuem somente um celular Android.

## Filosofia

**Não ter um computador não precisa significar ficar de fora da tecnologia.**
