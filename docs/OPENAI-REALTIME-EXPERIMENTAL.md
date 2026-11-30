# Experimental OpenAI Realtime support

This branch adds an opt-in Realtime adapter for model IDs beginning with
`gpt-realtime` or `gpt-4o-realtime` / `gpt-4o-mini-realtime`. Existing Speech API
models and settings are unchanged.

## Try it

1. Build with `npm ci`, `npm run typecheck`, `npm test`, and `npm run build`.
2. Install `build/Zotero-OpenReader.xpi` in Zotero and restart. Back up settings
   first, and keep those backups private because they contain API keys.
3. In OpenReader's OpenAI section, disable the provider if necessary, enter
   your API key, set the model to `gpt-realtime-2.1-mini` (if available to your
   account), and leave custom voices empty. Test connection and enable.
4. Try a short paragraph with the voice marin or cedar.

The key needs permission to list models and create Realtime client secrets.
Requests mint a short-lived secret through the official HTTPS endpoint and
use it to authenticate the WebSocket. Realtime returns PCM audio, which is
wrapped in WAV for the existing player. There are no word-level timestamps.
The adapter asks the model to read verbatim; Realtime is generative and
may deviate. A transcript mismatch is noted when detected, not guaranteed
to be detected or corrected. Realtime billing differs from legacy TTS.
No keys should be committed.

## Validation status

Experimental: mocked unit tests are included but have not been executed
in the development environment. Live authentication, model availability,
Zotero WebSocket negotiation, playback, latency and billing need verification
before regular use. This branch is not a released or tested XPI.

## Updating

Keep your fork's main aligned with the upstream main (GitHub Sync fork).
Then merge main into feature/openai-realtime, resolve any conflicts, rerun
tests and rebuild. Do not merge the experimental branch into main if you
want main to remain an upstream mirror.
