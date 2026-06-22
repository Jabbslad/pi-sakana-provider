# AGENTS.md

Guidance for agents working on this repo.

## What this is

A Pi custom-provider extension that registers the `sakana` provider so Pi can
talk to Sakana AI's Fugu models through Pi's built-in `openai-responses` API
implementation against `https://api.sakana.ai/v1`.

## Project structure

| File | Responsibility |
| --- | --- |
| `index.ts` | The extension. Defines `SAKANA_MODELS` (the model catalog) and registers the `sakana` provider via `pi.registerProvider()`. This is the single source of truth for model config. |
| `package.json` | Package metadata. `pi.extensions` points at `./index.ts`; `@earendil-works/pi-coding-agent` is a peer dependency. |
| `README.md` | User-facing docs: model table, usage, install. Keep in sync with `index.ts`. |
| `.gitignore` | Standard ignores. |

The `ProviderModelConfig` shape (fields: `reasoning`, `thinkingLevelMap`,
`input`, `cost`, `contextWindow`, `maxTokens`, ...) comes from
`@earendil-works/pi-coding-agent`. Read its type definitions when unsure what a
field means.

## Where the config values come from (validation sources)

The model config in `index.ts` must match Sakana's official documentation.
These pages are the authority for each field. **Note:** they render behind a
Google login, so a plain `curl` returns only the login shell — view them in an
authenticated browser, or validate live against the API (below).

| Doc | URL | Validates |
| --- | --- | --- |
| Get started | https://console.sakana.ai/get-started | The "Model catalog" section (a Codex `fugu.json`) is the canonical source for `context_window`, `input_modalities`, supported reasoning levels, parallel-tool-call support, and base safety instructions. Also documents API setup and the reasoning-effort rule. |
| Models | https://console.sakana.ai/models | Model IDs and descriptions. |
| Pricing | https://console.sakana.ai/pricing | `cost` (per-token input / output / cache) values and billing modes. |

## Validating config live against the API

Set `SAKANA_API_KEY`, then:

```bash
# List model IDs
curl -s https://api.sakana.ai/v1/models -H "Authorization: Bearer $SAKANA_API_KEY"

# Smoke-test a model (Responses API)
curl -s https://api.sakana.ai/v1/responses -H "Authorization: Bearer $SAKANA_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"fugu","input":"hi","max_output_tokens":16}'
```

End-to-end through Pi (also exercises image input):

```bash
pi -e . --provider sakana --model fugu -a -p "Reply with: OK"
pi -e . --provider sakana --model fugu -a @image.png "What text is in this image?"
```

## Facts confirmed against the live API

- Models: `fugu`, `fugu-ultra`, `fugu-ultra-20260615`.
- All are reasoning models. Reasoning effort accepts only `high`, `xhigh`, and
  `max` (`max` is an alias of `xhigh`); any other value returns HTTP 400. The
  `thinkingLevelMap` in `index.ts` therefore maps pi's lower levels to `high`
  and `xhigh` to `xhigh`, and never emits an invalid value.
- `context_window` is `1,000,000` for all models (matches the catalog).
- `input` is `["text","image"]` — both Fugu models perform vision/OCR on
  images sent as `input_image` data URLs.
- `max_output_tokens` is **not** published in the catalog; the `maxTokens`
  values in `index.ts` are conservative defaults, not doc-sourced.

## Conventions

- `index.ts` and `README.md` must stay consistent. When you change model config,
  update both.
- Prefer validating against the docs/API over guessing. If a value can't be
  confirmed from a doc, say so (e.g. `maxTokens`).
- Keep the extension minimal; it intentionally relies on Pi's built-in
  `openai-responses` adapter rather than custom request handling.
