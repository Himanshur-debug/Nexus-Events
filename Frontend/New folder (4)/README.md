# NexusEvents Frontend

React 19 + Vite 7 + Tailwind CSS frontend for the **NexusEvents** platform.

For full project documentation, architecture, and backend setup, see the [root README](../../README.md).

## Quick Start

```bash
cp .env.example .env
npm install
npm run dev
```

## Available Scripts

- `npm run dev` — Start the Vite development server (`http://localhost:5173`)
- `npm run lint` — Run ESLint across the codebase
- `npm run build` — Build the code-split production bundle into `dist/`
- `npm run preview` — Preview the production build locally

## Environment Variables

- `VITE_API_BASE_URL` — Backend API base URL (default: `http://localhost:9090/api`)
