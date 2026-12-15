1. Read design.md §0 and PRD.md §11.3, §15 before any change.
2. Tokens only. Additive changes only. Never alter existing tokens/props/logic.
3. UI task? Don't touch src/lib/scoring. Scoring task? Don't touch src/components or styles.
4. Add bn + en i18n keys for every string.
5. Never put personal data from sample PDFs into the repo.
6. Never present placeholder weights as official.
7. Run: npm run lint && npm run check:tokens && npm run test before finishing.
8. Small PRs; one concern each; update design.md changelog if you add tokens/variants.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
