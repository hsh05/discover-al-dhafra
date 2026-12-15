# Discover Al Dhafra — Athar backend (Vercel)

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
  "phone": ""
}
```

Supported category values match the existing website: `dates`, `food`, `crafts`, `agri`, `gifts`.

## Deploy using Vercel (recommended: GitHub)

1. Extract this ZIP into a new folder.
2. Open the folder and confirm `index.html` is at the root (not inside another nested folder).
3. Create or use a GitHub repository and upload the contents of this folder.
4. In Vercel, choose **Add New → Project**, import that repository, and keep the project root as the repository root.
5. In **Project → Settings → Environment Variables**, add:
   - Name: `OPENAI_API_KEY`
   - Value: your secret OpenAI API key
   - Environments: Production, Preview, and Development (as required).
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
