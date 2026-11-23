# Handoff: sisyfuz.com (site only)

Gitignored (`*.local`). Read README.md for the folder map and commands.

## Where things stand (2026-11-23)

- Branch `simplify-site` (from `4682eb2`, same content as `origin/main` `effd166`). **Nothing committed, pushed or deployed.**
- Removed from this repo: the live page, the companion app, the private agenda. The live site still has them until this branch is on `main`.
- Live + companion are parked in `../sisyfuz-live-parked`. The agenda is its own project in `../sisyfuz-agenda` (see its `GO-LIVE.md`).
- Frontend restructured: `src/sections.js` is the one list of pages; `src/pages/`, `src/layout/`.
- Worker `sisyfuz-counter` now only has `POST /` (press counter).

## Order for going live (the user does this)

1. Go live with the new agenda first (`../sisyfuz-agenda/GO-LIVE.md`) and test it.
2. Then merge `simplify-site` into `main` and push (Pages rebuilds the site).
3. Then `cd worker && npx wrangler deploy` (removes `/agenda` and `/live` from the old worker).
4. Optional: delete the old worker secrets in Cloudflare that are no longer used (`BROADCAST_SECRET`, `AGENDA_*`) and the unused lines in `.env.local`.

## Rules (from the user)

1. The repo is PUBLIC. Never commit secrets or the partner's real name.
2. Don't push and don't deploy: the user does that. Commit only when asked.
3. Terminal character grid: see README "Design rule".
4. `gh` isn't installed.

## Open notes

- The privacy page lists a `sisyfuz_theme` key that no code sets.
- CSP still allows `https://file.garden`, `blob:` and `data:`; unknown whether Sanity content needs them.
- Local branches `agenda`, `ascii-transition`, `site-improvements` still exist (the last two are merged into local `main`).
