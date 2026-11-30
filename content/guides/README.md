# Writing a guide

Each guide is one `.ts` file in this folder. The page at `/guides/<slug>` is built from it automatically, along with its card on `/guides`, its sitemap entry and its search-engine data.

## Add a new guide

1. Copy the closest existing guide:
   - Career roadmap: `full-stack-developer-roadmap.ts`
   - Exam pattern: `tcs-nqt-exam-pattern.ts`
   - Certification: `aws-cloud-practitioner-roadmap.ts`
   - Topic guide: `dsa-from-scratch.ts`
2. Rename the file to the new slug, for example `infosys-exam-pattern.ts`, and change `slug` to match it.
3. Edit the text. Your editor shows an error if a required field is missing (the shape is defined in `lib/guides.ts`).
4. Import the file in `index.ts` and add it to the `guides` list.
5. Run `npm run dev` and open `http://localhost:3000/guides/<slug>` to check it.

## Building blocks (`sections`)

Use any mix, in any order. Each section becomes a heading and an "On this page" link.

| `type` | Shows | Use for |
|---|---|---|
| `roadmap` | Step-by-step timeline with checkboxes and saved progress | Career and certification roadmaps |
| `pattern` | Exam pattern table grouped by part | Company exam patterns |
| `syllabus` | Tabs with topics marked high, medium or low weight | Exam syllabus |
| `weights` | Domains with % bars | Certification exam domains |
| `plan` | 4-column week or day plan | Short prep plans |
| `text` | Paragraphs and bullet points | Anything else |

## Keep it accurate

- Exam and certification guides need `verified: { date, against }` and `sources` with official links. Re-check the facts and update `verified.date` every hiring season.
- If a company does not publish a number (for example question counts), mark it "approx." and say so in the section `note`.
- Change `updated` whenever you edit a guide. It appears on the page and in the sitemap.
- `course.title` should match a course name in `lib/courses.ts`.
