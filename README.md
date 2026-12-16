# protfolio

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

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load Chivo and Chivo Mono for the rebuilt portfolio.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Agentic portfolio rebuild

The four chapters share a native 2600ms assembly engine. Original content lives in `app/portfolio-data.mjs`; timing and the header status toggle live in `app/lib/agentic-build/config.mjs`.

- [Architecture and tuning](docs/AGENTIC_BUILD.md)
- [Design decisions](docs/REBUILD_PLAN.md)
- [Verification and open design-tool findings](docs/audits/rebuild-verification.md)

Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`. For production browser checks, start `npm run start -- --hostname 127.0.0.1 --port 34174` and run `npm run test:browser` in another terminal. No deployment or push is part of the local rebuild.
