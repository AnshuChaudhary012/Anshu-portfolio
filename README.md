# Anshu Chaudhary — Portfolio

A responsive developer portfolio built with Next.js, React, Tailwind CSS, and GSAP.

- **Live site:** https://anshu-portfolio-hazel.vercel.app/
- **GitHub:** https://github.com/AnshuChaudhary012/Anshu-portfolio

## Features

- Projects, skills, education, and profile information
- Responsive navigation and reduced-motion-aware animations
- Contact form with server-side validation and SMTP email delivery
- SEO and Open Graph metadata

## Run locally

Requires Node.js 20.9+ and npm.

```powershell
npm.cmd install
Copy-Item .env.example .env.local
npm.cmd run dev
```

Set the SMTP values in `.env.local` to enable contact form delivery. Keep this file private and do not commit it. Open http://localhost:3000.

For the safer Windows development workflow, run `npm.cmd run dev:safe`. See [the Windows workflow guide](docs/WINDOWS-DEV-WORKFLOW.md) for details.

## Available commands

| Command | Description |
| --- | --- |
| `npm.cmd run dev` | Start the development server |
| `npm.cmd run dev:safe` | Start with Windows port and process checks |
| `npm.cmd run dev:clean` | Clear the Next.js cache and start |
| `npm.cmd run dev:stop` | Stop this project's development server |
| `npm.cmd run lint` | Run ESLint |
| `npm.cmd run build` | Create a production build |
| `npm.cmd run start` | Start the production build |

## Contact form configuration

Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, and `CONTACT_TO` in `.env.local` or your deployment environment. `NEXT_PUBLIC_SITE_URL` sets the site's public URL. The form validates submissions on the client and server and includes a basic spam honeypot.

## Deploy

Deploy with Vercel by importing the GitHub repository, configuring the environment variables above, and deploying. Set `NEXT_PUBLIC_SITE_URL` to the deployed URL.

Portfolio content and links are in [components/portfolio.tsx](components/portfolio.tsx); shared styles are in [app/globals.css](app/globals.css).
