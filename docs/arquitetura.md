# Arquitetura do DIO Agent Sebastian

## Visão geral

O projeto utiliza um celular Android como ambiente de execução e desenvolvimento de um agente de inteligência artificial.

## Componentes

### 1. Android

É o dispositivo principal. Não é necessário utilizar um computador.

### 2. Termux

Fornece um ambiente Linux no Android, permitindo instalar ferramentas de desenvolvimento e executar comandos.

### 3. OpenCode

É o ambiente responsável por executar o agente no Termux, interpretar instruções, gerenciar o contexto de trabalho e se comunicar com o provedor do modelo de inteligência artificial.

### 4. MandAPI

Atua como provedor de acesso à inteligência artificial, intermediando a comunicação entre o OpenCode e o modelo DeepSeek.

### 5. DeepSeek

É o modelo de inteligência artificial utilizado nesta experiência: DeepSeek V4.1 Flash Free.

### 6. Navegador

Permite acessar a interface web do OpenCode por meio do endereço local do servidor.

## Fluxo de funcionamento

1. O usuário interage com a interface do OpenCode no navegador.
2. O servidor OpenCode executa no Termux.
3. O OpenCode prepara a solicitação para o modelo.
4. A solicitação é enviada à MandAPI pela internet.
5. A MandAPI encaminha a solicitação ao modelo DeepSeek.
6. A resposta retorna ao OpenCode e é apresentada ao usuário.

## Execução local e comunicação remota

O servidor e a interface podem funcionar localmente no Android.

Entretanto, a inferência do modelo depende de conexão com a internet e do serviço externo da MandAPI.

Portanto, esta arquitetura não representa uma execução totalmente offline.

## Segurança

A chave de API deve permanecer em uma variável de ambiente protegida no dispositivo. Nunca deve ser incluída nos arquivos públicos do projeto.
