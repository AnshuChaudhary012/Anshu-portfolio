# Anshu Chaudhary — Portfolio

A beginner-friendly personal portfolio built with the Next.js App Router, Tailwind CSS 4, GSAP, and Nodemailer.

## Run it locally

1. Install Node.js 20.9 or later.
2. Open a terminal in this folder and run `npm install`.
3. Copy `.env.example` to `.env.local` and fill in the SMTP settings and destination email. Keep `.env.local` private.
4. Run `npm run dev`, then open http://localhost:3000.

The contact form validates fields in the browser and again on the server. The API route uses the SMTP settings in `.env.local`; it does not send mail until those values are configured. The hidden `website` field is a basic spam honeypot.

## Make it yours

- The verified profile photo and project screenshots are stored in `public/`.
- Projects, GitHub links, LinkedIn, Instagram, email, skills, and education are set in `components/portfolio.tsx`.
- Add a real resume PDF as `public/resume.pdf` if one becomes available; the old portfolio did not include a resume.

## Add a dark mode toggle

Tailwind 4 can use a class on the root element to select dark styles. A simple next step is to add a theme button in the navigation, store `dark` or `light` in React state, and toggle the `dark` class on `document.documentElement`. In `app/globals.css`, define dark colors under `:root.dark` (for example, dark navy background, lighter text and a blue accent), then add matching dark styles for the cards and inputs. Read the saved choice from `localStorage` in an effect so it persists between visits. Keep the light theme as the default.

## Folder guide

- `app/`: the home page, shared layout and styles, plus the contact API route.
- `components/portfolio.tsx`: navbar, sections, cards, animation and form interactions.
- `public/`: profile and project artwork plus the resume PDF.
- `.env.example`: names of the email settings to configure locally and on Vercel.
- `layout-preview.svg`: the approved page layout preview.

## Publish with GitHub and Vercel

1. Create an empty GitHub repository and copy its remote URL.
2. From this folder, run `git init`, `git add .`, and `git commit -m "Build portfolio layout"`.
3. Connect the repository with `git remote add origin <your-repository-url>` and push with `git push -u origin main`.
4. In Vercel, import that GitHub repository. Vercel detects Next.js and builds the site.
5. In the Vercel project settings, add `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, and `CONTACT_TO` as environment variables. Add `NEXT_PUBLIC_SITE_URL` with your deployed site URL if you use it. Do not commit `.env.local` or expose SMTP credentials in browser code.
6. Redeploy after adding or changing environment variables, then try the contact form on the live site.

## Commit as you go

Use a small commit after each finished part, for example `Add responsive portfolio sections`, `Add contact form and email route`, `Add motion and metadata`, and `Add setup and deployment guide`.
