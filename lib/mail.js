const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function content(code, lang) {
  const ar = lang === "ar";
  const subject = ar ? `رمز الدخول: ${code} | اكتشف الظفرة` : `Your sign-in code: ${code} | Discover Al Dhafra`;
  const text = ar
    ? `رمز الدخول إلى اكتشف الظفرة هو: ${code}\nالرمز صالح لمدة 10 دقائق. إذا لم تطلبه، تجاهل هذه الرسالة.\n\nYour Discover Al Dhafra sign-in code is ${code}. It expires in 10 minutes.`
    : `Your Discover Al Dhafra sign-in code is: ${code}\nIt expires in 10 minutes. If you didn't ask for it, you can ignore this email.\n\nرمز الدخول: ${code} (صالح لمدة 10 دقائق)`;
  const html = `<!doctype html><html><body style="margin:0;background:#f6efe6;font-family:Arial,Helvetica,sans-serif;color:#2a1a10">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:460px;background:#fff;border-radius:14px;overflow:hidden">
<tr><td style="background:#6B3A1E;color:#fff;padding:18px 24px;font-size:18px;font-weight:bold">Discover Al Dhafra · اكتشف الظفرة</td></tr>
<tr><td style="padding:26px 24px" dir="${ar ? "rtl" : "ltr"}">
<p style="margin:0 0 10px;font-size:15px">${ar ? "رمز الدخول الخاص بك:" : "Your sign-in code:"}</p>
<p style="margin:0 0 16px;font-size:34px;letter-spacing:8px;font-weight:bold;font-family:'Courier New',monospace">${esc(code)}</p>
<p style="margin:0 0 6px;font-size:14px;color:#6b5a4c">${ar ? "صالح لمدة 10 دقائق. لا تشاركه مع أحد." : "It expires in 10 minutes. Don't share it with anyone."}</p>
<p style="margin:0;font-size:13px;color:#927a66">${ar ? "إذا لم تطلب هذا الرمز، تجاهل هذه الرسالة." : "If you didn't ask for this code, you can ignore this email."}</p>
</td></tr></table></td></tr></table></body></html>`;
  return { subject, text, html };
}

export function mailConfigured() {
  return Boolean(process.env.MAIL_FROM && (process.env.RESEND_API_KEY || (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)));
}

/** Sends with Resend if RESEND_API_KEY is set, otherwise with SMTP (Gmail, Zoho, etc.). */
export async function sendCodeEmail(to, code, lang) {
  const { subject, text, html } = content(code, lang);
  const from = process.env.MAIL_FROM;

  if (process.env.RESEND_API_KEY) {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject, text, html })
    });
    if (!r.ok) {
      const detail = await r.text().catch(() => "");
      throw Object.assign(new Error(`Resend HTTP ${r.status}`), { mail: true, detail: detail.slice(0, 300) });
    }
    return;
  }

  const { default: nodemailer } = await import("nodemailer");
  const port = Number(process.env.SMTP_PORT || 465);
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
  try {
    await transport.sendMail({ from, to, subject, text, html });
  } catch (e) {
    throw Object.assign(new Error(`SMTP ${e?.responseCode || e?.code || "error"}`), { mail: true });
  }
}
