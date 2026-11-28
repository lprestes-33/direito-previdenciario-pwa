# Direito Previdenciário — Matriz de Neuroaprendizagem (Android PWA)

Aplicativo Web Progressivo (**PWA**) otimizado, revisado e auditado para Android, com funcionamento **100% offline**, persistência local (`localStorage`), simuladores normativos, cartões de repetição espaçada e banco com **50 questões comentadas** (OAB 38º ao 47º Exames + 30 exercícios de revisão).

## Recursos & Otimizações PWA para Android

- **Instalável na tela inicial do Android**: `manifest.webmanifest` completo com ícones PNG `192×192` e `512×512` (`any` e `maskable`), `display: standalone`, `theme_color` e atalhos rápidos (`shortcuts`) no ícone do app.
- **100% Offline**: `sw.js` (Service Worker) com precache de todo o app shell + bibliotecas locais (`vendor/chart.umd.min.js` e `vendor/lucide.min.js`) e estratégia *Stale-While-Revalidate* para fontes.
- **Persistência Real**: Progresso de módulos, flashcards SRS e respostas do simulador OAB salvos automaticamente em `localStorage` (`previdenciario_pwa_state_v1`).
- **Exportação Nativa**: Download de caderno de revisão `.txt` via `Blob` com fallback para Web Share API no Android.
- **Ergonomia Mobile & Acessibilidade**: `viewport-fit=cover` com suporte a *safe areas*, alvos de toque ≥ 44px, `touch-action: manipulation`, `inputmode` numérico, atributos ARIA (`tablist`, `aria-selected`, `aria-expanded`, `aria-live`) e botão flutuante de retorno ao topo.

## Estrutura dos Arquivos

```text
├── index.html              # Markup semântico + meta tags Android PWA
├── styles.css              # Design system editorial + safe-area & print
├── data.js                 # Dados jurídicos auditados (RGPS, EC 103, LOAS, 18 SRS, 50 questões)
├── app.js                  # Simuladores, gráficos, SRS, Quiz, localStorage e ciclo PWA
├── manifest.webmanifest    # Manifesto PWA Android (shortcuts + maskable icons)
├── sw.js                   # Service Worker (offline-first + notificação de atualização)
├── .nojekyll               # Publicação limpa no GitHub Pages
├── vendor/                 # Chart.js 4.5.1 e Lucide 1.43.0 locais (offline)
└── icons/                  # Ícones PNG (192/512 any & maskable, apple-touch-icon, favicon.svg)
```

## Como instalar no Android

1. Abra o link publicado no **Google Chrome** no Android.
2. Toque no botão **"Instalar App (Android)"** exibido no topo da página (ou no menu `⋮` → **Instalar aplicativo**).
3. Após instalado, o aplicativo abre em tela cheia (*standalone*) e funciona sem conexão à internet.
