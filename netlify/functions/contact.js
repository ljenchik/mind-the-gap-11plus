// Maths 11+: the contact form (contact.html). It sends the visitor's message to the owner's inbox through Resend,
// the same service as the sign-in emails and the weekly email. Nothing is stored: the message exists only as that email.
// Netlify → Project configuration → Environment variables:
//   RESEND_API_KEY   (already there for the weekly email)
// Optional:
//   CONTACT_TO       (the inbox that gets the messages; default: the owner's address below)
//   MAIL_FROM        (default: Maths 11+ <no-reply@maths11plus.co.uk>)
//   CONTACT = off    (stops the form: it then answers "not sent")
// The visitor's address goes in Reply-To, so the owner answers with the usual Reply button.

const TO = process.env.CONTACT_TO || "pelagenkolena@gmail.com";
const HOSTS = /^https:\/\/((www\.)?maths11plus\.co\.uk|([a-z0-9-]+--)?mind-the-gap-11plus\.netlify\.app)(\/|$)/;
let recent = [];   // times of the last messages sent by this copy of the function: at most 5 in 10 minutes

const json = (code, o) => ({ statusCode: code, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }, body: JSON.stringify(o) });

exports.handler = async (event) => {
  try {
    if (event.httpMethod !== "POST") return json(405, { ok: false });
    if (String(process.env.CONTACT || "").toLowerCase() === "off") return json(503, { ok: false });
    const h = event.headers || {}, from = h.origin || h.Origin || h.referer || h.Referer || "";
    if (!HOSTS.test(from)) return json(403, { ok: false });   // only our own pages may post here
    let d; try { d = JSON.parse(event.body || "{}"); } catch (e) { return json(400, { ok: false, why: "check" }); }
    const email = String(d.email || "").trim(), msg = String(d.message || "").trim(), about = String(d.about || "").replace(/[^a-z]/gi, "").slice(0, 20);
    if (d.website || !(+d.ms >= 3000)) return json(200, { ok: true });   // a robot filled the hidden box or sent at once: say yes, send nothing
    if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/.test(email) || email.length > 200 || msg.length < 2 || msg.length > 3000) return json(400, { ok: false, why: "check" });
    const now = Date.now(); recent = recent.filter(t => now - t < 600000);
    if (recent.length >= 5) return json(429, { ok: false, why: "busy" });
    const key = process.env.RESEND_API_KEY; if (!key) { console.error("contact: RESEND_API_KEY is missing"); return json(500, { ok: false }); }
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.MAIL_FROM || "Maths 11+ <no-reply@maths11plus.co.uk>", to: [TO], reply_to: email,
        subject: "Maths 11+ message" + (about ? " (" + about + ")" : "") + " from " + email, text: msg + "\n\n--\nFrom: " + email + "\nSent with the contact form on maths11plus.co.uk. Press Reply to answer." }) });
    if (!r.ok) { console.error("contact: Resend said", r.status, (await r.text()).slice(0, 200)); return json(502, { ok: false }); }
    recent.push(now);
    return json(200, { ok: true });
  } catch (e) { console.error("contact:", e); return json(500, { ok: false }); }
};
