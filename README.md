# Aniq Salon & Tattoos

Premium Next.js website for Aniq Salon & Tattoos Dachepalli.

## Features

- Responsive black-and-gold salon website
- Service menu and tattoo gallery
- WhatsApp click-to-chat appointment booking
- Live queue joining with token numbers
- Service-based queue wait time calculations
- Protected admin dashboard for token queue management

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production Build

```bash
npm run build
npm run start
```

## Deploy on Render

This app needs a Render **Web Service** because it uses Next.js API routes.

1. Push this repo to GitHub.
2. In Render, create a new **Blueprint** from the repo, or create a new **Web Service** manually.
3. If creating manually, use:

```text
Language: Node
Build Command: npm ci && npm run build
Start Command: npm run start
```

4. Set environment variables:

```text
NODE_VERSION=20
COOKIE_SECURE=true
ADMIN_PASSWORD=your-secure-admin-password
NEXT_PUBLIC_SITE_URL=https://your-render-service.onrender.com
WHATSAPP_GRAPH_VERSION=v23.0
```

Optional WhatsApp notifications:

```text
WHATSAPP_ACCESS_TOKEN=your-meta-token
WHATSAPP_PHONE_NUMBER_ID=your-phone-number-id
```

Queue and appointment data is stored in `.data/aniq-salon.json` by default. Render's free filesystem is ephemeral, so that data can be lost after restarts or deploys. For persistent production data, use a paid Render persistent disk and set:

```text
DATA_DIR=/var/data
```

Mount the disk at `/var/data`.

## Admin

Local default password:

```text
aniq-admin
```

Set `ADMIN_PASSWORD` in `.env.local` for production.

## Environment

Copy `.env.example` to `.env.local` and fill values as needed.
