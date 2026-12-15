# Copy this block to CLAUDE.md, .cursorrules, .github/copilot-instructions.md, and GEMINI.md

1. Read design.md §0 and PRD.md §11.3, §15 before any change.
2. Tokens only. Additive changes only. Never alter existing tokens/props/logic.
3. UI task? Don't touch src/lib/scoring. Scoring task? Don't touch src/components or styles.
4. Add bn + en i18n keys for every string.
5. Never put personal data from sample PDFs into the repo.
6. Never present placeholder weights as official.
7. Run: npm run lint && npm run check:tokens && npm run test before finishing.
8. Small PRs; one concern each; update design.md changelog if you add tokens/variants.
