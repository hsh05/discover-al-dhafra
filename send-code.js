import { issueCode, normEmail, readJson } from "../../lib/otp.js";
import { mailConfigured, sendCodeEmail } from "../../lib/mail.js";

// Best-effort limit on how often one email address can be sent a code (per server instance).
const recent = new Map();
const COOLDOWN_MS = 30 * 1000;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }
  const body = readJson(req);
  const email = normEmail(body.email);
  const lang = body.lang === "ar" ? "ar" : "en";
  if (!email) return res.status(400).json({ error: "Enter a valid email address." });

  if (!mailConfigured() || (process.env.AUTH_SECRET || "").length < 32) {
    console.error("send-code: mail or AUTH_SECRET is not configured");
    return res.status(500).json({ error: "Email sign-in is not set up on the server yet." });
  }

  const last = recent.get(email) || 0;
  if (Date.now() - last < COOLDOWN_MS) {
    return res.status(429).json({ error: "Please wait a few seconds before asking for another code." });
  }
  recent.set(email, Date.now());
  if (recent.size > 5000) recent.clear();

  try {
    const { code, token, expiresAt } = issueCode(email);
    await sendCodeEmail(email, code, lang);
    // The code itself is never returned to the browser.
    return res.status(200).json({ token, expiresAt });
  } catch (e) {
    recent.delete(email);
    console.error("send-code failed:", e?.message || e, e?.detail || "");
    return res.status(502).json({ error: "We couldn't send the email. Please try again in a moment." });
  }
}
