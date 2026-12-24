# Handover

State after the redesign, 24 December 2026. Every page is built and tested. The two reviews were done before the redesign. The site cannot launch yet: 111 gaps are still marked, the enquiry form is switched off, and the legal pages need a lawyer.

- **LAUNCH.md:** go or no-go, blockers with owners, runbook, every missing fact.
- **audit/REPORT.md:** checks run and not run, security findings, weak claims, threat model.
- **DECISIONS.md:** reasons for choices.

`mockups.html` was not supplied. The layout was measured from the pictures in the brief PDF, so expect differences of a few pixels.

## Page status

"Done" means the page, its states and its checks are finished. "Partial" means it is built, but shows facts that are still missing.

| Page | Status | What is missing |
| --- | --- | --- |
| `/` | Partial | Funder, grant number and output of three projects, QR code (needs the site address) |
| `/products`, `/services`, `/portfolio` | Partial | Two product names |
| `/products/product-passports` | Partial | Name, version, hosting, price, interfaces, product groups covered, review date |
| `/products/digital-twins` | Partial | The same, plus what it does and does not do |
| `/services/ai-engineering` | Partial | Length, price, team, what it does not do, review date |
| `/services/security-review`, `privacy-engineering`, `blockchain-integration` | Partial | The same, plus the text of all four steps |
| `/research` | Partial | What each topic does not cover |
| `/research/prove-origin`, `minimal-data`, `trace-answers` | Partial | Everything except the question |
| `/trust` | Partial | Security practices, customer data handling, sub-processors, hosting, date of the first outside audit, test terms |
| `/company` | Partial | Founding year, team size, locations, open roles |
| `/contact`, `/contact/sent`, `/enquiry` | Partial | Contact details, response time. The form works in tests and is switched off on the real site |
| `/legal`, `/privacy`, `/accessibility` | Partial | Marked "needs legal review". Structure only, not legal text |
| `/insights` | Done | Empty, because no articles were supplied. Left out of the footer and search engines until there is one |
| `/insights/<article>` | Done | Tested with a test article only |
| 404, `robots.txt`, `sitemap.xml` | Done | The sitemap is written only for a live build |

## Adding a language

Only English exists. No translation was supplied. Pages select `defaultLocale`. The current path helper does not create routes. The switch links to the homepage. It appears when a second language is registered.

1. Obtain reviewed translations for both copy files and for each published entry. Register the code and name in `src/i18n/locales.ts` and the copy in `src/i18n/index.ts`. Check the font covers the script.
2. Translate the sample passport labels and values, regulation wording, source names, periods, retention units, company slots and social image text. Check date formats, plurals, claim checks and legal wording. Update the languages in `security.txt` as appropriate.
3. Give each collection entry a unique ID that includes its locale. Astro's glob loader uses an explicit slug as the ID by default. Reusing the slug alone can replace another translation. Keep stable offer references for projects, proofs, rules and form submissions. Select the requested translation in `src/lib/content.ts`. Check each locale at release.
4. Share templates and generate prefixed routes for translated pages, filters and details. Keep English paths unchanged. Pass the locale to layouts and components. Set the page language, canonical and alternate links, metadata, structured data, sitemap and social images. Link the switch to equivalent pages. Define what to show when a translation is missing and omit links to absent pages.
5. Handle the prefixed enquiry POST and GET routes. Translate errors and the saved offer label. Preserve input and the selected offer. Redirect to the matching contact and success pages. Share storage and rate limits across languages.
6. Test a complete visit from the switch through an offer, a form error, submission and confirmation. Test missing translations, switching back, long German and Russian words, keyboard focus, 24 px targets, 320 px width, 400% zoom and 200% text.

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Installs dependencies. Needs Node 22.23.4 or later |
| `npm run dev` | Local site with live reload |
| `npm run build` | Production build: pages in `dist/client`, server in `dist/server`. Fails on invalid content |
| `npm start` or `npm run preview` | Runs the production build with its security headers. `HOST` and `PORT` set the address |
| `npm run check` | Type check |
| `npm run test:rules` | Tests of the content rules, the enquiry code, the pump model and the launch check |
| `npm run build:tests` | Builds the draft in `dist`, the configured site in `dist-passport` and test entries in `dist-fixtures` |
| `npm run test:pages` | Builds all three, checks their files and runs Chrome tests. Saves pictures to `screenshots/` |
| `npm run test:proxy` | Uses Docker Compose, a local certificate and two clients to test Caddy and the message limit |
| `npm test` | Rules and pages. Run the Docker test separately |
| `npm run slots` | Lists every missing fact, in the source and on the pages. Build first |
| `npm run measure` | Measures `dist-passport` with Chrome and writes `src/data/site-passport.json`. Run `npm run build:passport` first and rebuild after |
| `npm run social` | Draws the four social images in `public/social/` |
| `npm run check:outside` | Checks links to other websites and the age of regulation dates |
| `BROWSER=firefox npx playwright test` | The browser tests in Firefox, or `webkit`. Run `npx playwright install firefox webkit` first |
| `docker compose build site` | Builds the container. See LAUNCH.md |

## Settings

| Variable | Effect | Needed |
| --- | --- | --- |
| `SITE_URL` | Switches on the QR code, canonical addresses, social images, structured data, sitemap and `security.txt`. When the server runs, it switches on HSTS | At build and when the server runs |
| `SITE_LIVE=true` | Checks offer reviews and available products. Enables indexing and the sitemap | At build |
| `ENQUIRY_RETENTION_DAYS` | Leave empty to turn off the form. Otherwise supply at least two whole days. The server uses the built value | At build |
| `ENQUIRY_DIR` | Required for an enabled form. Keep this folder mounted for cleanup even when the form is off | When the server runs |

With Docker, use `.env`. Each file is named `YYYY-MM-DD.expires-YYYY-MM-DD.jsonl` for the UTC receipt day and original expiry day. A policy change can split a day across files. The server purges at startup and hourly. Keep the original expiry for backups too. See LAUNCH.md.

## File map

| Path | Contents |
| --- | --- |
| `src/site.ts` | Company facts and settings |
| `src/content/offers`, `projects`, `proofs`, `insights` | Content, one file per entry. Proofs and insights are empty |
| `src/data/rules.yaml` | Every regulation date on the site |
| `src/data/site-passport.json` | Measured figures for `/trust` |
| `src/data/sample-passport.ts` | Fictional passport values and who may read them |
| `src/content/schemas.ts`, `src/content.config.ts` | Schemas and wording rules |
| `src/lib/content.ts` | The only way pages read content |
| `src/lib/rules.ts` | `toneOf`, `offerPath`, `canBuy`, `mayPublish`, `confirmedDeadline` |
| `src/lib/slots.ts` | Finds [missing facts], so pages can leave them out and the launch check can list them |
| `src/lib/pump.ts` | The pump laws behind the twin example |
| `src/data/photos.ts`, `src/assets/photos/` | Photographs, their descriptions, authors and licences |
| `src/lib/enquiries.ts`, `enquiry-server.ts` | Form checks, message limit, storage |
| `src/lib/article-html.ts` | Rejects scripts and outside pictures. Articles can show code samples and local pictures |
| `server/index.ts`, `headers.ts`, `storage.ts` | Starts the site, adds the security headers, deletes old enquiries |
| `src/lib/structured-data.ts` | Structured data. Leaves out anything that contains a slot |
| `src/i18n/en.ts`, `en.pages.ts` | Interface text: shared and homepage, other pages |
| `src/styles/tokens.css`, `global.css` | Design tokens, surfaces, base styles |
| `src/layouts/Base.astro`, `src/components/`, `src/pages/` | Page shell, shared parts, pages |
| `src/integrations/` | Live offer checks, sitemap, `security.txt`, retention period for the server |
| `Dockerfile`, `compose.yaml`, `deploy/` | Containers, proxy and example settings |
| `.github/workflows/ci.yml` | CI: types, rules, audit, build, links, accessibility, budgets, three browsers, weekly outside check |
| `audit/` | Report and raw output |
| `tests/`, `tests/fixtures/` | Tests, and the content of the test site |
| `scripts/` | The commands above |

## Design system

- **Colour:** `--night` text, page tops and footer, `--weld` the deadline band, main buttons on navy and small marks, `--haze` quiet sections, `--dusk` and `--far` readiness markers only, `--chart-1` and `--chart-2` chart lines, `--madder` restricted fields and errors, `--slate` secondary text on white, `--line`, `--white`.
- **Surfaces:** `tone-weld`, `tone-haze`, `tone-white`, `tone-night`, `tone-dusk`, `tone-far` set background, text, button and focus colours for everything inside. `toneOf[offer.type]` gives the colour of a readiness marker.
- **Type, space and shape:** see `tokens.css`. `wrap` adds side margins, `section` vertical space.
- **Breakpoints:** 48em, 60em, 64em (full navigation).
- A page top with a photograph splits at 60rem. The pump model splits at 52rem, passport rows at 25rem and facts at 22rem.
- The header lists routes with an enquiry form in `withForm`. Update it when adding a form to a new route. The built page tests check both links against the rendered form.

### Components from Prompt 1

`Base`, `Header`, `Footer`, `Button`, `OfferRow`, `ReadinessMarker`, `PassportRecord` (one per page), `QrCode`, `FormField`, `LanguageSwitch`. The homepage parts are in `components/home/`: `Tag`, `Deadlines`, `Services`, `ResearchQuestions`. Changes since then: `Base` adds canonical address, social image and structured data; `Button` has a `quiet` class; `FormField` takes `value` and `autofocus`.

### New components

| Component | Props | Used for |
| --- | --- | --- |
| `PageHeader` | `title`, `locale`, `lead?`, `kind?`, `parent?`, `photo?`, `size?`, slot `on-photo` | The h1 block of every page, with a photograph if there is one |
| `Photo` | `name`, `sizes`, `first?` | A photograph from `photos.ts`, in several sizes. Not on `/enquiry`, which runs on the server |
| `DemoSection` | `demo`, `heading`, `text`, `tone?`, `locale` | The sample passport or the pump model beside its explanation. One of each per page |
| `PumpModel` | `locale` | The twin example. `pump-chart.ts` draws, `pump-model.ts` reacts |
| `ProjectSteps` | `steps`, `locale` | The four steps of a service |
| `RuleList` | `rules[]`, `locale` | Dated rules with sources, on offer pages and `/regulations` |
| `FactsPanel` | `facts[] {label, value}`, `heading`, `showGaps?` | Offer facts, site passport, company, contact. Leaves out missing facts, except with `showGaps` |
| `RuledList` | `items[]` | Does, does not, what did not work |
| `RuleDates` | `offer`, `locale` | Regulation dates for one offer, with source and checked date |
| `EuFunding` | `funding`, `locale` | EU emblem, funding statement and disclaimer |
| `EnquiryForm` | `locale`, `labelledby`, `question?`, `send?`, `about?`, `outcome?` | The form and its error states |
| `EnquirySection` | `heading`, `intro`, `tone?`, plus the form props | The form at the end of a page. Replaces `home/Contact` |
| `OfferList` | `type`, `locale` | `/products` and `/services` |
| `ContactPage` | `locale`, `outcome?`, `about?`, `question?`, `send?` | `/contact`, and `/enquiry` after an error |
| `TextSections` | `sections[] {heading, text[]}` | Legal, privacy and accessibility pages |

## Content schemas

A missing fact is written in quotes and square brackets, for example `"[Date]"`. Unknown fields fail the build.

- **offer, all types:** `slug`, `name`, `shortName?`, `type`, `readiness` (filled in from type), `capabilities[]`, `summary` (140 characters at most), `doesNot[]`, `photo?` (a name from `photos.ts`), `evidence?`, `order`, `reviewedOn`, `reviewedBy`.
- **product adds:** `does[]`, `interfaces?`, `demo?` (`passport` or `twin`), `priceFrom?`, `hosting?`, `version?`.
- **service adds:** `length?`, `team?`, `steps {frame, prove, build, handOver}` each with `text` and `deliverable`, `priceFrom?`, `hosting?`.
- **project:** `slug`, `offer`, `question`, `method`, `dates {start, end}`, `partners[]`, `noOutsideFunding?: true`, `funder?`, `grantNumber?`, `fundingNote?`, `euFunding? {statement, disclaimer}`, `didNotWork[]`, `outputs[] {title, date?, access?, url?}`, `order`.
- **rule:** `rule`, `date`, `planned`, `sourceUrl`, `sourceName`, `checkedOn`, `published`, `offers[]`.
- **proof:** `offer`, `customer`, `result`, `method`, `date`, `permissionToPublish`.
- **insight:** Markdown with `title`, `author`, `publishedOn`, `updatedOn`.

Capabilities: `dpp`, `digital-twin`, `blockchain`, `ai`, `security`, `privacy`.

The build stops when:

- research carries a price or version, or is called available, proven or customer-ready;
- "certified" or "compliant with" appears without an `evidence` link;
- a service is called a platform or solution;
- a project names an unknown research offer;
- a grant has no funder, an EU-funded project lacks its grant number or disclaimer, or `noOutsideFunding: true` appears with funding details;
- a link in content is not a full https address;
- an article contains a script, an outside picture or an unsupported link;
- a rule has a source outside europa.eu, or has no exact date and is not marked planned.

The claim check covers displayed offer fields, including steps and lists. It skips `doesNot` because it is a denial. Projects, proofs, insights and rules cannot carry evidence. They cannot make these claims. Quoted legal wording in a rule is exempt. `getProofs` returns only results with permission to publish.

Use `noOutsideFunding: true` only after confirmation. Omit it when funding is unknown. The project page then says nothing about funding, and `npm run slots` lists the gap.

Use real calendar dates. Quote years and mark years and quarters as planned. The homepage shows the next three fixed dates, counted from the day of the build, so rebuild after a date has passed. Set `published: false` to withdraw a rule. The answers about the battery passport on `/regulations` are in `en.pages.ts`, with their source and the day they were checked.

An ordinary live build reports missing review dates and names on all offers, including research. Available products also need a version and price. Drafts and fixtures can keep their slots.

## Photographs

To add one, save a JPEG up to 2200 pixels wide in `src/assets/photos/` and describe it in `src/data/photos.ts` with author, source and licence. The build makes the smaller sizes. `/legal` lists the credit. Three pictures come from sites that offered only about 1000 pixels: `pipework`, `circuit` and `rolling-mill`. Replace them with the company's own photographs when it has some.

## Facts that could not be verified

All eight regulation dates were confirmed on 24 December 2026 on pages of the European Commission or its AI Act Service Desk. No row is unpublished. Still open:

- **The legal texts** on EUR-Lex could not be read, including Article 77 of the Battery Regulation and Article 50(2) of the AI Act. The dates rest on the Commission's own summaries.
- **Two dates are plans:** textiles, aluminium and tyres (Q3 to Q4 2027) and furniture (2028). The Commission calls its timeline indicative. The site marks them "Planned".
- **The EU disclaimer.** No standard wording was found on the page checked, so each project must supply it from its grant agreement.
- **The EU emblem guidelines** were not read. The emblem is drawn from its known proportions.
- **Every company fact** in brackets, and the claims under blockers 2 and 3 in LAUNCH.md.

## Checks

The browser tests also cover enlarged text, phone navigation, passport views, form input, article layout and high contrast.

Results, evidence and the commands for checks that were not run are in `audit/REPORT.md`. Not run: screen reader, keyboard and zoom by a person, Safari itself, real phones, high contrast on Windows, field speed, a real server and domain, and CI on GitHub.

## Good to know

- **Security policy:** nothing inline is allowed, not even a `style` attribute. Code samples in articles have no colours for this reason.
- **Patched packages:** `overrides` in `package.json` lifts three packages inside Astro's picture tool to safe versions. Remove them when Astro includes the fixes.
- **Message limit:** five per ten minutes for each network, counted in memory. It resets when the server restarts.
- **Reviewed on:** entering a date and a name on an offer means that person has checked every claim on its page.
- **Site passport:** After each homepage change, run `npm run build:passport && npm run measure && npm run test:pages`. The configured build uses real content, `https://example.com`, the QR code and an enabled form. Indexing stays off while facts are missing. The test compares total and script bytes. `lastAudit` and `accessibilityTestedOn` in `src/data/site-passport.json` are entered by hand.
- **Sessions:** the Node adapter reports that it enables session storage. The site does not use it and sets no cookies.
