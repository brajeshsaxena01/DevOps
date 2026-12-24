# DevOps

Portfolio site for Brajesh Kumar Saxena, DevOps & Cloud Infrastructure Engineer.

Built with Next.js 16 (static export), React 19, Tailwind CSS 4 and three.js through React Three Fiber.

## Run locally

```bash
npm install
npm run dev
```

Build the static site into `out/`:

```bash
npm run build
```

## Deploy

Netlify reads `netlify.toml`: it runs `npm run build` and publishes `out/`. The contact form sends email through EmailJS (`lib/emailjs.ts`), using the same account as my-portfolio.

## Notes

- The architecture diagrams and pipeline runs are illustrations of the work, not live systems.
- Logos come from the Iconify `logos`, `devicon` and `simple-icons` sets.
