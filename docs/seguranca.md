# Segurança e proteção de credenciais

## Objetivo

Evitar que chaves de API, senhas e tokens sejam expostos durante o desenvolvimento ou a publicação do projeto.

## 1. Proteção da chave de API

A chave da MandAPI deve ser armazenada localmente no dispositivo.

Não coloque chaves reais em:
- README.md
- Arquivos de configuração de exemplo
- Código-fonte
- Capturas de tela
- Mensagens públicas
- Commits do Git

## 2. Variáveis de ambiente

O projeto utiliza a variável:

MANDAPI_API_KEY

O arquivo que contém a chave deve ficar fora do repositório e ter permissões restritas.

## 3. Arquivos ignorados pelo Git

O arquivo .gitignore impede que arquivos e configurações locais selecionados sejam adicionados acidentalmente ao Git.

Isso é uma proteção adicional, não uma garantia absoluta.

## 4. Senhas e tokens

Nunca publique:
- Chaves de API
- Senhas do servidor
- Tokens de pareamento
- Arquivos .env
- Configurações pessoais com credenciais

## 5. Antes de publicar

Antes de cada envio ao GitHub:

1. Confira os arquivos modificados.
2. Verifique o conteúdo dos arquivos.
3. Confira o estado do Git.
4. Confirme que nenhuma credencial foi incluída.
5. Só então faça o commit e o envio.

## 6. Se uma credencial for exposta

Revogue ou rotacione a credencial no serviço correspondente imediatamente. Remover o arquivo de um commit posterior não elimina a exposição do histórico.

## Princípio

A segurança deve fazer parte do projeto desde o início, não ser adicionada somente depois de um incidente.
