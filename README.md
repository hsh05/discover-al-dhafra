# Discover Al Dhafra — Vercel project

This package contains the latest `index.html` and adds the missing Vercel API route used by its Athar voice workflow.

## What is included

- `index.html` — your original uploaded website file, copied without editing.
- `api/athar.js` — Vercel serverless endpoint at `POST /api/athar`.
- `package.json` — OpenAI SDK and Vercel CLI dependencies.
- `vercel.json` — function runtime configuration and response headers.
- `.env.example` — environment-variable template.
- `.gitignore` — excludes secrets and deployment/build folders.

## How the existing page connects

The existing JavaScript sends:

```json
{
  "audio": "BASE64_AUDIO_WITHOUT_DATA_URL_PREFIX",
  "mime": "audio/webm;codecs=opus",
  "lang": "en"
}
```

to `POST /api/athar`.

The API returns the fields already read by the existing frontend:

```json
{
  "transcript": "What the producer said",
  "story_en": "Polished English shop story",
  "story_ar": "Polished Arabic shop story",
  "shop": "Shop name",
  "product": "Product name",
  "price": "50",
  "category": "dates",
  "phone": "",
  "products": [
    { "name": "Khalas dates", "price": "50", "category": "dates" },
    { "name": "Sidr honey", "price": "120", "category": "dates" }
  ]
}
```

`products` lists every product heard in the recording (up to 5). When it has more than one item, the page adds items 2–5 as extra product rows for the producer to check.

Supported category values match the existing website: `dates`, `food`, `crafts`, `agri`, `gifts`.

## Ask AI (site assistant)

An AI chat assistant on every page (the **Ask AI** button in the bottom corner, or **Ctrl K / ⌘K**). It helps visitors, companies, producers and talent with anything on the site: planning a visit, finding talent and products, booking, orders, payments, delivery and accounts. It works in English and Arabic, in light and dark mode, and as a full-screen panel on phones.

What it shows:

- Answers with **cards** for real talent, products and places from the site (Book Now, View Profile, Add to Cart, Explore).
- Next-step buttons that open the right page, and tap-to-ask follow-up suggestions.
- Starter tasks that change with the visitor's role and page, voice input (where the browser supports it), copy and helpful/not-helpful buttons, and a privacy note.
- The conversation stays for the browser tab session and is cleared when the tab closes.

How it answers:

- **On the deployed site with `OPENAI_API_KEY` set:** `POST /api/concierge` (`api/concierge.js`) sends the question, the recent conversation, the current page, the visitor's account type and a compact list of the site's talent, products and places to OpenAI. The model may only recommend items from that list. The server removes any card whose id isn't real and any link that isn't a page on this site before the answer reaches the browser.
- **Otherwise** (preview, no key, or the AI is down): a built-in guide answers from the same site data and policies, so the panel never goes dead. The header shows **Online · Al Dhafra assistant** or **Site guide** so it's clear which is answering.

`GET /api/concierge` only reports whether the key is set; it costs nothing. Optional: set `OPENAI_CONCIERGE_MODEL` to use a different model (default `gpt-4.1-mini`). The server allows about 20 messages a minute per visitor address (best effort, per server instance).

Keep the policy text in `SITE_FACTS` (in `api/concierge.js`) and the built-in answers (`POL` in the Ask AI script, `<script id="cz-js">` in `index.html`) in step with the site when policies change.

## Talent profiles: owner tools and availability

On their own profile (**My profile** in the Talent Portal), talent see a bar at the top with **Edit availability**, **Edit profile** and **Delete profile**. They can't book or favourite themselves.

**Edit profile** opens the same two-step form as the talent application, pre-filled: (1) identity and rates, (2) portfolio, service areas and working days. Saving updates the profile in place. A new talent application also creates the profile right away, marked *Pending verification*.

**Edit availability** lets them:
- pause or resume new bookings;
- choose working days and start times;
- block specific dates over the next four weeks;
- add a short note for clients.

Profiles, the 14-day calendar and the booking form all follow these settings. Clients can only pick open days and start times, and they see the next open date if they choose a closed one. Confirmed bookings aren't affected. Availability is saved in the browser (`te_avail`), like the rest of the prototype's talent data.

## Visitor sign-in by email code

Visitors and clients never need an account to shop: checkout works as a guest. To see their orders and bookings later, they enter their email, receive a 6-digit code, and type it in. There are no passwords.

Files:

- `api/auth/send-code.js` — `POST /api/auth/send-code` with `{ "email": "...", "lang": "en" | "ar" }`. Emails a code and returns a signed `token` (the code itself is never sent to the browser).
- `api/auth/verify-code.js` — `POST /api/auth/verify-code` with `{ "token": "...", "code": "123456" }`. Returns `{ email, session }` when the code is right.
- `lib/otp.js` — creates and checks codes and sessions. Nothing is stored in a database: the token is signed with `AUTH_SECRET`.
- `lib/mail.js` — sends the bilingual code email using Resend or any SMTP account.

Rules: a code lasts 10 minutes, can be used once, and stops working after 5 wrong tries. The same address can ask for a new code every 30 seconds. A sign-in lasts 30 days.

When the page is opened as a file or in a preview with no backend, it shows the code on screen instead of emailing it, so the flow can still be demonstrated.

### Email settings (Vercel → Project → Settings → Environment Variables)

| Name | Value |
| --- | --- |
| `AUTH_SECRET` | A long random string, at least 32 characters. Generate one with `openssl rand -base64 48`. |
| `MAIL_FROM` | The sender, e.g. `Discover Al Dhafra <you@gmail.com>` |

Then choose **one** way to send:

**Option A — Gmail (quickest with an existing address)**

1. Turn on 2-Step Verification for the Google account.
2. Create an App Password at https://myaccount.google.com/apppasswords.
3. Add `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_USER=` your Gmail address, `SMTP_PASS=` the 16-character App Password.
4. `MAIL_FROM` must use that same Gmail address.

Gmail allows roughly 500 emails a day, which is fine for testing and a small launch.

**Option B — Resend (better for a real launch)**

Create an account at https://resend.com, verify your own domain, and add `RESEND_API_KEY`. `MAIL_FROM` must use the verified domain. Until a domain is verified, Resend only delivers to your own account email. If `RESEND_API_KEY` is set, it is used instead of SMTP.

Redeploy after adding or changing variables.

### Limits to know before going live

- Wrong-try and resend limits are kept in each server instance's memory. They slow down abuse but are not a hard guarantee. For production, move them to a shared store such as Upstash Redis.
- Orders and bookings are still saved in the visitor's browser. Signing in confirms who they are; seeing the same orders on another phone or laptop needs an orders database that checks the `session` token (use `readSession()` in `lib/otp.js`).
- Talent and company email sign-in are unchanged (demo only). They can reuse the same two endpoints.

## AI cover photos in Athar

In Athar Voice-to-Shop, under **Shop cover photo**, producers can press **Create cover with AI**. They describe their stall or products (English or Arabic), pick a style (Market stall, Product close-up, Desert golden hour or Clean studio) and get a 3:2 photo they can use, retry or discard. A photo made this way shows an **AI-generated** label in the studio, and uploading a real photo replaces it.

- `api/cover.js` — `POST /api/cover` with `{ describe, shop, category, style, lang }` returns `{ image }` (a JPEG data URL). `GET /api/cover` only reports whether it is switched on and costs nothing.
- It uses the same `OPENAI_API_KEY`. Optional: `OPENAI_IMAGE_MODEL` (default `gpt-image-2.5-flare`, then `gpt-image-2`, then `gpt-image-1.5`, whichever your account can use) and `OPENAI_IMAGE_QUALITY` (`low`, `medium` default, `high`).
- The prompt asks for a photorealistic product photo with no text, logos, flags or faces. Producers can tick **Show my shop name on the photo** (it ticks itself when the description asks for a name or sign); the name, in English or Arabic, is then shown once on a wooden sign. Image models can still misspell text, so producers should check the photo before using it. Descriptions under 8 characters or with blocked words are refused, and OpenAI's own safety checks also apply.
- Limit: about 6 photos an hour per visitor address (best effort, per server instance).
- `vercel.json` gives this function up to 60 seconds, because an image usually takes 15–40 seconds.
- Each photo is billed by OpenAI to your account. Check current image prices on OpenAI's pricing page.
- When the page is opened as a file or without the key, the panel explains that AI photos work on the live site and producers can still upload their own.

## Deploy using Vercel (recommended: GitHub)

1. Extract this ZIP into a new folder.
2. Open the folder and confirm `index.html` is at the root (not inside another nested folder).
3. Create or use a GitHub repository and upload the contents of this folder.
4. In Vercel, choose **Add New → Project**, import that repository, and keep the project root as the repository root.
5. In **Project → Settings → Environment Variables**, add:
   - Name: `OPENAI_API_KEY`
   - Value: your secret OpenAI API key
   - Environments: Production, Preview, and Development (as required).
   - Also add the email variables from **Visitor sign-in by email code** above.
6. Save the variable, then go to **Deployments** and redeploy the latest deployment so the function receives the key.
7. Open the deployed `https://YOUR-DOMAIN/api/athar` in a browser. A `405 Method Not Allowed` response is expected for a browser GET; it confirms the route exists. A `404` means the API file was not deployed at `api/athar.js` in the project root.
8. Test Athar on the HTTPS website. Allow microphone access when prompted.

## Optional local testing on Windows

Install Node.js LTS first. In PowerShell, open the extracted project folder and run:

```powershell
npm install
npx vercel login
npx vercel dev
```

Create a local `.env.local` file in the project root:

```text
OPENAI_API_KEY=your_real_key_here
```

Do not commit `.env.local`. Open the local URL printed by Vercel CLI.

## Important notes

- Do not put the OpenAI key in `index.html`, browser JavaScript, GitHub, or a public environment variable.
- The browser recording is currently capped at about 3 MB by the existing frontend. The backend enforces the same limit.
- Speech transcription uses OpenAI's `gpt-4o-mini-transcribe`; shop-field extraction and bilingual copy use `gpt-4.1-mini`.
- OpenAI API usage is billed separately from Vercel. Check your OpenAI API billing and usage limits.
- The current website stores the created shop in browser-local storage ("on this device"). This backend generates the AI content; it does not create a shared database or publish producer records to a central marketplace.
- The page's existing browser speech recognition and manual typing continue to work as before. Athar's server-side AI enhancement is an additional step after an audio recording.
