# Hindi to English Translator

A full-stack TypeScript application that translates Hindi text into natural English using the OpenAI Responses API. The API key stays in the Node.js backend and is never sent to or bundled with the React client.

## Prerequisites

- Node.js 20 or newer
- npm 10 or newer
- An OpenAI API key

## Setup

1. Open a terminal in this project folder.
2. Install dependencies:

   ```powershell
   npm install
   ```

3. Create the backend environment file:

   ```powershell
   Copy-Item .env.example .env
   ```

4. Open `.env` and replace `replace_with_your_api_key` with your real key.
5. Start both the backend and frontend:

   ```powershell
   npm run dev
   ```

6. Open `http://localhost:5173`.

Keep `.env` private. Never add a real API key to React code, `VITE_*` variables, Git, or screenshots.

## Available scripts

From the project root:

- `npm run dev` - runs the React app and Node.js API together
- `npm run build` - builds both applications
- `npm run start` - starts the built/compiled backend server

The backend listens on `http://localhost:3001`. During development, Vite proxies `/api` requests to it.

For production, build the project and set `NODE_ENV=production` before starting the backend:

```powershell
npm run build
$env:NODE_ENV = "production"
npm run start
```
