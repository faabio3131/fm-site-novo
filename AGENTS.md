# AGENTS.md

- Preserve the production main branch and published site; use reviewed candidate branches.
- Run npm run build, npm test and git diff --exit-code -- docs before requesting merge.
- Keep generated docs/assets in sync with assets. Do not change product copy, checkout,
  contact configuration or other concurrently developed work outside the authorized scope.
- AnaClara V2 is FM institutional only. No activation, production endpoint change, merge
  or publication without separate explicit approval. Do not send real messages in tests.

- For AnaClara PR4, read ANACLARA_WIDGET_V2.md and the backend's canonical
  certification matrix before resuming. Update the matrix, evidence and handoff
  when the status changes; keep historical results tied to the exact tested SHA.
- Preserve work through frequent safe checkpoints on the authorized branch.
  Verify the published ref; if unavailable, preserve a sanitized patch/bundle
  in an explicitly authorized private destination. Never force-push or publish
  secrets. Documentation-only changes also need CI on the effective HEAD.
