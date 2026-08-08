# Purelane — submission

A plant-based homecare storefront built as a Shopify **Online Store 2.0** theme
(Dawn-based), ported from a single-file HTML prototype (`purelane-homepage.html`).

## Notes (split by topic)

- **[BUILD-NOTES.md](BUILD-NOTES.md)** — what I'd flag about the original file, what I
  changed and why, and what I'd do with more time.
- **[DATA-MODEL.md](DATA-MODEL.md)** — the metafield & metaobject definitions and how
  they're created (reproducibly, via [`setup/seed.mjs`](setup/seed.mjs)).
- **[AI-WORKFLOW.md](AI-WORKFLOW.md)** — how the build was produced with an AI agent:
  what was delegated, where it failed and how it was caught, and what I'd systematise
  for twenty more.

## Setup & ops scripts

| Script                       | Purpose                                                        |
| ---------------------------- | ------------------------------------------------------------- |
| `setup/seed.mjs`             | Create metafield/metaobject definitions, products, reviews, collections (idempotent). |
| `setup/deploy-all.mjs`       | Push the full Purelane theme surface to the live (MAIN) theme. |
| `setup/check-live.mjs`       | Read files back from the live theme to verify a deploy landed. |

All read `SHOPIFY_STORE` / `SHOPIFY_ADMIN_TOKEN` from a **git-ignored** `.env`
(copy `.env.example`). No secret is ever committed.

## Handing the repo to another machine (full history)

The git history lives in **`.git`** (branch `main`). Two options:

### Option A — `git bundle` (most reliable; one file carries all history)
```powershell
# On this machine:
cd c:\Projects\Temp\Gungun\purelane-theme
git bundle create purelane-theme.bundle --all

# Move purelane-theme.bundle to the other machine, then:
git clone purelane-theme.bundle purelane-theme
cd purelane-theme
git remote remove origin
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

### Option B — zip the folder (must include the hidden `.git`)
```powershell
# On this machine (Compress-Archive on the FOLDER keeps .git):
cd c:\Projects\Temp\Gungun
Compress-Archive -Path 'purelane-theme' -DestinationPath purelane-theme.zip -Force

# On the other machine, after extracting:
cd purelane-theme
git log --oneline          # verify history is present
git remote add origin https://github.com/<you>/<repo>.git
git branch -M main
git push -u origin main
```

> Create the GitHub repo **empty** (no README/.gitignore/licence) so the push
> applies cleanly. If it already has commits, run `git pull --rebase origin main`
> first. `.env`, `node_modules/` and `*.zip` are git-ignored, so **no secrets ship**.
