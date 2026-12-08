# AnaClara PR4 — candidate widget protocol

Backend PR: https://github.com/faabio3131/fm-vendedor-recuperacao-vendas/pull/172

This candidate adds an explicit opt-in `FM_CHAT_CONFIG.protocolV2 === true` for the FM slug.
The generated site configuration remains unchanged and therefore legacy. Use only in
an isolated staging environment known to implement the PR3 contract. Never enable this
configuration against a legacy or downgraded server. No production publication authorized.

V2 uses cryptographic UUIDv4, an in-memory session per document, stable request ID
and exact payload on an explicit retry of an uncertain request, a single in-flight
request, and acknowledgement only after presentation of the exact reply in the visible
chat. Reload resets session and pending receipt to avoid cross-tab and stale receipts.
No local FAQ or catalogue additions in V2; no auto-send to WhatsApp. Other slugs keep
the existing contract. This is a conservative first candidate: continuity across page
reload is not included; browser and backend staging tests are still mandatory.
