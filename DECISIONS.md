# Decisions

Made on 24 December 2026. The redesign below is the latest and wins wherever an older row disagrees. Rows about colour bands, header colours, Geologica, visible slots and the old homepage sections describe the first version.

## Redesign

The first design read as generated: flat colour bands, no pictures, a bare wordmark and brackets on every page. Sixteen comparable companies were studied: Circularise, Circulor, Minespider, Spherity, Narravero, Protokol, Kezzler, iPoint, Cognite, Akselos, Zama, Trail of Bits, Arianee, TrusTrace, aedifion and Carbonfact. They share real industrial photographs, the product on screen near the top, menus with depth, and EU deadlines as a main reason to buy. They also show customer logos and figures. This site has none to show, so it shows two working examples and sourced dates.

| Decision | Reason | Alternative rejected |
| --- | --- | --- |
| Photographs of real places on the route between Europe and Asia: Logport in Duisburg, the tracks at Małaszewicze, containers in Antwerp | They fit the name and the work. The licences allow this use, and `/legal` credits each one | Stock photographs of handshakes, which the brief rules out; generated pictures |
| Navy, white and one yellow band for the deadlines | The comparable sites use dark teal, purple or blue. Yellow now means "act on this" | A header colour for each offer type, as in the brief. Only the readiness markers still use it |
| Sofia Sans and Sofia Sans Semi Condensed | Drawn for signs, and covers Latin, Cyrillic and Greek, for later languages | Geologica |
| A pump model that visitors can change | The brief planned a small twin demo for month three. A twin is hard to explain in words. The figures come from standard pump laws and are labelled illustrative | A picture of a dashboard that does not exist |
| A page for EU dates, from `rules.yaml` | It answers the first question of a buyer and links to official sources | Dates on offer pages only |
| Pages leave missing facts out. Only the legal notice and the privacy page show them | Brackets made every page look unfinished. In a legal text a silent gap would mislead | Brackets everywhere, as in the brief |
| `npm run slots` reads the source, not only the pages | A hidden gap must still stop the launch | Counting visible slots |
| Draft wording for the services, the twin product and the research projects | Empty steps cannot be judged. No numbers, clients or results were added. Live builds still stop until a named person has reviewed each offer | Leaving them empty |
| Menus use `details`, with a small script for Escape and clicks elsewhere | They work without JavaScript | A script-only menu |
| Menus leave planned products out | A menu has no room to say "planned" | Listing them without a label |
| Trust centre moved from the header to the footer | The dates page earns the place, and most visitors who need the trust centre look in the footer | Six entries in the header |
| The logo is provisional: an E whose middle bar is a horizon | A site without a mark looks unfinished. The company should replace or approve it | A plain wordmark, as in the brief |

The next three sections cover the foundation and homepage (Prompt 1), the next three the remaining pages (Prompt 2), and the rest cover the review before launch and its follow-up.

## Where two lenses conflicted

| Decision | Reasons on each side | Alternative rejected |
| --- | --- | --- |
| The "Protect" bar is dusk, not night as in the mockup | Designer: follow the mockup. Information architect: night means "product you can buy", and security and privacy are services. The colour rule won, because it only works without exceptions. | Night bar |
| Field names in the diagram ("Digital twin", "Blockchain") are slate, not madder | Designer: follow the mockup. System rule: madder marks restricted fields and errors only. | Madder labels |
| The QR code appears only when the site address is set | Designer: the mockup shows one. Sceptical buyer: a code that opens nothing is the worst first impression for a passport company. A bracket slot holds its place. | A decorative or placeholder code |
| The send button is disabled, with a visible note, until an enquiry address exists | Designer: show the finished button. Security and privacy: a visitor must never believe a message was sent when it was not. | An active button that discards messages |
| On phones the bands list every offer by name | Mockup: short forms such as "3 open questions". Information architect: names are the menu, and one set of links serves all sizes. Part of the product band falls below the first screen at 390 x 844. | A second, phone-only wording |

## Content and wording

| Decision | Reason | Alternative rejected |
| --- | --- | --- |
| "Product records that EU rules **are starting to require**", not "now ask for" | The battery passport duty starts on 18 February 2027, so "now" was not yet true. | Mockup wording |
| "See research projects", not "See research and open calls" | Nothing supplied shows that open calls exist. | Mockup wording |
| No "Status" link in the footer | No status page is planned in any prompt. | A link to nothing |
| The sample links to the passport product after the note about access | Readers can explore the product or request a demo from there. | A second button that opens the same sample |
| State of health and test reports follow Product in every view | The two changing fields stay together on phones. Repairers and authorities see health. Only authorities see reports. | Putting both fields last |
| Output names in the research table are plain text until they have an address | An underlined word that is not a link misleads. | Dead links |
| Search engines are told not to index the site while `draft` is true in `src/site.ts` | The offers are samples, and brackets are visible. | Relying on nobody finding it |

## Technology

| Decision | Reason | Alternative rejected |
| --- | --- | --- |
| Astro 7.5.3, static output | Current stable version, checked in the npm registry on 24 December 2026. | Next.js, which the brief allows only when Astro is not possible |
| TypeScript 6.0.3 | `@astrojs/check` 0.9.12 supports versions 5 and 6. | TypeScript 7.1.2, the newest |
| Passport views use radio buttons and CSS | Arrow keys work natively and all three views work without JavaScript. | Script-driven tabs, which show only the public view without JavaScript |
| The phone menu uses a native dialog. With scripts off the links appear in the header. | The browser holds focus and handles Escape. Closing the dialog on an in-page link needs a script. | A custom overlay |
| The hero and record rows use container queries | Larger text needs more room even on a wide screen. | Viewport checks alone |
| No inline scripts or styles | A strict Content-Security-Policy can then be added in Prompt 3 without exceptions. | Astro's default inlining |
| `readiness` is filled in from `type` | An editor changes one field to move an offer. A contradiction, such as an "available" research topic, fails the build. | Two fields kept in step by hand |
| Offer schema has four extra fields: `shortName`, `order`, `evidence`, and `offer` on projects and proofs | The bands use shorter names than the portfolio; order sets the leading offers; evidence unlocks "certified" and "compliant with"; `offer` ties results to what they support. | Hard-coding these in components |
| Geologica comes from the `@fontsource-variable/geologica` package and is served from our own domain | Same font files under the SIL Open Font License, with versions tracked by npm. | Font files copied in by hand |
| Tests drive the installed Google Chrome | No separate browser download. | Playwright's own Chromium |

## Remaining pages: where two lenses conflicted

| Decision | Reasons on each side | Alternative rejected |
| --- | --- | --- |
| Inner pages have a breadcrumb | Designer: the mockups show none. Information architect: visitors from a search engine need to see where they are, and the brief asks for breadcrumb data that matches visible content. | Breadcrumb data without a visible breadcrumb |
| The offer name is added to the message | Sales: an engineer must know which offer an enquiry is about. Privacy: the brief allows only email, message and time to be stored. The name goes into the message, and the privacy page says so. | A fourth stored field |
| The header leads to the form on the current page when present. Otherwise it leads to Contact. | The local form keeps the offer name. The footer always links to Contact for other ways to reach us. | Sending everyone to the homepage |
| Structured data leaves out anything that contains a slot | Search: more data is better. Sceptical buyer: "[Legal name]" must never reach a search result. | Publishing placeholders |
| Three services show slots instead of steps | Designer: the pages look unfinished. Content: only AI engineering has steps in the mockups, and invented steps would be false promises. | Copying the AI engineering steps |

## Remaining pages: content

| Decision | Reason | Alternative rejected |
| --- | --- | --- |
| Regulation dates appear on the offers they affect | The reader meets a date next to the offer that helps with it. | A separate regulation tracker page, which the brief does not ask for |
| A rule needs a europa.eu source, and a date that is not exact must be marked planned | A wrong legal date costs trust, so the build checks what it can. | Relying on review |
| The EU disclaimer is copied from each grant agreement | The standard wording could not be confirmed, and it can differ between programmes. | A built-in text |
| Research topics are sections of `/research`; projects have their own pages | A topic has two sentences of content. The mockups show pages for questions. | Almost empty topic pages |
| One social image per header colour, without page titles | Four images cover every page and never go out of date. | One image per page |

## Remaining pages: technology

| Decision | Reason | Alternative rejected |
| --- | --- | --- |
| One small Node server, for `/enquiry` only | Checking the form on the server needs a server. All other pages stay static files. | An outside form service, which would be a third party |
| Enquiries use private files named `YYYY-MM-DD.expires-YYYY-MM-DD.jsonl` | The UTC receipt day and expiry stay together across policy changes and rollbacks. Cleanup runs with the form off too. Two days is the minimum so hourly cleanup never reaches today's file. | A database, or email, which spreads personal data into mailboxes |
| Errors appear on `/enquiry`, success on `/contact/sent` | Works without JavaScript, and reloading the success page does not send twice. | Sending by script |
| Portfolio filters are 28 static pages, such as `/portfolio/available/dpp` | Plain links, no JavaScript and no server. All of them name `/portfolio` as the main address for search engines. | Query strings, which a static page cannot answer |
| The project form sits on haze, not white | Two white sections in a row left a large gap without a visible edge. | White, like the forms on other pages |
| Tests build a draft, a configured copy and a site with test content | The passport needs the real homepage with its QR code and form. Test entries cover empty and EU-funded pages. | Sample entries in the real content |

## Review before launch

| Decision | Reason | Alternative rejected |
| --- | --- | --- |
| "Available now" stays, as a reported conflict | The brief says not to delete content to pass a check. Live builds check price and version for every available product. Every offer needs a review date and reviewer. | Marking both products planned without asking, which empties the homepage's product band |
| Unproven claims were softened, not removed | Same rule. The old and new wording are in `audit/REPORT.md`. | Deleting them |
| Security headers are set by the site's own server | They are tested with the site and stay the same on any host. | Headers in the proxy only |
| HSTS covers this domain only, for one year | Subdomains are unknown, and a mistake is hard to undo. | `includeSubDomains` and `preload` from the start |
| `security.txt` is written only when the address is known | An invalid file is worse than none. | A file with a bracket in it |
| A filled hidden field shows how to retry with autofill off | The form keeps the visible fields. The notice suggests email only when the contact address is available. | Asking visitors to fix an invisible field |
| The email field uses a text input and the email keyboard | Browser email checks can reject international addresses. The browser still requires a value and the server checks the address. | Native email validation |
| Docker with Caddy | Caddy handles certificates and passes on real visitor addresses. The set-up runs on any server, needs no outside company, and could be tested here. | A hosting platform, which adds a sub-processor and was not chosen by anyone |
| Three packages inside Astro are lifted to patched versions | Clears all six audit findings. The picture tool still works. | npm's suggestion, a downgrade to Astro 5 |
| CI runs on GitHub | The repository is there. | Another CI service |
| Search engines skip `/insights` while it is empty | An empty page helps nobody. The page itself stays. | Deleting it |

## Review follow-up

| Decision | Reason | Alternative rejected |
| --- | --- | --- |
| Check claims in entries and rendered articles | An offer can supply evidence. Denials and official quotations have a different meaning. | Rejecting every mention on the built pages |
| Show the battery task only for a confirmed, published day | A plan can move. A year alone gives no month. | Turning a year into January |
| Require `noOutsideFunding: true` for a denial | Missing details leave a visible funding slot. | Inferring funding from silence |
| Rehearse on separate volumes and restore to empty staging | A delivery test or recovery must preserve genuine messages. Encrypt each backup as it is written. | Clearing or overwriting the live store |
| Test Caddy with two clients in an isolated Compose project | A direct request to localhost misses the trusted HTTPS path. | Relying on one browser's counter |
| `yaml` and `entities` are listed as direct packages | The build uses them. Both were already installed through Astro, and could have vanished with an update. | Relying on another package to bring them in |
