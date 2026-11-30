# InfySkill website

Marketing site for InfySkill EduTech: InfySkill Academy (CRT, FDP, workshops, courses, projects, internships) and the InfyTrak and InfyQuiz products.

Built with Next.js 16 (App Router), React 19 and plain CSS.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in values
npm run dev                  # http://localhost:3000
```

`npm run build` creates a production build and `npm run lint` runs ESLint.

## Where things live

- `lib/site.ts` — contact details, navigation, stats, company logos and recognitions. Edit here to update them site-wide.
- `app/site.css` — the design system (all classes start with `is-`).
- `components/blocks.tsx` — shared page sections (hero, stats, CTA, FAQ, trust band).
- `app/page.tsx` — home page. New pages: `/academy`, `/academy/crt`, `/academy/fdp`, `/workshops`, `/infytrak`, `/infyquiz`, `/colleges`, `/students`, `/contact`.
- `content/guides/` — the Guides section (`/guides`): one file per roadmap, exam pattern or certification guide. See `content/guides/README.md` to add one.
- `app/api/enquiry` — contact form endpoint. Needs the SMTP variables; without them the form shows email/WhatsApp instead.
- `app/styles.css` and `app/home.css` — styles for older pages that have not been rebuilt yet (courses, projects, internships, about, careers, webinars, tools, login).

## Content to confirm

Search the code for `TODO` — the partner-college testimonial is a placeholder, and CRT/FDP module lists should be confirmed with the team.
