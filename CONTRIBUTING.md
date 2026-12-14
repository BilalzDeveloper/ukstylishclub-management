# Contributing

Welcome. This repo is the management console and ops workspace for UK Stylish
Club. Start with the [README](README.md) for what it does and how it's laid out.

## Running it locally

You need Node.js 22 (the version CI and the Dockerfile use).

```bash
npm install
cp .env.example .env   # every value is optional for a local look
npm run dev            # http://localhost:3000
```

With no tokens set, the console runs on seeded data and never touches the live
store. Data is kept in JSON files under `.data/` (gitignored).

## How we work

- **`main` is always deployable.** Don't push to it directly; open a pull request.
- **One change per branch and pull request.** Name branches after the change,
  e.g. `fix-telegram-captions` or `pricing-rules-ui`.
- **CI must pass.** Every pull request runs `npm run build` and
  `npm run typecheck` (see `.github/workflows/ci.yml`). Run them locally first.
- **The owner reviews and merges.** Ask for a review when your pull request is
  ready, and keep it small enough to read in one sitting.
- **Sync before you start:** `git checkout main && git pull`, then branch.

## Rules that protect the store

- **No secrets in the repo, ever.** Tokens go in `.env` (gitignored) or the host's
  environment settings. If one is committed by mistake, tell the owner straight
  away so it can be revoked; deleting the file doesn't remove it from history.
- **Never point a local or preview build at the live store** unless the owner has
  asked you to. Leave `SHOPIFY_ADMIN_ACCESS_TOKEN` and `TELEGRAM_BOT_TOKEN` unset.
- **Customer and sales data stays out of commits.** Reports under `ops/` are for
  the owner; don't add customer names, emails, phone numbers or addresses.
- `legacy/onboarder/` is retired. Don't change it.

## Where things are

| Path | What |
|------|------|
| `src/app/` | Next.js pages and API routes (dashboard, login, webhooks) |
| `src/modules/` | One folder per feature: onboarding, pricing, catalog, orders, … |
| `src/lib/` | Clients for Shopify, Telegram, AI, auth and storage |
| `prisma/` | Database schema (designed, not wired in yet) |
| `docs/` | Design docs, roadmap and decision records — read `docs/roadmap.md` for what's built |
| `.claude/skills/`, `ops/` | The owner's Claude workspace for day-to-day store work |

Working with Claude Code sessions? Also read
[`docs/working-with-claude.md`](docs/working-with-claude.md).
