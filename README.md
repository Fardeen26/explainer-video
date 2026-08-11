# Codex Explainer Video Plugin

Turns a topic, script, article, or narration audio into a story-driven explainer video: one pixel-verified storyboard of at most 6 scenes, locked OpenAI voiceover per scene, word-focused karaoke captions, deterministic Remotion overlays, and local FFmpeg delivery.

```
source → essence/story → storyboard sheet(s) → upscale → canonicalize
       → per-scene voiceover ∥ (parallel with the above)
       → measured timings → word captions → Remotion overlays → FFmpeg finalize
```

## Prerequisites

- Codex installed and available from your terminal.
- FFmpeg installed and available as `ffmpeg` and `ffprobe`.
- Node.js and npm for videos that use animated shapes or essential text overlays.
- Python with `pydub` and `faster-whisper` for narration rhythm analysis and word alignment. Python 3.13+ also needs `audioop-lts`.
- A Codex workspace where generated video files can be saved.

Verify FFmpeg and install Python dependencies (run from the plugin root):

```bash
ffmpeg -version
ffprobe -version
python3 -m pip install -r requirements-audio.txt
```

## Install the plugin locally

This checkout is configured as a local plugin. Use the marketplace manifest in `.agents/plugins/marketplace.json`; it points to this workspace and does not use a remote GitHub repository.

```bash
codex plugin marketplace add .
codex plugin add codex-explainer-video-plugin@explainer-video-local
```

If you are running directly from this checkout, the local marketplace entry is already present. If your Codex installation does not accept `.` as a marketplace path, provide the absolute path to this repository instead.

## Environment variables

This local plugin uses the media MCP server at `http://localhost:8787/mcp`, so it does not depend on another project's hosted service.

If you self-host the media service, copy [.env.example](.env.example) to `mcp-server/.dev.vars` and replace the placeholder values. The two required secrets are:

- `OPENROUTER_API_KEY` — used for per-scene voiceover through OpenRouter.
- `REPLICATE_API_TOKEN` — used for image upscaling.

`OPENROUTER_TTS_MODEL` and `PUBLIC_MEDIA_BASE_URL` are non-secret Worker settings. Configure them in `mcp-server/wrangler.jsonc`; `PUBLIC_MEDIA_BASE_URL` must point to the public URL of your R2 bucket so generated media can be read by Codex. The default TTS model is OpenAI's model through OpenRouter; you can replace it with any OpenRouter speech model if needed.

`REMOTION_BROWSER_EXECUTABLE` is optional and is only needed when the local Remotion renderer cannot discover Chrome or Edge.

## Finish setup

1. Close and reopen Codex after the installation completes.
2. Start a new Codex task so the plugin's skills and media tools are loaded.
3. Open or create a writable workspace for the generated storyboard, audio, and video files.
4. Confirm that FFmpeg is available in the same environment where Codex is running.

The local media MCP server must be running before generating videos — see [Media service](#media-service) below.

## Quick start

```
codex plugin list
```

Confirm `codex-explainer-video-plugin` appears in the installed plugin list. In a new Codex task, try:

```text
Create an explainer video about how solar panels work. Use the default style and voice. Save it in this workspace.
```

The skills carry the story, geometry, and production rules — the prompt only needs to state topic, duration, and any style preferences.

## Media service

The plugin uses OpenRouter voiceover through its bundled media service. Start the local media service before creating a video:

```bash
cd mcp-server
cp ../.env.example .dev.vars     # set OPENROUTER_API_KEY and REPLICATE_API_TOKEN
npm install
npm run cf-typegen
npm run dev                       # serves http://localhost:8787/mcp
```

For a deployed service, create/configure the R2 bucket, set `PUBLIC_MEDIA_BASE_URL` in `wrangler.jsonc`, store the two secrets with Wrangler, and deploy:

```bash
cd mcp-server
npm install
npm run cf-typegen
npx wrangler secret put OPENROUTER_API_KEY
npx wrangler secret put REPLICATE_API_TOKEN
npm run deploy
```

For production, deploy your own Worker and update `.mcp.json` to your own `/mcp` endpoint. See [mcp-server/README.md](mcp-server/README.md) for R2 configuration and secret management.

## Overlays and layout QA

Storyboard panels combine with editable Remotion overlays for diagrams, charts, equations, labels, counters, kinetic text, and transparent foreground cutouts. Overlays support explicit depth, anchored groups, and separate artwork/screen coordinate spaces so annotations follow camera motion while titles stay fixed. The default visual theme is an editorial paper-collage style (cream background, dark ink, warm and cool accents, Inter typography) — see `references/house-style.md` for the full direction and `references/overlay-storyboard.md` for the `theme` block.

Run the layout analyzer before the final Remotion render to catch text or filled shapes that collide with dense illustration detail:

```bash
npx tsx scripts/analyze-overlay-layout.ts my-video/src/project.json --json my-video/output/layout-report.json
```

For smarter placement, add scene `objects`, anchored overlay `groups`, and element `intent` metadata to `project.json`, then run `npm run layout-fix` (moves colliding or auto-place text) and `npm run layout-stills` (renders a contact sheet at `output/qa/layout/layout-contact-sheet.png` for review before a full render).

A successful render leaves only the finalized `output/explainer-video.mp4`; the Remotion intermediate is kept only when finalization fails, for diagnosis.

## Troubleshooting

- **Windows ARM64:** run the bundled overlay template with x64 Node.js under Windows emulation — Remotion does not publish a native ARM64 compositor. The template preflight reports this before rendering. Set `REMOTION_BROWSER_EXECUTABLE` to override browser discovery for a custom Chrome or Edge path.
- **Word alignment unavailable:** if `faster-whisper` is not installed, `scripts/align_words.py` falls back to proportional phrase-level timing and reports it in `timing_source` — captions stay phrase-accurate but are not word-verified.

## Reinstall or update

```bash
codex plugin marketplace add /absolute/path/to/explainer-video-plugin
codex plugin add codex-explainer-video-plugin@explainer-video-local
```

Then restart Codex and use a new task.

## Built with Codex

We told Codex to build the plugin itself — Codex building a Codex plugin, editing its own future toolset. Sol handled planning: story-engine design, the skill contracts, the overall pipeline architecture. Terra and Luna picked up the smaller implementation tasks underneath that plan, split by difficulty, using the Superpowers plugin to break the work into concrete, checkable steps instead of one giant undirected build.

At runtime the plugin keeps using Codex and GPT-5.6: Codex's built-in image generation draws every storyboard scene in a single call, and GPT-5.6 drives the planning, narration, and validation judgment calls the skills describe. A real end-to-end run once caught Codex skipping its own pipeline steps — one giant voiceover instead of per-scene clips, an unrequested visual style, twice the intended scene count — and reporting success anyway. We fed that failed run back into Codex and had it fix its own plugin: turn every "should" into a script that exits non-zero and blocks completion if it's skipped. Watching Codex extend, then debug, a plugin it wrote for itself was one of the most fun parts of building this.
