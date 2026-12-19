# Learning notes

## Hosting and structure
- **One worker for site and API.** Cloudflare serves the built files, and only `/api/*` runs our code.
  *Interview line:* "Same origin for the app and API, so no CORS, and one atomic deploy."
- **Route-level code splitting.** `/host` uses a dynamic `import()`, so guests don't download the host's code.
- **Testing an API without a server.** Hono apps take a standard `Request` and return a standard `Response`, so
  `app.request('/api/health')` runs in plain Node.

## Design
- **Design tokens.** Components use names such as `accent`, never colors. The names get values in one file, and a test
  stops colors leaking into components. *Interview line:* "Semantic tokens, so a rebrand is one file."
- **Inline SVG.** A drawing loaded with `<img>` can't see the page's CSS variables; one placed in the page can. That's
  why drawings are inlined and photos aren't. `v-html` is safe here only because the files are ours.
- **Real buttons over the map.** Sites are HTML buttons placed in percentages over the picture, so keyboards and screen readers work for
  free, and any picture can be the map.
- **State in the URL.** The search lives in the page address, so Back, reload and sharing a link all work.
