# VedVyas

VedVyas is a scripture study application built with Next.js. It includes a
verse reader, scripture search, reading progress and streaks, bookmarks,
journal entries, and AI-assisted study tools.

## Features

- Browse Bhagavad Gita verses and related commentary
- Search scripture concepts and view related citations
- Create an account and track reading progress
- Save bookmarks and journal entries
- Explore daily contemplation and study resources
- Use OpenAI or Gemini for AI-generated study responses

## Prerequisites

- Node.js 20 or newer
- npm
- A PostgreSQL database
- Optional: an OpenAI API key or Gemini API key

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
   OPENAI_API_KEY=""
   GEMINI_API_KEY=""
   NEXT_PUBLIC_BASE_URL="http://localhost:3000"
   ```

   `DATABASE_URL` is required for authentication and progress features.
   `OPENAI_API_KEY` and `GEMINI_API_KEY` are optional. If neither key is
   configured, search falls back to its built-in sample response. The
   `NEXT_PUBLIC_BASE_URL` setting is optional for local development.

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
