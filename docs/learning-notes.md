# Learning notes

## Hosting and structure
- **One worker for site and API.** Cloudflare serves the built files, and only `/api/*` runs our code.
  *Interview line:* "Same origin for the app and API, so no CORS, and one atomic deploy."
- **Route-level code splitting.** `/host` uses a dynamic `import()`, so guests don't download the host's code.
- **Testing an API without a server.** Hono apps take a standard `Request` and return a standard `Response`, so
  `app.request('/api/health')` runs in plain Node.
