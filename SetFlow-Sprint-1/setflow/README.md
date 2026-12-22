# SetFlow

Organizador de cifras e repertórios para ensaio e apresentação. Base da Sprint 1.

## Início rápido no Windows

Extraia o ZIP e abra a pasta setflow no VS Code. Use Node.js 24 e execute no terminal da pasta que contém package.json.

```powershell
npm ci
npm run dev
```

Abra [localhost:3000](http://localhost:3000). Use Ctrl+C no terminal para encerrar. A rota inicial abre o protótipo HTML. Para testar apenas o protótipo sem instalar dependências, abra [SetFlow.html](public/SetFlow.html) diretamente no navegador.

## Verificação

```powershell
npm test
npm run typecheck
npm run build
npm start
```

Com o servidor ativo, a rota /api/health responde com o estado do serviço. A suíte testa a matriz de permissões no domínio. O protótipo ainda não autentica usuários, não conecta ao PostgreSQL e não compartilha playlists. A migração para componentes React, o funcionamento como PWA e a sincronização estão planejados.

Os dados de teste ficam no navegador. Mudar de arquivo, endereço, perfil ou porta pode abrir outra área de armazenamento. Mantenha o protótipo antigo se já cadastrou músicas. Esta entrega não migra dados pessoais.

## Documentação

- [Requisitos 1.2](docs/requirements/SetFlow-ERS-v1.2.md)
- [Decisões de arquitetura](docs/adr/)
- [Modelo individual anterior à colaboração](docs/diagrams/modelagem.md)

## Versionamento

O pacote não contém histórico Git. Para criar o repositório após extrair, execute os comandos abaixo na pasta setflow.

```powershell
git init -b main
git add .
git commit -m "chore: inicia o SetFlow com Next.js e TypeScript"
```
