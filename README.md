# logwillreplitnew

Estate planning app (Logwill). Source lives in [`LogwillSecure/`](LogwillSecure/).

This is the Replit project running on Cursor / any Node host: same app, local Postgres instead of Replit Secrets.

```bash
cd LogwillSecure
npm install
npm run setup:local    # Postgres, .env, drizzle schema
npm run dev            # http://localhost:5000
```

Optional: set `STRIPE_SECRET_KEY` and email vars in `.env` for checkout and mail.
