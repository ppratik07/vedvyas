# VedVyas

VedVyas is a scripture study application built with Next.js. It includes a
verse reader, scripture search, reading progress and streaks, bookmarks,
journal entries, and AI-assisted study tools.

## Features

- Browse Bhagavad Gita verses and related commentary
- Search scripture concepts and view related citations
- Create an account and track reading progress
- Save, edit and export bookmarks and journal entries
- Ask AI questions about the verse you are reading
- Explore daily contemplation and study resources
- Use Azure OpenAI or OpenAI for AI-generated study responses

## Prerequisites

- Node.js 20 or newer
- npm
- A PostgreSQL database
- Optional: an Azure OpenAI deployment or an OpenAI API key

## Run Locally

1. Clone the repository and enter the project directory:

   ```bash
   git clone https://github.com/ppratik07/vedvyas.git
   cd vedvyas
   ```

2. Install dependencies:

   ```bash
   npm ci
   ```

3. Create the local environment file:

   ```bash
   cp example.dist.env .env.local
   ```

4. Update `.env.local` with your configuration:

   ```dotenv
   DATABASE_URL="postgresql://user:password@localhost:5432/vedvyas"
   SESSION_SECRET=""
   OPENAI_API_KEY=""
   AZURE_OPENAI_ENDPOINT="https://<resource>.openai.azure.com"
   AZURE_OPENAI_API_KEY=""
   AZURE_OPENAI_DEPLOYMENT=""
   ```

   `SESSION_SECRET` signs login cookies and must be at least 32 characters; generate
   one with `openssl rand -hex 32`. `DATABASE_URL` is required for authentication and progress features.
   AI settings are optional. Set all three `AZURE_OPENAI_*` values to use Azure, or
   `OPENAI_API_KEY` to use OpenAI. With neither, AI search and AI verses are
   unavailable.

5. Create the database tables using Drizzle:

   ```bash
   npx drizzle-kit push
   ```

   This uses `DATABASE_URL` and the schema in `src/lib/db/schema.ts`.

6. Start the development server:

   ```bash
   npm run dev
   ```

7. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server after building |
| `npm run lint` | Run ESLint |

## Production Build

Build and start the application locally with:

```bash
npm run build
npm run start
```

## Email, database changes and checks

- Password reset and email verification need `RESEND_API_KEY`, `EMAIL_FROM` and
  `APP_URL` (the site's public address).
- Apply the SQL files in `supabase/migrations` to the database before deploying code
  that depends on them.
- `npm run lint`, `npm run typecheck` and `npm test` run in CI on every pull request.
- `GET /api/health` returns 200 when the app can reach its database.
