# Discover Al Dhafra: proof of a working MVP

**Team Beyond Binary · Tatweer Hackathon**

🔗 **Try it live:** https://discover-al-dhafra-xi.vercel.app/

This page collects everything the judges need in one place: what the system does when it runs, how data moves through it, how the code works, what is new, and which parts are real.

---

## 1. The system working

Discover Al Dhafra is a software product with no custom hardware. It runs in any phone or desktop browser. The proof is the live site and the recording below.

**Demo video (3 minutes):** a full walkthrough of the live site: Home, Discover, a place page, Shop and checkout, Talent booking, Athar voice-to-shop, Ask AI and the Arabic version.

<!-- On GitHub: edit this file and drag Discover-Al-Dhafra-Preview.mp4 onto this line -->


https://github.com/user-attachments/assets/a7f66b7d-9b51-468a-9773-b827d8bfc223


### Check it yourself in 5 minutes

| # | Do this on the live site | What you should see working |
|---|---|---|
| 1 | Open **Athar**, click **Try Athar as a demo producer**, press the microphone and describe a product with a price, in English or Arabic | Real speech-to-text and AI. Within seconds the shop name, products, prices and a story in **both** English and Arabic fill in, ready to edit |
| 2 | In Athar, click **Create cover with AI** and describe your stall | A real AI-generated cover photo, labelled "AI-generated" |
| 3 | Press **Ctrl K / ⌘K** (or the **Ask AI** button) and ask: *"Plan a day in Liwa with a guide and gifts under 300 AED"* | A real AI answer with clickable cards for actual guides and products on the site, and buttons that open the right page |
| 4 | Click **Login**, choose to sign in as a **visitor** and enter your email | A real 6-digit code arrives in your inbox and signs you in to see your orders and bookings (producers, talent and companies use simulated sign-in) |
| 5 | **Discover → Liwa Oasis** | Place page with **Get directions / Open in Maps** (real Google Maps), **Find a guide** and **Shop local** |
| 6 | **Shop**, add Premium Dates to the cart and check out with `4242 4242 4242 4242` | Order flow and order tracking (simulated payment, no money taken) |
| 7 | **Talent**, open a profile, then **Book** | Packages, portfolio, 14-day availability calendar and a booking saved under **My bookings** |
| 8 | Press **العربية** | The whole site switches to Arabic with right-to-left layout |

---

## 2. How it works

### System and data flow

```mermaid
flowchart LR
    subgraph Browser["Visitor / producer browser (index.html)"]
        UI["Single-page app<br/>EN / AR · light / dark"]
        LS[("localStorage<br/>cart · orders · bookings<br/>favourites · drafts")]
        MIC["Microphone<br/>(MediaRecorder)"]
    end

    subgraph Vercel["Vercel serverless API (/api)"]
        ATH["/api/athar<br/>voice → shop"]
        COV["/api/cover<br/>AI cover photo"]
        CON["/api/concierge<br/>Ask AI"]
        AUTH["/api/auth/send-code<br/>/api/auth/verify-code"]
    end

    subgraph External["External services"]
        OAI["OpenAI<br/>speech-to-text · GPT · images"]
        MAIL["Resend or SMTP<br/>email"]
        METEO["Open-Meteo<br/>live weather"]
        MAPS["Google Maps · WhatsApp<br/>(links)"]
    end

    MIC -- "audio (base64, ≤3 MB)" --> ATH
    ATH -- "transcribe + extract" --> OAI
    ATH -- "bilingual shop JSON" --> UI
    UI -- "description + style" --> COV --> OAI
    UI -- "question + page + site catalog" --> CON --> OAI
    CON -- "checked answer + cards + links" --> UI
    UI -- "email" --> AUTH --> MAIL
    UI -- "weather request" --> METEO
    UI <--> LS
    UI --> MAPS
```

### Athar: from voice note to shop

```mermaid
sequenceDiagram
    participant P as Producer
    participant B as Browser
    participant A as /api/athar
    participant O as OpenAI
    P->>B: Speaks for up to 1 minute (Arabic or English)
    B->>A: POST audio + mime + language
    A->>A: Check format, size (≤3 MB), valid base64
    A->>O: gpt-4o-mini-transcribe
    O-->>A: Transcript
    A->>O: gpt-4.1-mini (JSON only, no invented facts)
    O-->>A: Shop, products, prices, story EN + AR
    A->>A: Clean every field, check categories and prices
    A-->>B: Shop JSON
    B->>P: Pre-filled shop to review and edit
    P->>B: Approve & Publish → shop page + QR code
```

### How the data is structured

**Athar result** (returned by `/api/athar`):

```json
{
  "transcript": "What the producer said",
  "shop": "Al Dhafra Farms",
  "story_en": "Polished English shop story",
  "story_ar": "قصة المتجر بالعربية",
  "product": "Premium Dates", "price": "50", "category": "dates",
  "phone": "",
  "products": [
    { "name": "Premium Dates", "price": "50", "category": "dates" },
    { "name": "Sidr honey", "price": "120", "category": "dates" }
  ]
}
```

Categories are always one of `dates`, `food`, `crafts`, `agri`, `gifts`. Prices are numbers or empty, and at most 5 products are returned.

**Ask AI reply** (returned by `/api/concierge`):

```json
{
  "reply": "Markdown answer",
  "cards":   [{ "type": "talent | product | place", "id": "t1" }],
  "actions": [{ "label": "Book Aisha", "href": "#service-t1" }],
  "suggestions": ["What should I pack?"]
}
```

**Site catalog** (sent by the page to Ask AI): `talent` (name, category, area, languages, rate, badges, packages), `products` (name, store, price, size, area) and `places` (name, type, description).

**Sign-in tokens:** a signed token `payload.signature`. The payload holds the email, an expiry time and a random value. Nothing is stored in a database.

---

## 3. Technical notes

### Repository layout

| Path | What it does |
|---|---|
| `index.html` | The whole frontend: one page with HTML, CSS and vanilla JavaScript, hash routing (`#shop`, `#place-0`, `#person-t1`…), EN/AR with RTL, light/dark theme. Images are built into the file, so the app loads without other assets. |
| `api/athar.js` | Voice to bilingual shop: checks audio → transcribes → extracts structured shop data → cleans every field. |
| `api/cover.js` | AI cover photo: builds a safe prompt from the producer's words and a chosen style, blocks unsafe words, max 6 images per hour per address, tries the newest image model first. |
| `api/concierge.js` | Ask AI: sends the question, current page, user role and the site catalog to the model, then removes any card or link that isn't real before replying. Max 20 messages a minute per address. |
| `api/auth/send-code.js`, `verify-code.js` | Visitor email sign-in: sends a 6-digit code (valid 10 minutes, 5 tries), then returns a signed 30-day session. |
| `lib/otp.js` | Creates and checks codes and sessions with HMAC-SHA256. No database needed. |
| `lib/mail.js` | Sends the email through Resend or any SMTP account (Nodemailer). |
| `vercel.json`, `.env.example` | Deployment settings and the list of environment variables. |

### Run it

**Live:** https://discover-al-dhafra-xi.vercel.app/ (already deployed, nothing to install).

**Locally** (Node.js 18 or newer):

```bash
git clone <this-repository-url>
cd <repository-folder>
npm install
cp .env.example .env.local
# In .env.local set:
#   OPENAI_API_KEY   for Athar, AI covers and Ask AI
#   AUTH_SECRET      any random text of 32+ characters
#   MAIL_FROM + RESEND_API_KEY, or the SMTP_* values, for email codes
npx vercel dev
```

Then open http://localhost:3000. A plain static server (such as `npx serve`) shows the site, but the `/api` features won't run.

**Without keys:** browsing, shop, cart, checkout, talent booking, weather and the language switch still work. Ask AI answers from a built-in guide that uses the same site data. Athar, AI covers and email sign-in need their keys.

---

## 4. What is new, and where to see it

| What is new | Why it matters | See it live | See it in the code |
|---|---|---|---|
| **A shop from a voice note, in two languages.** A producer speaks once, in Arabic or English, and gets a shop page with several products, prices and a story in both languages. | Removes the main barrier for local producers: no typing, no forms, no translation. | Athar → Try as demo producer → record | `api/athar.js` |
| **AI that is told not to invent facts.** The transcript is treated as data, never as instructions, and the model may not make up prices, phone numbers or claims. The producer edits everything before publishing. | Producers' shop pages stay true to what they said. | Say a product without a price: the price stays empty | `api/athar.js` line 99, and field cleaning from line 151 |
| **An AI concierge that can't recommend things that don't exist.** The page sends Ask AI the real site catalog. The server then deletes any card whose id isn't in that catalog and any link that isn't a real page. | Visitors only get real, clickable recommendations. | Ask AI for a guide or a gift | `api/concierge.js` lines 177 and 181 |
| **Discovery, shopping and talent connected on one page.** Each place links to guides who work there and products made nearby. | Each visit helps local producers and young talent, not just the destination. | Discover → Liwa Oasis → Find a guide / Shop local | `index.html` place pages |
| **QR story cards for real stalls.** Each Athar shop gets a QR code for the stall, jar or bag, so visitors can order later without installing an app. | Brings visitors back after the festival ends. | Home → "Her QR shop" · Shop → "Scan, save & shop" | `index.html` (qrcode.js) |
| **Passwordless visitor sign-in with no database.** The code is mixed into an HMAC signature, so the token sent to the browser doesn't reveal the code, and the server stores nothing. | Secure sign-in that runs on free serverless hosting. | Login → email code | `lib/otp.js` from line 32 |
| **AI cover photos made for heritage products.** Styles such as a souq stall, Liwa dunes or a studio shot, with an optional shop sign in Arabic or English. | Producers get a professional photo without a photographer. | Athar → Create cover with AI | `api/cover.js` |

---

## 5. What is real and what is simulated

| Part | Status | Details |
|---|---|---|
| Athar voice → bilingual shop | ✅ **Live** | Real OpenAI speech-to-text and text generation on every recording |
| AI cover photos | ✅ **Live** | Real OpenAI image generation (limited to 6 per hour per address) |
| Ask AI concierge | ✅ **Live** | Real OpenAI model. Falls back to a built-in guide if the AI is unavailable |
| Visitor email sign-in | ✅ **Live** | Real 6-digit codes sent to the visitor's inbox. Producer, talent and company sign-in is simulated |
| Weather | ✅ **Live** | Open-Meteo forecast for Liwa and Tel Moreeb |
| Directions and maps | ✅ **Live** | Opens Google Maps |
| Arabic / English, light / dark | ✅ **Live** | The whole site |
| Place information | ✅ **Real**, summarised | From Visit Abu Dhabi and Abu Dhabi Culture. Places marked **Simulated** on their card use sample details |
| Producers, products and stores | 🟡 **Sample data** | Demo listings made for the hackathon. Real producers will be added only with their consent |
| Talent profiles, ratings, reviews, reply times | 🟡 **Sample data** | Marked "Sample profiles" and "Simulated" on the site |
| Payments, payment hold, escrow, invoices | ⚪ **Simulated** | No money moves and no card details are collected. Test card `4242 4242 4242 4242` |
| UAE PASS verification, licence checks | ⚪ **Simulated** | Marked "Simulated UAE PASS in this prototype" on the site |
| Orders, bookings, favourites, published shops | ⚪ **Browser only** | Saved in the visitor's browser (localStorage). No shared database yet |

Simulated parts are labelled on the site itself, so judges can always tell what is real.

---

**Team Beyond Binary:** Merna Elmehalawy · Jana Almajani · Mohammed Hesham
