# Local Development

1. Copy `.env.example` to `.env`.
2. Run `corepack pnpm install`.
3. Run `corepack pnpm docker:up`.
4. Run `corepack pnpm db:generate`.
5. Run `corepack pnpm db:migrate`.
6. Run `corepack pnpm db:seed`.
7. Run `corepack pnpm dev`.

The seed creates a demo account:

- Email: `demo@battle.dev`
- Password: `password123`

Without `JUDGE0_API_KEY`, the evaluation service uses a mock evaluator so the rest of the app can be tested locally.
