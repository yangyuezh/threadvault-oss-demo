# Source and attribution

Copyright © 2026 Yang Yue. The accompanying [MIT License](LICENSE) applies to this edition.

| This edition | Origin in ThreadVault OSS | Adaptation |
| --- | --- | --- |
| `src/adapters/` | `app/import-adapters/{shared,generic-json,chatgpt-export,claude-export}.ts` | Browser ES modules with TypeScript annotations removed. This edition preserves role names for system, developer and tool messages, and skips empty export mapping nodes. |
| `src/library.mjs` | `app/import-adapters/registry.ts` and the search predicate in `app/threadvault-app.tsx` | JSON adapter selection and text search; retains original records, handles provider tags, and assigns stable import keys. |
| `src/vault.mjs` | Browser storage functions in `app/vault-repository.ts` | IndexedDB writes and lookups scoped to a separate demo database, with a clear operation. |
| `fixtures/synthetic-notes.json` | `fixtures/synthetic-notes.json` | Original invented four-conversation example, copied unchanged. |

The display layer uses browser APIs, system fonts, and an original typographic mark. This static edition ships no third-party runtime libraries or fonts.
