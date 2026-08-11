# Explainer Video Media MCP

A small, stateless Cloudflare MCP server with two tools:

- `upscale_image` accepts an HTTP(S) image URL or a base64 image data URI, upscales it with Replicate, and stores it in R2.
- `generate_voiceover` creates narration with an OpenRouter TTS model and stores it in R2.

## Local setup

From the repository root, copy `.env.example` to `.dev.vars` and add your API keys. Equivalently, copy `.dev.vars.example` in this directory. Then update `PUBLIC_MEDIA_BASE_URL` in `wrangler.jsonc` to the public domain connected to the R2 bucket.

```bash
cp ../.env.example .dev.vars
npm install
npm run cf-typegen
npm run dev
```

The local MCP endpoint is `http://localhost:8787/mcp`; the health endpoint is `http://localhost:8787/health`. To use it from Codex, update the plugin's `.mcp.json` URL to an endpoint reachable by your Codex process, then restart Codex.

API keys belong in `.dev.vars` locally and in Wrangler secrets in production. Do not put them in `wrangler.jsonc`.

## Deploy your own

The repository's `.mcp.json` is configured for the local server at `http://localhost:8787/mcp`. To deploy your own independent service:

```bash
npx wrangler secret put OPENROUTER_API_KEY
npx wrangler secret put REPLICATE_API_TOKEN
npx wrangler deploy
```

Update `PUBLIC_MEDIA_BASE_URL` in `wrangler.jsonc` and the R2 bucket binding before deploying. After deploy, point the plugin's `.mcp.json` `url` at your own Worker `/mcp` endpoint.
