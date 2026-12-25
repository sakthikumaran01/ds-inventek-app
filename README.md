# DS Inventek website

The website of DS Inventek (Down South Inventek Pvt. Ltd.): robotics courses for students in Grades 4–12 and robotics labs for schools. Live at https://www.dsinventek.com, hosted on Vercel.

Built with Next.js (App Router), React and CSS Modules. No database: enquiries are sent by email.

## Start

Needs Node.js 22.13 or newer in the 22 series (`engines` in `package.json` tells Vercel the same). For the browser tests also Google Chrome and, once per computer, `npx playwright install webkit firefox` (`npm run check` needs only Chrome).

```bash
npm install
cp .env.example .env.local   # every setting is explained in the file
npm run dev                  # http://localhost:3000
```

## Where things are

| To change | Look in |
|---|---|
| Texts, courses, services, menu, phone number | `data/content.json` (facts used more than once are typed once, under `programme`). The phone number, WhatsApp number and grades are also in `lib/browserFacts.mjs`; the build stops if they differ |
| DS Block Code is ready to open | set `products.blockCode.live` to `true` in `data/content.json`: the label, the button, the address and the data for search engines on `/products` change by themselves |
| Search titles, descriptions, parent questions, "last updated" dates | `data/pages.json` |
| Privacy Policy, Terms, Refund Policy | `data/legal.js` |
| Colours for dark and light mode | `app/theme.css` |
| Shared styles (buttons, cards, text sizes) | `app/globals.css` |
| Pages | `app/` and `components/pages/` |
| Forms | `components/forms/`, `components/modals/`, `components/courses/CurriculumGate.jsx` |
| Sending the form emails | `app/api/`, `lib/mailer.js`, `lib/formSecurity.js` |
| Structured data for search engines | `lib/structuredData.js` |
| Security headers and redirects of old addresses | `next.config.js` |

After changing a page's text, also change its `updated` date in `data/pages.json`. After changing a photo, give the file a new name: browsers keep the old one for 30 days.

## Commands

| Command | What it does |
|---|---|
| `npm run check` | Everything below that a change must pass: code check, unit tests, build, page sizes, main browser tests. Stop `npm run dev` first |
| `npm run lint` | Code check with ESLint |
| `npm test` | Unit tests |
| `npm run build`, `npm start` | Production build, and running it |
| `npm run warm` | Converts every photo once, so that no visitor waits for it. Only when `npm start` serves the site; Vercel does not need it |
| `npm run budget` | Page and photo size limits, after a build |
| `BASE_URL=http://localhost:3000 npm run test:responsive` | All browser tests (layout, themes, forms, search, speed) on a running production build |
| `npm run analyze` | Opens a map of what is inside the JavaScript |
| `npm run og` | Draws the link preview pictures again after a title change |
| `npm run indexnow` | Tells Bing about changed pages (needs `INDEXNOW_KEY`) |
| `npm audit --omit=dev` | Known problems in packages |

`EMAIL_SETUP.md` explains the mail account.
