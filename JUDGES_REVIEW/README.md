# Discover Al Dhafra

**Explore. Support. Belong.**

A heritage marketplace and talent platform for Al Dhafra, Abu Dhabi. It helps visitors find places worth the trip, buy straight from local makers and book young local talent, so tourism income stays in the region long after the festival ends.

Built by **Team Beyond Binary** for the **Tatweer Hackathon**.

A full-stack web app (frontend and Vercel serverless API) for mobile and desktop, in **Arabic and English**.

🔗 **Live demo:** https://discover-al-dhafra-xi.vercel.app/

<!-- On GitHub: edit this file and drag Discover-Al-Dhafra-Preview.mp4 onto this line -->


https://github.com/user-attachments/assets/485f4952-3508-4b92-8edf-62965d77a553


---

## The problem

Al Dhafra has remarkable places, crafts and people, from the dunes of Liwa to the coast at Al Mirfa. But for many visitors, the Liwa Festival is the one moment the region is on their radar, and when it ends, so do most of the attention and spending.

- **Visitors** have no single place to discover Al Dhafra's attractions, local culture and experiences.
- **Local producers** (weavers, beekeepers, date farmers) carry generations of skill but often have no online presence. Building one takes time, tools and skills.
- **Young local talent** (guides, hosts, creators, organisers) has few ways to be found and booked.
- **Tourism income** can leave the region instead of reaching the families who make Al Dhafra special.

## Who it is for

- **Visitors and tourists** who want to explore Al Dhafra and buy something real from it.
- **Local producers** who want a shop without the technical barrier.
- **Young local talent** (guides, photographers, artisans) who want visibility and bookings.
- **Event organisers and local companies** who want to promote activities, book talent and buy local products.

## The solution

One Al Dhafra-focused platform that brings together **destination discovery, local commerce, talent opportunities and AI-powered support**, and connects them. A visitor who finds a place in **Discover** can get directions, **find a local guide** in Talent or **shop local products** made nearby, all in one place. Live weather helps them plan the visit.

## Features

| Section | What it does |
|---|---|
| **Home** | A live **weather card** for Liwa and Tel Moreeb, the Liwa festival season, and entry points to **Discover**, **Shop**, **Talent** and **Athar**. |
| **Discover** | A guide to places across Al Dhafra by type, each with live local weather. Every place has a detail page with an overview, reasons to visit, trip-planning information, **Get directions** and **Open in Maps**, **Find a guide** for that place, and a **Shop local** section with products made nearby. Place information is summarised from Visit Abu Dhabi and Abu Dhabi Culture. |
| **Shop** | A local marketplace organised by category (for example Heritage Oud, Premium Dates, Local Honey and Sadu Weaving). Visitors browse products and stores, save favourites, add to cart, check out **without an account** and track orders. Delivery is within the Emirate of Abu Dhabi. Every Athar shop gets its own **QR code**. |
| **Talent** | Book local guides, photographers and desert experts. Profiles show specialities, languages, location, response time, starting rate, ratings, trust badges, a **portfolio**, **service packages**, a **14-day availability calendar**, and licence and verification checks. Free cancellation up to 48 hours before a booking. Talent can edit their own profile and availability. |
| **Athar** | AI that turns a **voice note into a bilingual shop**. A producer speaks in Arabic or English, the AI writes the shop page and product list, and the producer **edits it before it goes live**. Producers can also upload a cover photo or **create one with AI** (labelled "AI-generated"). Each shop gets a **QR story card** for the stall, jar or bag. |
| **Ask AI** | An AI concierge on every page (button or **Ctrl K / ⌘K**), in Arabic and English, with voice input. It plans visits, compares products and talent, and explains booking, checkout and policies. Answers include **cards** for real items on the site, next-step buttons and suggested follow-up questions. |
| **Companies** | An **Enterprise portal** where companies can book talent and pay by card, purchase order or escrow, with invoices. |
| **Accounts** | Sign in with a **6-digit code sent by email** (no password) to see Favourites, My orders, My bookings and Cart. |
| **Join us** | Sign-up paths for **producers**, **talent** and **companies**. |
| **Arabic / English** | Full language toggle with right-to-left layout, plus a light/dark theme. |

### How Athar works

1. **Speak:** the producer tells their story in Arabic or English.
2. **Review:** AI writes a bilingual page and lists the products and prices it heard. The producer edits it before it goes live.
3. **Share:** a QR story card on the stall, jar or bag brings visitors back to the shop.

A producer can join in about 30 seconds.

## How to try the app

**Online:** open https://discover-al-dhafra-xi.vercel.app/

Suggested walkthrough:

1. On **Home**, check the live weather card for Liwa and Tel Moreeb, then use the entry cards.
2. Open **Discover**, pick a place such as **Liwa Oasis** and open its details. Try **Get directions**, **Find a guide** and **Shop local**.
3. Open **Shop**, browse a category and add a product (such as Local Honey) to the cart. Check out with test card `4242 4242 4242 4242`, any future date and any 3 digits (no money is taken).
4. Open **Talent**, view a profile (for example the heritage photographer), check the services, portfolio and availability calendar, then press **Book** or **Request Service**.
5. Open **Athar**, record a short voice note about a product and watch it become a bilingual shop. Try **Create cover with AI**.
6. Press **Ctrl K / ⌘K** to open **Ask AI**, for example: "Plan a day in Liwa with a guide and local food gifts under 300 AED."
7. Use the **العربية / English** toggle to switch languages.

**Locally:**

The AI and sign-in features run as Vercel serverless functions, so use the Vercel CLI rather than a plain static server.

```bash
git clone <this-repository-url>
cd <repository-folder>
npm install
cp .env.example .env.local   # add OPENAI_API_KEY, AUTH_SECRET and the mail settings
npx vercel dev
```

Without an OpenAI key, Ask AI answers from a built-in guide, but Athar and AI cover photos won't work. Full setup and deployment steps are in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

> **Prototype limitations:** The producers, products and talent listings are **sample listings for the hackathon demo**. Payments, UAE PASS verification, ratings, reviews, availability and licence checks are **simulated**, and no money is taken. Orders, bookings and favourites are saved in the visitor's browser, with no database yet. Weather comes from Open-Meteo. Real producers will be added with their consent.

## User testing and feedback

We tested the platform with an event organiser, a content creator and a visitor. They liked the idea of promoting Al Dhafra's attractions, local products and creative talent. They suggested adding an events calendar, showing creators' previous work and availability, and giving Google Maps directions, family-friendly information and nearby attractions to help visitors plan.

The feedback points in a clear direction: make the platform easier to plan with (events, directions, nearby places) and easier to trust when booking or buying (examples of work, availability, contact details).

### Changes since Milestone 3

Based on this feedback, we added:

- **Directions for every place:** each place page has **Get directions** and **Open in Maps** buttons (visitor feedback).
- **Richer talent profiles:** a **portfolio and work samples**, **services offered** and a **14-day availability calendar**, so customers can judge a person's work before booking (content creator feedback).
- **Places linked to local products and guides:** each place page has **Shop local** and **Find a guide**, which connects discovery to the marketplace and to talent.

## How Discover Al Dhafra is different

We compared our platform with two established destination platforms, **Experience Abu Dhabi** and **Visit Saudi**. Both are good at tourism discovery and trip planning: attractions, events, itineraries, maps and favourites. Discover Al Dhafra takes a more local approach.

| | Experience Abu Dhabi | Visit Saudi | Discover Al Dhafra |
|---|---|---|---|
| Focus | Whole emirate | Whole country | **Al Dhafra region** |
| Attractions and trip planning | ✓ | ✓ | ✓ |
| Marketplace for local producers | Guide to shopping places | ✗ | **✓ Buy directly from makers** |
| Book local talent | ✗ | ✗ | **✓ Profiles, packages, portfolio, availability** |
| Place pages linked to guides and products | ✗ | ✗ | **✓** |
| AI shop creation for producers | ✗ | ✗ | **✓ Athar: voice note to bilingual shop** |
| Support beyond the festival season | Partly | Partly | **✓ Year-round** |

**In one line:** the difference isn't more tourism information. It's bringing destination discovery, local commerce, talent opportunities and AI support together in one Al Dhafra-focused platform.

## AI tools used

**Inside the product**

- **Athar voice-to-shop:** OpenAI `gpt-4o-mini-transcribe` turns the producer's voice note into text (Arabic or English). `gpt-4.1-mini` then pulls out the shop name, products and prices and writes the story in both languages. It is told never to invent prices, phone numbers or claims, and the producer reviews everything before publishing.
- **AI cover photos:** OpenAI image generation (`gpt-image` models) creates a shop cover photo from a short description. Photos are labelled "AI-generated", requests are filtered, and there is an hourly limit.
- **Ask AI concierge:** an OpenAI GPT model that answers only from the site's own catalog and policies. The server removes any recommended item or link that doesn't exist on the site before the answer is shown.

**To build the project**

- **Claude (Anthropic):** coding assistance.
- **Gemini (Google):** image generation and some design work.

## Tech stack

- **Frontend:** single-page HTML, CSS and vanilla JavaScript; bilingual (EN/AR) with right-to-left support; light and dark themes
- **Backend:** Vercel serverless functions (Node.js): `/api/athar`, `/api/cover`, `/api/concierge`, `/api/auth/send-code`, `/api/auth/verify-code`
- **AI:** OpenAI API (speech-to-text, text generation, image generation)
- **Email sign-in:** 6-digit codes signed with HMAC, sent with Resend or SMTP (Nodemailer)
- **Data:** sample catalog; orders, bookings and favourites saved in the browser (localStorage)
- **Services:** Open-Meteo (weather), qrcode.js (shop QR codes), Google Maps and WhatsApp links
- **Hosting:** Vercel

## Impact and sustainability

- **Who benefits:** visitors get one place to explore and buy; local producers and young talent get visibility, bookings and income; the region keeps more of its tourism spending.
- **Who could run it:** a regional tourism body or municipality, working with local producer and community groups.
- **Low barrier for producers:** Athar replaces the cost and effort of building a shop, so more families can take part.

## Team

**Team Beyond Binary**, built for the Tatweer Hackathon.

- Merna Elmehalawy
- Jana Almajani
- Mohammed Hesham
