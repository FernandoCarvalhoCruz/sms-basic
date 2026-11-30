# SMS Basic · Automatic SMS

Independent HTML/CSS/JavaScript customer reactivation dashboard, adapted from the local SMS AUTOMATIC model and its business tests. The original project was not changed. The visual reference is saved in reference/sms-basic-reference.png.

## Run locally

Requires Node.js 20+; no application dependencies or installation needed.

```sh
npm start
```

Open http://127.0.0.1:4174. To use another port in PowerShell: `$env:PORT=4175; npm start`.

```sh
npm test
npm run build
```

Build output is dist/. Source files are in web/. Local server scripts/serve.mjs binds only to loopback and rejects every /api/ request.

## Demo and production

Every campaign is simulated. There is no sending API, ClickSend code, credential, booking integration, customer database or SMS billing in this project. Public hosting does not enable real SMS. All sample phones are non-dialable demo identifiers. No client account, deployment identity, secret or real customer record was copied from SMS AUTOMATIC. The new wrangler.jsonc targets a separate Worker, automatic-sms, at automaticsms.cruzcodestudio.com.

Data stays in the visitor's browser at localStorage key `sms-basic:demo:v1`. It never shares the original namespace. Browser storage belongs to each origin: local and hosted demos have separate data. Storage unavailable: changes remain in memory with a visible notice. Refresh data reloads local data only. Reset fictional data removes this demo's history and restores samples. No telemetry, external fonts or third-party images are loaded.

Future production integration requires a separate authenticated server, consent model, persistent phone deduplication and booking provider integration. Do not connect the fictional dataset to a real sending service.

## Inherited campaign rules

- Days since the last booking use whole elapsed 24-hour intervals, matching the original. The final provider integration must explicitly define timezone/calendar semantics.
- Mutually exclusive groups: 14–29 days, 30+ days, seven-day follow-up and critical after manual follow-up review. Opted-out and future-booked customers are excluded. Recent customers stay outside campaigns.
- Individual selection and select-all affect only eligible visible customers. Deselecting affects the current campaign. Switching groups/search clears temporary selection. Permanent opt-out persists and blocks every record sharing the phone; settings can explicitly re-enable SMS in this demo.
- Review and confirmation both revalidate current eligibility. Each normalized phone receives one simulated message. All records sharing that phone enter seven-day follow-up and cannot be contacted again during that interval.
- Review follow-ups processes mature records: a new booking since contact or a future booking clears follow-up; otherwise records become critical. Critical customers show days without booking and can be selected again.
- History stores the personalized messages actually simulated. Templates and defaults are editable. `{name}` and `{pet}` are supported; inherited `{nome}` is also supported. Token replacement uses one pass, so inserted text is never treated as another token. Customer/message/history content is rendered using textContent, never user data in innerHTML. Only fixed local SVG paths use innerHTML.
- The message counter is calculated after personalization. GSM-7 extension characters count as two units; Unicode uses UTF-16 units. Single SMS limits are 160/70; concatenated segments use 153/67. The selected recipients count deduplicates phones and the total SMS segment count sums personalized messages.
- Card numbers reflect current demo groups. Sparklines depict current last-booking age distribution in eight 10-day bins, not historical growth. No fabricated growth percentages are shown.

## Navigation

Overview and Campaigns use the working campaign composer. Customers supports search, eligibility/status filters, fictional future booking creation/clearing and permanent SMS opt-out. History searches campaign recipients/messages. Settings saves the default message, lists opt-outs and resets demo data. Review follow-ups moves mature records; Refresh data never requests a real booking service.

## Validation

Original dashboard business tests retained in scripts/check-dashboard.mjs. Added scripts/check-business.mjs covers shared-phone cooldown/opt-out/future booking, deduplication, returning customers, safe token substitution and GSM-7/Unicode segment boundaries. The original real-SMS backend test is intentionally excluded because that infrastructure was not copied.

Browser QA completed in desktop and 390×844 mobile viewport: dashboard render, selection, personalized review, simulated send, follow-up count, history and customer search. Mobile heading layout corrected after visual inspection. No console errors observed during tested flow. The table scrolls horizontally on small screens; composer and navigation stack responsively.

## Deploy

```sh
npm test
npm run build
npx wrangler deploy
```

Uses the owner's existing Cloudflare CLI authentication; no credentials are stored in this repository. Do not copy .wrangler, .env, .dev.vars, .git or local runtime data into a source archive. GitHub source and Cloudflare hosting are independent; push alone does not deploy unless a build integration is separately configured.

## Codex organization

Chat title: SMS Basic. The available native tools can move chats into existing projects but do not register an arbitrary folder as a new sidebar project. No internal Codex files or UI were edited to work around that limitation.
