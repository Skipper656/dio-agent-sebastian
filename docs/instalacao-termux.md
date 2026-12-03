# Instalação do DIO Agent Sebastian no Android
## Objetivo
Executar um agente de inteligência artificial utilizando somente um celular Android, sem precisar de computador.
## 1. Ambiente utilizado
Esta experiência foi realizada com:
- Android 12
- Termux
- Arquitetura ARM64 (aarch64)
- Node.js 26.3.1
- npm 11.17.0
- Python 3.13.13
- OpenCode 2.3.2
As versões podem variar conforme as atualizações.
## 2. Preparação do Termux
Atualize os pacotes:
```bash
pkg update && pkg upgrade
```
Instale as ferramentas necessárias:
- Git
- Python
- Node.js
- npm
- curl
Confira as versões instaladas no seu ambiente antes de continuar.
## 3. OpenCode
O OpenCode é o ambiente utilizado para executar o agente, interpretar sua persona e utilizar suas skills.
Nesta experiência, utilizamos a versão 2.3.2.
## 4. Integração com inteligência artificial
A conexão foi configurada com a MandAPI, utilizando o modelo DeepSeek V4.1 Flash Free.
A interface e o servidor funcionam localmente no Android, mas a comunicação com o modelo depende de internet.
## 5. Segurança
Nunca publique chaves de API, senhas, tokens de pareamento ou arquivos de configuração pessoal.
As credenciais devem permanecer armazenadas localmente e fora do Git.
