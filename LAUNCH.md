**No-go.** Checked on 24 December 2026. 111 gaps are still marked (some facts are counted more than once), and nothing has been deployed.

# Launch

The code passes its checks. What is missing is content, decisions and a server. Results are in `audit/REPORT.md`.

## Blockers

| # | Blocker | Owner |
| --- | --- | --- |
| 1 | Missing facts, listed at the end of this file. Most pages leave them out, but the release check stops while any is in the source | See the list |
| 2 | Confirm that both products can be bought today. The site says "Available now". If not, set `readiness: planned` in the product file. Menus then leave the product out, and its page says "Not on sale yet" | Company owner |
| 3 | Confirm the draft wording in `src/content`: what each product and service does and does not do, the four steps of each service, and the three research projects. The company has not approved any of it. Then enter the reviewer and date on each offer | Product and service owner, research lead |
| 4 | Name the engineer who reads enquiries and replies in the stated time. Nobody is notified of a new message: someone must look every working day, or a notification must be built | Company owner |
| 5 | Decide how many days enquiries are kept (`ENQUIRY_RETENTION_DAYS`, at least two whole days) | Company owner, lawyer |
| 6 | Review the legal, privacy and accessibility pages | Lawyer |
| 7 | Choose the domain and a server in the wanted region | Company owner, engineer |
| 8 | Protect the main branch on GitHub and require the CI jobs, see step 1 | Engineer |
| 9 | Test with a screen reader and by hand. Commands are in `audit/REPORT.md` | Engineer |
| 10 | Publish the security address, so that `security.txt` is written | Company owner |
| 11 | Approve or replace the provisional logo in `src/components/Logo.astro` and `public/favicon.svg`. Then run `npm run social` | Company owner |

## Runbook

These steps suit one Linux server with Docker. They were tested on a Mac with a local certificate, not on a real server or domain, so rehearse first. Another host works too, if it runs Node, keeps files between restarts, and passes on the real host, protocol and visitor address.

### 1. Repository

The code is in the private repository `elixirlabs-dev/Eurasian-web`. CI runs on every push. Protect the main branch and require `code`, `pages`, `proxy` and `other-browsers`.

Set two GitHub Actions repository variables. Use `SITE_URL` for the full HTTPS origin without a path. Use `ENQUIRY_RETENTION_DAYS` for the agreed whole number of days, at least two. Match the deployment settings. Start CI by hand before launch. The `missing-facts` job validates both variables, sets `SITE_LIVE=true`, builds, and checks the source and the pages for slots. The draft tests have separate settings.

Run `npm run build:passport && npm run measure && npm run test:pages` with Chrome. Review the new figures in `src/data/site-passport.json`. Run `npm run test:proxy` with Docker Compose to check both client addresses and the forwarded headers.

### 2. Domain and DNS

- Registrar: two-step login, automatic renewal, registry lock if offered.
- `A` and `AAAA` records for the domain and for `www`, pointing to the server. Set them to 300 seconds a day before launch.
- `CAA` record that names `letsencrypt.org`. Caddy may also use ZeroSSL: add `sectigo.com` if you want that fallback.
- Mail: SPF, DKIM and DMARC for the contact and security addresses. If the domain sends no mail, publish `v=spf1 -all` and a DMARC policy of `reject`.
- DNSSEC, if the registrar supports it.

### 3. Server

Install Docker. Open ports 80 and 443 only, plus SSH with keys. Switch on automatic security updates. Do not publish port 8080: visitors could then fake their address.

```sh
cp deploy/settings.example .env   # then fill it in
```

### 4. Rehearsal and delivery test

Use a private rehearsal host with its own DNS name and free ports 80 and 443. Restrict access to the testers on both networks. In its `.env`, set the test `SITE_HOST`, a separate `VERSION` and the agreed retention. Leave `SITE_LIVE` empty. Keep the shell open for the whole test.

Compose scopes both named volumes to the project. This creates a separate enquiry volume and certificate store. Keep the default project for production.

```sh
trial="delivery-$(date -u +%Y%m%d%H%M%S)-$$"
rehearse() { docker compose -p "${trial:?}" "$@"; }
rehearse build site
rehearse up -d --no-build --wait
```

1. Tell the engineer from blocker 4. Use your own address. Use "Talk to an engineer" on a product page and send a message. Expect "We have received your message". Check that the stored message names the product.
2. Read the test records with `rehearse exec site sh -c 'cat /enquiries/????-??-??.expires-????-??-??.jsonl'`.
3. Send five more from the same network. The sixth in ten minutes must be refused.
4. Send one from a phone on mobile data. It must be accepted. Otherwise stop and check the proxy.
5. Check the project name and the records. If there is a real message, preserve it and stop. Otherwise remove only this rehearsal with `rehearse down --volumes`. Never use this cleanup for the live project.

### 5. Launch

On the production host, set `SITE_HOST` to the real domain, `SITE_LIVE=true`, the agreed retention and a new `VERSION`. Every live Astro build checks all offer reviews and the version and price of each available product. Docker also stops on any missing fact.

```sh
docker compose build site
docker compose up -d --no-build --wait
```

### 6. Check the live site

```sh
D=example.com   # your domain
curl -sI http://$D/                # 308, leads to https
curl -sI https://www.$D/trust      # 301, leads to https://$D/trust
curl -sI https://$D/               # 200, with Strict-Transport-Security and Content-Security-Policy
curl -s  https://$D/.well-known/security.txt
curl -s  https://$D/robots.txt     # names the sitemap
curl -s  https://$D/sitemap.xml | head
curl -s  https://$D/ | grep -c noindex   # 0
```

Scan the QR code in the sample passport with a phone.

### 7. Collection and expiry

Read new records every working day. List the files with `docker compose exec site ls /enquiries`. Each name is `YYYY-MM-DD.expires-YYYY-MM-DD.jsonl`. The first date is receipt in UTC. The second is the expiry at midnight UTC. A change of policy can create two files for the same day. Keep the names intact.

Keep the volume mounted and `ENQUIRY_DIR` set even with the form off. The server checks at startup and hourly. It starts deleting an hour before expiry. Monitor deletion errors. If the server is down, arrange deletion by the same deadlines. Review unrecognised files separately. The server leaves them alone.

### 8. Backup and restore

Back up enquiries daily. The same retention limit covers every copy, including staging, snapshots and backups. Schedule deletion by each original expiry, even after a policy change or rollback. Never count from the backup date.

This example needs Bash, Docker Compose, tar and **age** installed. Another approved encryption tool can replace age. Keep the private key separately. Set `AGE_RECIPIENT` to the public recipient and `BACKUP_DIR` to an absolute, private directory outside the checkout. Use a protected volume. Run this from the project directory. Each file gets its own encrypted archive. Retry a failed backup after checking for writes or expiry.

```bash
set -euo pipefail
umask 077
: "${AGE_RECIPIENT:?}" "${BACKUP_DIR:?}"
batch=$(mktemp -d "$BACKUP_DIR/enquiries.XXXXXXXX")
files=$(docker compose exec -T site sh -c 'cd /enquiries && printf "%s\n" ????-??-??.expires-????-??-??.jsonl')
while IFS= read -r file; do
  [[ $file =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}\.expires-[0-9]{4}-[0-9]{2}-[0-9]{2}\.jsonl$ ]] || continue
  # Without /dev/null, docker swallows the rest of the list and only one file is saved.
  docker compose exec -T site tar -C /enquiries -cf - -- "$file" < /dev/null |
    age -r "$AGE_RECIPIENT" -o "$batch/enquiries-$file.tar.age"
done <<< "$files"
```

For recovery, set `ARCHIVE` to one trusted, unexpired archive and `AGE_IDENTITY` to the private key file. Set `RESTORE_DIR` to a protected directory outside the checkout. Restore into a new empty directory.

```bash
set -euo pipefail
umask 077
stage=$(mktemp -d "${RESTORE_DIR:?}/restore.XXXXXXXX")
age -d -i "${AGE_IDENTITY:?}" "${ARCHIVE:?}" | tar -C "$stage" -xkf -
ls -l "$stage"
```

Inspect the staged file and its expiry. Discard expired records. Pause submissions and compare the complete JSON lines with the current file. Match on receipt time, email and message. Append only missing records under the original name. Preserve newer records and keep the server user as owner with mode 600. Verify the result before resuming submissions. Remove the staged copy promptly. Never extract over the active volume.

### 9. Uptime check

From outside the server, every five minutes: `https://<domain>/` answers 200 and contains "Trusted data for physical products". Warn when the certificate has under 14 days left. The check runs from outside, so it adds nothing to visitors' pages.

### 10. Roll back

```sh
VERSION=<earlier version> docker compose up -d --no-build --wait
```

Use only releases that honour the expiry in each file name. Keep the same production project and volumes. Check the restored form and privacy wording. Write the earlier version into `.env`. Keep at least the last three images.

## Redirects

`http` leads to `https`, and `www` to the bare domain. Addresses with a slash at the end lead to the same address without it. No old site was named, so there are no old addresses to redirect. If there is one, list its addresses before launch and add them to `deploy/Caddyfile`.

## HSTS

Browsers will remember for one year that this domain uses HTTPS only. Add `includeSubDomains` and `preload` in `server/headers.ts` only when every subdomain uses HTTPS, because this is hard to undo.

## Dates to keep

| When | What |
| --- | --- |
| Before launch | Check every row of `src/data/rules.yaml` against its source and update `checkedOn` |
| 1 February 2027 | Regulation review, ahead of the battery passport date of 18 February 2027 |
| 24 March 2027, then every 90 days | Regulation review. The weekly CI run fails once a date is older than 90 days |
| At least every 10 months | Build and deploy again, or `security.txt` expires (330 days after each build) |
| Every Monday | Read the result of the weekly CI run: new vulnerabilities, dead links, old dates |
| Every Node or Caddy security release | Update the pinned images in `Dockerfile` and `compose.yaml` |

## Every missing fact

Raw output, with the source files: `audit/missing-facts.txt`. Repeat with `npm run build && npm run slots`. Only `/legal` and `/privacy` show gaps to visitors. Other pages leave the fact out until it is filled in.

| Who | Where | What is missing |
| --- | --- | --- |
| Company owner | `src/site.ts` | Legal name and country, registration number, postal address, legal representative, contact address, security address, year founded, team size, locations, response time |
| Company owner | `src/i18n/en.pages.ts` | Open roles, or a sentence saying there are none |
| Engineer | `src/site.ts`, settings | Hosting region and provider, retention period |
| Engineer | `src/i18n/en.pages.ts` | Access control, updates, backups and recovery, incident response, how customer data is separated and deleted, sub-processors, terms for testing our systems, what the hosting provider logs |
| Product owner | `offers/product-passports.yaml` | Product name, product groups covered, interfaces, hosting, version, starting price, review date and reviewer |
| Product owner | `offers/digital-twins.yaml` | Product name, interfaces, hosting, version, starting price, review date and reviewer |
| Service owner | the four service files | Length, team, review date and reviewer. A starting price if one should show |
| Research lead | the three research files | Review date and reviewer |
| Research lead | the three project files | Start and end, partners and our role, funder and grant number, outputs, what did not work |
| Lawyer | `src/i18n/en.pages.ts` | Review of the legal pages, tax number, person responsible for content, liability wording, legal basis, recipients, rights, data protection authority, accessibility authority |
