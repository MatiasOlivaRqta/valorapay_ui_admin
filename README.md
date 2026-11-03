This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy

Set server-only environment variables (never `NEXT_PUBLIC_*`):
- `API_URL`: base URL of the back.
- `PROXY_SECRET`: same value as the back's `PROXY_SECRET`; the back only trusts the forwarded client IP when it matches.

The first server receiving the browser's connection must overwrite (not append to) `X-Forwarded-For` with the client IP, and Next must only be reachable through it. On Vercel, nothing extra is needed: its edge overwrites `X-Forwarded-For`. On a VPS, put Caddy (`header_up X-Forwarded-For {remote_host}`) or nginx (`proxy_set_header X-Forwarded-For $remote_addr;`) in front.
