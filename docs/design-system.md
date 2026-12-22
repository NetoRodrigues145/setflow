# Sprint 2 · Design System

Abra /design-system para experimentar busca, seleção de repertório e leitura em tamanhos de 16 a 40 px. A rota / continua com a interface da Sprint 1. A galeria é isolada e não acessa dados pessoais.

## Mapa dos arquivos

- src/app/globals.css define o tema do Tailwind CSS 4, fontes locais, cores semânticas, contornos de foco e movimento reduzido.
- src/shared/ui/controls.tsx reúne Button, SearchField, Navigation e PlaylistCard. Os cards usam títulos e contagens textuais. A forma de onda é decorativa.
- src/app/design-system/page.tsx agrupa os componentes na página. gallery.tsx mantém as interações no cliente.
- tests/e2e/design-system.spec.ts exercita a rota original, teclado, busca sem acentos, foco, ampliação da cifra e verificações automáticas do axe em 320 e 1280 px.

## Decisões

A cifra usa fonte monoespaçada e conserva espaços em branco. Em telas estreitas a rolagem horizontal fica restrita à cifra. O ciano destaca os acordes, que também recebem peso maior. O foco usa contorno amarelo separado da borda por quatro pixels.

## Validar

Com Node 24, execute npm ci e npm run dev. Para a bateria completa, encerre o servidor de desenvolvimento e execute na raiz do repositório:

```powershell
npm test
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

O Playwright sobe o servidor de produção na porta 3189. Se você tiver Chromium instalado, pode informar seu executável pela variável CHROMIUM_PATH.

As verificações automáticas são parciais. Testar também leitor de tela, zoom de 200% e navegação em dispositivos físicos antes de declarar conformidade com a WCAG.
