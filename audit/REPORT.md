# Audit report

24 December 2026. Result: **the code is ready, the content is not.** 111 gaps are still marked (some facts are counted more than once), so the site is a no-go. See LAUNCH.md.

The site was reviewed by two separate AI reviewers who had not built it: one attacked it, one read it as a sceptical buyer. Their findings were then checked and fixed. This is not an outside audit, and the site does not claim one.

A second review the same day, by Codex, gave 28 more findings. They are listed under "Second review".

The site was then redesigned the same day (see "Redesign"). The figures below were measured on the redesigned site, except where a row says "first version". The redesign itself has had no second reviewer.

## Checks

| Check | Target | Measured | Status | Evidence |
| --- | --- | --- | --- | --- |
| Type check | 0 errors | 0 errors, 0 warnings | Pass | `types.txt` |
| Content rules and form code | All tests | 43 of 43 | Pass | `rules.txt` |
| Built files: links, headings, titles, structured data | All tests | 47 of 47 | Pass | `built-pages.txt` |
| Browser tests in Chrome | All tests | 150 of 150 | Pass | `pages-chrome.txt` |
| Browser tests in Firefox | All tests | 140 passed, 10 skipped (Chrome-only tests) | Pass | `pages-firefox.txt` |
| Browser tests in WebKit, the engine behind Safari | All tests | 140 passed, 10 skipped (Chrome-only tests) | Pass | `pages-webkit.txt` |
| Largest paint (LCP), lab, slow phone | 2.5 s or less | 0.63 to 1.05 s on six pages. Highest in any run today: 1.67 s | Pass | `pages-chrome.txt` |
| Layout shift (CLS), lab | 0.1 or less | 0.001 at most | Pass | `pages-chrome.txt` |
| Answer to a tap, lab, slow phone | 200 ms or less | 56 ms, slowest of four actions | Pass | `pages-chrome.txt` |
| LCP, INP and CLS in the field, 75th percentile | 2.5 s, 200 ms, 0.1 | Needs real visitors | **Not run** | |
| JavaScript per page | Under 100 KB compressed | 3.4 KB before compression, on the homepage | Pass | `pages-chrome.txt` |
| Homepage weight | Under 500 KB | 226 KB with photos, QR code and form | Pass | `pages-chrome.txt` |
| Accessibility scan (axe), every page type, 1440 and 390 | No violations | None | Pass | `pages-chrome.txt` |
| Keyboard, by script | Every stop visible and outlined | Pass in three browsers | Pass | `pages-*.txt` |
| 400% zoom, imitated, pictures checked by eye | Nothing hidden, no sideways scroll | 233 stops on four pages, none hidden | Pass | `zoom-and-motion.txt`, `pictures/zoom-400.png` |
| Reduced motion, imitated | No movement | None on four pages | Pass | `zoom-and-motion.txt` |
| High contrast, imitated, pictures checked by eye | Every state visible | The pump chart's numbers were almost invisible and its two lines looked alike in the key. Fixed and tested | Pass | `pictures/high-contrast-*.png` |
| Keyboard and zoom by a person | WCAG 2.2 AA | | **Not run** | |
| Screen reader | WCAG 2.2 AA | | **Not run** | |
| Security headers on pages, files, errors and the form | As in the brief | All present, no `unsafe-inline` | Pass | `pages-chrome.txt`. `server.txt` is from the first version |
| HTTPS only, HSTS | http leads to https | Pass with a local certificate, first version. Not yet on a real domain | Pass, local | `server.txt` |
| Dependency audit | No high or critical | 0 findings. It was 6 (2 high) | Pass | `dependencies.txt`, `dependencies-before.txt` |
| Package signatures | All verified | 329 of 329 | Pass | `dependencies.txt` |
| Secrets in the code (gitleaks) | None | None | Pass | `secrets.txt` |
| Lockfile committed | Yes | Yes, in the first commit | Pass | |
| `/.well-known/security.txt` | Present | Written once the security address is known. Pass on the test site, absent on the real one | **Fail** | `pages-chrome.txt` |
| Cookies and third-party requests | None | None on any page type | Pass | `pages-chrome.txt` |
| Truth of claims | Every claim traced | Ten weakest of the first version are reviewed below. The new texts are drafts and need the owner | **Fail** | This file |
| Missing facts | 0 | 111 marked gaps in the source and on pages, some counted twice. Only `/legal` and `/privacy` show them to visitors | **Fail** | `missing-facts.txt` |
| Links to other websites, age of regulation dates | All work, under 90 days | 12 of 15 links work. Three photo pages (Rawpixel, StockSnap) refuse automated visits. 8 of 8 dates checked today | Pass, three links to open by hand | `outside-links.txt` |
| CI file | Valid | Valid, first version. GitHub did not start the jobs because of the account's billing | Pass, local | `ci-lint.txt` |
| Containers: form, message limit, backup, roll back | All work | Pass, first version. The container was not rebuilt after the redesign. Roll back took 6 seconds, in the first review | Pass, local | `server.txt` |
| Message limit behind the real proxy | Two visitors have separate limits, and invented addresses change nothing | Pass | Pass, local | `proxy.txt` |
| Encrypted backup and restore, with the commands in LAUNCH.md | Every day saved and readable again | Three of three days, first version | Pass, local | `backup.txt` |

### How to run the checks that were not run

- **Screen reader:** `npm run build && HOST=localhost PORT=4321 npm start`, open http://localhost:4321 in Safari, press Command and F5 to start VoiceOver. Go through the homepage, a product page, `/portfolio` and `/contact` with Control, Option and the right arrow. Listen for headings, the passport views, filter states and form errors.
- **By hand:** on the same address, use Tab only, then zoom to 400% in a window 1280 pixels wide.
- **Field figures:** open https://pagespeed.web.dev with the live address, about a month after launch. Google publishes figures only for sites with enough visitors. This sends the address to Google and adds nothing to the site.
- **Real server:** the commands in LAUNCH.md, step 6.

## Security findings

All were found on a frozen copy from before this review.

| # | Severity | Finding | What was done |
| --- | --- | --- | --- |
| 1 | High | One damaged line made every message report failure, and stopped deletion | One file per day. Files are deleted whole and never read back |
| 2 | High | The separate purge command could lose accepted messages | Command removed. The server deletes old files itself, every hour and at start |
| 3 | High | With a wrong proxy setup, all visitors share one limit of five messages | The proxy setup is now part of the project and was tested. LAUNCH.md has a check for it |
| 4 | Medium | Content files could put scripts or outside pictures on the site | Links must be https. The build stops on code in articles |
| 5 | Medium | Network addresses stayed in memory longer than the privacy page said | Removed by a timer |
| 6 | Medium | Messages with an unreadable date were deleted silently | Solved by finding 1 |
| 7 | Medium | The server could keep messages longer than the pages promised | The server takes the period from the build |
| 8 | Low | The message limit was easy to pass with IPv6 | Counts the whole home network. There is no limit across all senders: accepted for now |
| 9 | Low | An unused image service was open to everyone | Switched off |
| 10 | Low | Line breaks counted twice towards the message length | Fixed |
| 11 | Low | The email field accepted invisible and misleading characters | Refused |

Also found and fixed: the security policy would have blocked coloured code samples in articles, so they are switched off.

## Second review

By Codex, on code, security, design, wording and accessibility. It reported 29 findings, one of them twice. All 28 were handled, and most have a test.

| Finding | What was done |
| --- | --- |
| Changing the retention period or switching the form off could keep old messages too long | Each file name carries its own expiry date. Deletion runs with the form off too |
| A period of one day could delete a message seconds after it arrived | Two days is the minimum. Today's file is never deleted |
| The launch steps could delete or overwrite real messages, and wrote unencrypted backups | Rehearsal on separate storage, restore into an empty folder, encryption while saving |
| Claims were checked in three fields only | Checked in all displayed text, lists, steps and articles |
| Live builds did not check version, price and reviewer | The build lists every gap and stops |
| Impossible dates were accepted, and the weekly date check could skip a rule | Real calendar dates only. Each rule is read on its own |
| Withdrawing the battery rule broke the build | The homepage leaves that task out |
| "No outside funding" was shown when funding was unknown | It must be confirmed. Otherwise a marked gap shows |
| The manual CI check could never pass, and the limit test proved too little | Settings come from the repository. A test uses the real proxy |
| The site passport measured a page without QR code and form | It measures the complete page: 71 KB, not 64 KB |
| The sample passport said "only visible to repairers", but authorities saw it too | Wording corrected |
| Large text squeezed the headline and the facts into a narrow strip | They stack when space runs out |
| The header button lost the offer, and Contact was hard to find | It leads to the form on the page, or to Contact. Contact is in the footer |
| On a phone, switching the sample view changed nothing visible | The two changing fields come first |
| No way from the sample to the product. Links looked like plain text | A link was added. Links are underlined |
| International email addresses could be refused by the browser. The hidden field error gave no help | Plain text field with an email keyboard. Clear instructions |
| The outline on a selected control could vanish in dark high contrast | System colour, tested in light and dark |
| "All" cleared one filter only. A language menu showed one language | "All stages" and "Show everything". The menu is hidden |
| The introduction did not mention EU requirements | Rewritten |
| Long code or wide pictures could break an article | They wrap or shrink |
| Adding a language was described as simple | The real steps are in HANDOVER.md. No translated pages exist |

Found while checking those fixes: the new backup commands saved only the first day (fixed, with a test that runs them), and two packages were used without being listed in `package.json` (listed). The review also suggested a route to an identity service. The company lists none, so nothing was added.

## Redesign

The owner found the first version generic. Sixteen comparable companies were studied and the site was rebuilt around real industrial photographs, a working sample passport, a working pump model and a page of EU dates. DECISIONS.md lists the choices and where they depart from the brief.

- **Looked at by eye:** the homepage at 390, 768, 1440 and 1920 pixels, menus, the pump model, twelve inner pages at 1440, 400% zoom, high contrast.
- **New draft texts:** the four services, the twin product and the three research projects. No real build can go live until a named person has reviewed them.
- **Photos:** nine, each with author, source and licence on `/legal`. Three carry CC BY-SA 4.0, the others CC0. None shows the company's own work, and no page says it does.
- **Not repeated since the redesign:** container build, backup and restore, HTTPS on the local server.

## Threat model (STRIDE)

Ranked by likelihood and impact, after the fixes.

| Area | Type | Threat | Likelihood | Impact | Answer |
| --- | --- | --- | --- | --- | --- |
| Domain and DNS | Spoofing | Forged mail or a lookalike domain | Medium | High | SPF, DKIM, DMARC: LAUNCH.md step 2 |
| Hosting | Information disclosure | Messages leak through backups or shared accounts | Medium | High | Private files, backups expire: step 8. Access is the owner's task |
| Content editing | Tampering | An unproven claim is published | Medium | Medium | Review name and date on each offer; live builds stop on missing facts |
| Forms | Denial of service | Many networks flood the form | Medium | Medium | Limit per network, 64 KB per message. No overall limit |
| Forms | Spoofing | Someone gives another person's address | High | Low | Accepted. Nothing is sent automatically |
| Domain and DNS | Tampering | Registrar account taken over, or domain lapses | Low | High | Two-step login, auto-renewal, registry lock if offered: step 2 |
| Build pipeline | Tampering | A harmful package changes the site | Low | High | Lockfile, signatures, audit, pinned CI actions, only four production packages chosen directly |
| Content editing | Elevation of privilege | Script through a link or an article | Low | High | Build checks and the security policy |
| Hosting | Spoofing | Direct access to the server behind the proxy | Low | Medium | No published port. Tested |
| Forms | Repudiation | A visitor is told "received" when nothing was stored | Low | Medium | The page appears only after the message is written |

## The ten weakest claims

Reviewed on the first version. The redesign removed two of these wordings: "Products, ready now" (claim 1) and "Research you can check" (claim 8). "Available now" is still shown on both products.

| # | Claim | Verdict | Result |
| --- | --- | --- | --- |
| 1 | "Available now", "Products, ready now" | **Owner must prove** | **Conflict:** no name, version, price or seller supports it. Kept, because removing it would empty the product band. The products page no longer says "buy today" |
| 2 | "Registers the passport identifier" | Softened | "Gives each passport its own identifier". The first wording suggested a link to the EU registry |
| 3 | "Checks each field against its product rules" | Softened | "Checks that required fields are filled in and in the right format" |
| 4 | "Meet the February 2027 battery passport deadline" | Softened | "Prepare for …" |
| 5 | "Links each answer to its source record" (research) | Softened | "Explores how to link …" |
| 6 | "Security … runs under every step" | Softened | "can support every step" |
| 7 | "How the pieces work together" | Softened | Added: "This shows how the fields connect. It is not one product." |
| 8 | "Research you can check" | **Owner must prove** | False until funders, partners and outputs are filled in. The missing facts block launch |
| 9 | "Talk to the person who would do the work", "An engineer replies within …" | **Owner must prove** | Needs a named engineer who reads the messages |
| 10 | The four AI engineering steps and what the client gets | **Owner must prove** | From the mockup. They read like a contract |

**Also for the owner:** the passport product's other features. The page now asks which product groups it covers.

False statements about the website itself, all corrected: how long messages and network addresses are kept, where personal data is asked for, "your message was sent" after a hidden field was filled in, and two lines about accessibility tests.

## Ten-second test

Done on the first version, not repeated on the redesign.

Can a visitor tell what the page is, whether it can be bought now, and what to do next?

| Page | What | Buy now | Next step | Still open |
| --- | --- | --- | --- | --- |
| `/` | Yes | No | Yes | Claim 1 |
| `/products` | Yes | No | Yes | Claim 1, names |
| Both product pages | No | No | Yes | Name, price. Button now says "Ask for a demo", which is what it does |
| `/services` | Yes | Yes | Yes | |
| Service pages | Yes | No | Yes | Price, and whether new projects are taken now |
| `/research` | Yes | Yes | Yes | |
| Project pages | Yes | Yes | Yes | Fixed: "not for sale" and a button were added |
| `/portfolio` | Yes | Yes | Yes | |
| `/trust` | Yes | Not needed | Yes | Fixed: button added |
| `/company` | Yes | Not needed | Yes | Fixed: says what the company does, and links to the portfolio |
| `/contact` | Yes | Not needed | No | Form is off, no address |
| `/contact/sent`, form errors | Yes | Not needed | Yes | Fixed: the heading now says the message was not sent |
| `/insights` | Yes | Not needed | Yes | Empty, so it is out of the footer and search engines until the first article |
| `/legal`, `/privacy`, `/accessibility` | Yes | Not needed | No | Contact address |
| 404 | Yes | Not needed | Yes | |
