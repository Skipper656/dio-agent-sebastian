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

    pkg update && pkg upgrade

Instale as ferramentas necessárias (o npm acompanha o Node.js):

    pkg install git python nodejs curl gh

Confira as versões instaladas no seu ambiente antes de continuar.

## 3. OpenCode

O OpenCode executa o agente, interpreta sua persona e utiliza suas skills.

Nesta experiência foi utilizada a versão 2.3.2, em pacote comunitário para Termux e ARM64.

Projeto: https://github.com/Hope2333/opencode-termux

Esta distribuição comunitária não é oficial da equipe do OpenCode.

### Consultar versões

    gh release list -R Hope2333/opencode-termux -L 3

### Baixar o pacote usado no teste

    gh release download Push261128 -R Hope2333/opencode-termux -p opencode_2.3.2_aarch64.deb -p SHA256SUMS.txt

### Verificar o checksum

    grep opencode_2.3.2_aarch64.deb SHA256SUMS.txt | sha256sum -c -

### Instalar e verificar

    dpkg -i opencode_2.3.2_aarch64.deb
    opencode --version

Confira os nomes dos arquivos na publicação antes de repetir o procedimento.

## 4. Integração com inteligência artificial

A conexão foi configurada com a MandAPI, utilizando o modelo DeepSeek V4.1 Flash Free.

A interface e o servidor funcionam localmente no Android, mas a comunicação com o modelo depende de internet.

## 5. Segurança

Nunca publique chaves de API, senhas, tokens de pareamento ou arquivos de configuração pessoal.

As credenciais devem permanecer armazenadas localmente e fora do Git.
