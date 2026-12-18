import { checkCode, issueSession, readJson } from "../../lib/otp.js";

const MESSAGES = {
  invalid: "This code request is no longer valid. Ask for a new code.",
  expired: "This code has expired. Ask for a new one.",
  locked: "Too many wrong tries. Ask for a new code.",
  wrong: "That code isn't right. Check the email and try again."
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }
  try {
    const body = readJson(req);
    const code = String(body.code || "").replace(/\D/g, "");
    const r = checkCode(body.token, code);
    if (!r.ok) return res.status(r.reason === "wrong" ? 401 : 410).json({ error: MESSAGES[r.reason], reason: r.reason });
    const { session, expiresAt } = issueSession(r.email);
    return res.status(200).json({ email: r.email, session, expiresAt });
  } catch (e) {
    console.error("verify-code failed:", e?.message || e);
    return res.status(500).json({ error: "Email sign-in is not set up on the server yet." });
  }
}
