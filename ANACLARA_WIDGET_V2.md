# AnaClara PR4 — candidate widget protocol

Backend PR: https://github.com/faabio3131/fm-vendedor-recuperacao-vendas/pull/172

This candidate adds an explicit opt-in `FM_CHAT_CONFIG.protocolV2 === true` for the FM slug.
The generated site configuration remains unchanged and therefore legacy. Use only in
an isolated staging environment with the explicit POST /web/chat/v2 route. A successful response must include
protocol fm-web-v2 and the submitted request_id before the widget renders it. No production publication authorized.

V2 uses cryptographic UUIDv4, an opaque UUID stored in tab-scoped sessionStorage, stable request ID
and exact payload on an explicit retry of an uncertain request, a single in-flight
request, and acknowledgement only after presentation of the exact reply in the visible
chat. Reload retains the opaque session identity, but resets pending request and receipt. No message history or consent is stored or replayed. Short affirmative continuations require fresh context. Browser duplication may copy sessionStorage; the server still serializes requests and validates exact receipts.
No local FAQ or catalogue additions in V2; no auto-send to WhatsApp. Other slugs keep
the existing contract. Browser and backend staging tests must distinguish synthetic from real provider evidence.


## Checkpoint and handoff — 2026-12-08

Canonical closure schedule and gates (do not maintain a competing roadmap):
[backend PR4 certification matrix](https://github.com/faabio3131/fm-vendedor-recuperacao-vendas/blob/feat/anaclara-pr4-certification-20261207/docs/ANACLARA_CERTIFICATION_PR4.md).

- Historical audited baseline: e2a740ff0701c1c594dbe3d2f84f0da551242916,
  CI 47976978948 (32 tests); independent approval for controlled staging only.
- Recovered code checkpoint: 0133a8fdcd45c0212bb0099e030b511b28fd350f,
  tree 333973d1725abff920b6a81abb88b9689ae4c174. Published by fast-forward.
  [CI 48083358010](https://github.com/faabio3131/fm-site-novo/actions/runs/48083358010)
  passed 32 unit tests and 1 Chromium visibility regression; no npm vulnerabilities reported.
- A05: invalidate an unready receipt on visibilitychange while hidden; verify visibility
  in both animation-frame callbacks. The Chromium test simulates hidden/visible states
  between frames in a real browser, with a mocked API; not physical mobile/Safari validation.
- Previously recorded browser lab used real Chromium and isolated API/Postgres with
  a synthetic model. Do not confuse it with real Gemini or WhatsApp certification.
- A01 Gemini real pricing, A02 map/rollback staging and A03 WhatsApp real remain blockers.
  Gate 0 NO-GO. No production flag, generated site config, merge or deploy changed.

This documentation update creates a new HEAD; earlier CI results remain evidence
only of the specific code checkpoint above. Verify the current PR #32 and CI before
handoff or merge, and obtain independent review for the final pair of candidates.
