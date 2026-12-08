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
the existing contract. Browser and backend staging tests are still mandatory.
