/*
  POST /api/cover
  Creates a shop cover photo for a producer in Athar Voice-to-Shop.

  Body: {
    describe: "What the stall or products look like",   // required, 8–400 characters
    shop:     "Shop name",                                // optional
    category: "dates" | "food" | "crafts" | "agri" | "gifts" | "other",
    style:    "stall" | "product" | "desert" | "studio",
    signText: "Salem Date Farm"                           // optional, up to 40 characters: shown once on a sign in the photo
    lang:     "en" | "ar"
  }
  Reply: { image: "data:image/jpeg;base64,...", model, style }

  GET /api/cover only reports whether image creation is switched on (no OpenAI call, no cost).

  Environment:
    OPENAI_API_KEY        required (the same key Athar and Ask AI use)
    OPENAI_IMAGE_MODEL    optional. Default tries gpt-image-2.5-flare, then gpt-image-2, then gpt-image-1.5,
                          using the first one your OpenAI account can access.
    OPENAI_IMAGE_QUALITY  optional: low | medium | high. Default medium.
*/

const MODELS = [process.env.OPENAI_IMAGE_MODEL, "gpt-image-2.5-flare", "gpt-image-2", "gpt-image-1.5"].filter(Boolean);
const QUALITY = ["low", "medium", "high"].includes(process.env.OPENAI_IMAGE_QUALITY) ? process.env.OPENAI_IMAGE_QUALITY : "medium";

const CATEGORY = {
  dates: "dates and date products",
  food: "home-made local food",
  crafts: "handmade Emirati crafts such as Sadu weaving, palm-frond baskets and pottery",
  agri: "farm produce",
  gifts: "gift boxes and heritage gifts",
  other: "local products"
};

const STYLE = {
  stall: "a warm, inviting market stall at a heritage souq in Al Dhafra, products neatly arranged on woven palm trays and Sadu textiles, soft late-afternoon light",
  product: "a close-up product hero shot on natural stone or weathered wood, shallow depth of field, soft directional daylight, earthy desert tones",
  desert: "products styled outdoors at golden hour with rolling Liwa sand dunes and date palms softly blurred behind",
  studio: "a clean, minimal studio product photo on a warm sand-coloured backdrop with gentle shadows"
};

// Words that should never reach the image model from this form.
const BLOCK = /\b(nude|naked|sex|porn|gore|blood|weapon|gun|knife attack|kill|drugs?|cocaine|logo of|trademark|celebrity)\b/i;

function clip(v, n) {
  return typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, n) : "";
}

function buildPrompt({ describe, shop, category, style, signText }) {
  const arabic = /[\u0600-\u06FF]/.test(signText || "");
  return [
    `Professional e-commerce cover photograph for a small local producer's online shop in Al Dhafra, Abu Dhabi, UAE.`,
    `What they sell: ${CATEGORY[category] || CATEGORY.other}.`,
    `The producer describes it as: "${describe}".`,
    !signText && shop ? `Shop name (for mood only, do not write it): "${shop}".` : "",
    `Scene: ${STYLE[style] || STYLE.stall}.`,
    `Wide landscape composition with the products as the clear subject and calm space on one side for page text.`,
    `Photorealistic, natural colours, high detail, tasteful and authentic to Emirati heritage.`,
    signText
      ? `Show this exact text once, spelled exactly as given and clearly legible: "${signText}". Present it as a tasteful hand-painted wooden sign or carved plaque on the stall, in the scene's warm colours.` +
        (arabic ? ` The text is Arabic: write the Arabic letters correctly, joined and right to left.` : "") +
        ` Apart from that sign, add no other text, letters, labels, logos, watermarks, brand names or flags. Do not show people's faces.`
      : `Do not include any text, letters, labels, logos, watermarks, brand names or flags. Do not show people's faces.`
  ].filter(Boolean).join(" ");
}

const recent = new Map(); // light per-instance throttle (best effort; use a shared store such as Upstash for a hard limit)
function throttled(ip) {
  const now = Date.now(), w = (recent.get(ip) || []).filter((t) => now - t < 60 * 60_000);
  w.push(now); recent.set(ip, w);
  if (recent.size > 5000) recent.clear();
  return w.length > 6; // 6 images an hour per address
}

async function generate(model, prompt) {
  const r = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({ model, prompt, size: "1536x1024", quality: QUALITY, output_format: "jpeg", n: 1 })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = new Error(j?.error?.message || `OpenAI error ${r.status}`);
    e.status = r.status; e.code = j?.error?.code || ""; throw e;
  }
  const b64 = j?.data?.[0]?.b64_json;
  if (!b64) throw Object.assign(new Error("No image returned"), { status: 502 });
  return b64;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "GET") return res.status(200).json({ ready: Boolean(process.env.OPENAI_API_KEY) });
  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: "AI cover photos are not switched on yet.", code: "no_key" });

  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "").split(",")[0].trim() || "anon";
  if (throttled(ip)) return res.status(429).json({ error: "You have created several photos in the last hour. Please try again later.", code: "rate" });

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = {}; } }
  const describe = clip(body?.describe, 400);
  const shop = clip(body?.shop, 60);
  const category = CATEGORY[body?.category] ? body.category : "other";
  const style = STYLE[body?.style] ? body.style : "stall";
  const signText = clip(body?.signText, 40);
  if (describe.length < 8) return res.status(400).json({ error: "Describe your stall or products in a few words.", code: "short" });
  if (BLOCK.test(describe) || BLOCK.test(shop) || BLOCK.test(signText)) return res.status(400).json({ error: "Please describe only your products and stall.", code: "blocked" });

  const prompt = buildPrompt({ describe, shop, category, style, signText });
  let last;
  for (const model of [...new Set(MODELS)]) {
    try {
      const b64 = await generate(model, prompt);
      return res.status(200).json({ image: `data:image/jpeg;base64,${b64}`, model, style });
    } catch (e) {
      last = e;
      // Try the next model only when this one is unavailable to the account.
      if (!(e.status === 404 || e.code === "model_not_found" || /model/i.test(e.message) && e.status === 400)) break;
    }
  }
  const safety = last && (last.code === "moderation_blocked" || /safety|moderation/i.test(last.message));
  return res.status(safety ? 400 : 502).json({
    error: safety ? "That description can't be turned into a photo. Try describing just your products." : "The photo couldn't be created right now. Please try again.",
    code: safety ? "blocked" : "upstream"
  });
}
