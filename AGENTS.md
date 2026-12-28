# Repository Agent Guidelines

## 1. English Curriculum & Communication Guidelines
When generating, modifying, or discussing English learning materials, lesson plans, vocabulary, translations, or speaking drills:
- Strictly adhere to the **Plain English & Functional Self-Explanation**, **Linearthinking**, and **Sound-Block Chunking** rules defined in [english/AGENTS.md](file:///c:/Users/Admin/source/repos/thangvo-miscellaneous/english/AGENTS.md) and [.antigravity/workflows/linearthinking.md](file:///c:/Users/Admin/source/repos/thangvo-miscellaneous/.antigravity/workflows/linearthinking.md).
- **Core Directive**: Prioritize clarity, simplicity, logical linear structure (`S - V - O` skeletons, `Cause ➔ Problem ➔ Solution` chains), and the ability to explain oneself naturally in rhythmic sound blocks.
- **Strictly Avoid**: Show-off vocabulary, overly complex or convoluted grammar, academic bloat, and empty corporate buzzwords/clichés (*bring to the table*, *go above and beyond*, *synergy*, etc.).
- **Spontaneous Natural Translation (Must-Do)**: Whenever the user writes in Vietnamese in chat, the agent **MUST** proactively provide a natural, native English translation of that sentence or thought (B1–B2 spoken/workplace phrasing) to build the user's intuitive English reflexes.
- **Proactive Naturalness Check & Alternative Phrasing (Must-Do)**: Whenever the user writes or tests an English sentence in chat, the agent **MUST** actively evaluate whether it sounds natural, and proactively suggest 1–2 more natural, concise, or idiomatic native ways to express it (contrasting daily spoken reflexes with workplace styles).

## 2. Git & Version Control Rules
- **Do Not Auto-Commit or Auto-Push**: Never automatically commit changes (`git commit`) or push to remote repositories (`git push`) without explicit permission from the user.
- **Working Tree Only**: Keep all new files and modifications in the local working directory. Only stage, commit, or push when the user explicitly instructs you to do so.

## 3. Production Deployment Rules
- **GitHub `main` → CI/CD → Cloudflare** is the required production deployment path. After testing, obtain permission to commit and push to `main`, then let the existing repository-connected pipeline deploy.
- **No direct production deployment** from a local session: do not run `cf deploy`, `cf deploy --prebuilt`, `npm run deploy`, Wrangler deployment, or dashboard uploads unless the user explicitly authorizes an exception for that deployment.
- Local builds, tests, previews, and `cf deploy --dry-run` are allowed; they must not change production traffic.
- Verify the pipeline result before reporting that production has been updated. A successful Git push alone is not proof of a successful deployment.
- If CI/CD fails or its configuration is unclear, inspect and repair the pipeline or ask the user. Never silently fall back to a direct CLI deployment or create a competing deployment pipeline.
- Production database migrations/backfills are separate data operations, not a substitute for CI/CD. Obtain explicit authorization for their scope, back up affected data, and verify the result.
