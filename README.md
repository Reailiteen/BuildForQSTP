# QSTP Radar

## Setup

1. Install dependencies:

```bash
pnpm install
```

2. Copy environment template and fill in values:

```bash
cp .env.example .env.local
```

3. Set up your Supabase project and paste these keys into `.env.local`:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

4. Run the app:

```bash
pnpm dev
```

If required environment variables are missing, startup fails with a clear error that names the missing keys.
