// Maths 11+: "Email <child>'s progress" on the Progress page. It sends the week's note to the signed-in parent's own address,
// through Resend, the same service as the sign-in emails and the weekly email.
// The address is read from the parent's sign-in (Supabase), never from the request, so a note can only go to the parent who asked.
// Netlify → Project configuration → Environment variables (all already there for the weekly email):
//   SUPABASE_URL, SUPABASE_SERVICE_KEY, RESEND_API_KEY
// Optional:
//   MAIL_FROM              (default: Maths 11+ <no-reply@maths11plus.co.uk>)
//   PROGRESS_EMAIL = off   (stops these emails)

const HOSTS = /^https:\/\/((www\.)?maths11plus\.co\.uk|([a-z0-9-]+--)?mind-the-gap-11plus\.netlify\.app)(\/|$)/;
const sent = new Map();   // the parent's address → times of the last notes sent by this copy of the function: at most 3 in 10 minutes

const json = (code, o) => ({ statusCode: code, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }, body: JSON.stringify(o) });

exports.handler = async (event) => {
  try {
    if (event.httpMethod !== "POST") return json(405, { ok: false });
    if (String(process.env.PROGRESS_EMAIL || "").toLowerCase() === "off") return json(503, { ok: false });
    const h = event.headers || {}, from = h.origin || h.Origin || h.referer || h.Referer || "";
    if (!HOSTS.test(from)) return json(403, { ok: false });
    const token = String(h.authorization || h.Authorization || "").replace(/^Bearer\s+/i, "");
    if (!token) return json(401, { ok: false, why: "signin" });
    let d; try { d = JSON.parse(event.body || "{}"); } catch (e) { return json(400, { ok: false }); }
    const name = String(d.name || "Your child").replace(/[\r\n<>]/g, " ").trim().slice(0, 40) || "Your child", text = String(d.text || "").trim();
    if (text.length < 2 || text.length > 2000) return json(400, { ok: false });
    const key = process.env.RESEND_API_KEY, url = process.env.SUPABASE_URL, svc = process.env.SUPABASE_SERVICE_KEY;
    if (!key || !url || !svc) { console.error("progress email: RESEND_API_KEY, SUPABASE_URL or SUPABASE_SERVICE_KEY is missing"); return json(500, { ok: false }); }
    const u = await fetch(url.replace(/\/$/, "") + "/auth/v1/user", { headers: { apikey: svc, Authorization: "Bearer " + token } });
    if (!u.ok) return json(401, { ok: false, why: "signin" });
    const email = ((await u.json()) || {}).email; if (!email) return json(401, { ok: false, why: "signin" });
    const now = Date.now(), mine = (sent.get(email) || []).filter(t => now - t < 600000);
    if (mine.length >= 3) return json(429, { ok: false, why: "busy" });
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.MAIL_FROM || "Maths 11+ <no-reply@maths11plus.co.uk>", to: [email], subject: name + ": this week in Maths 11+",
        text: text + "\n\n--\nYou asked for this on the Progress page of Maths 11+.\nhttps://maths11plus.co.uk/app/" }) });
    if (!r.ok) { console.error("progress email: Resend said", r.status, (await r.text()).slice(0, 200)); return json(502, { ok: false }); }
    mine.push(now); sent.set(email, mine);
    return json(200, { ok: true, to: email });
  } catch (e) { console.error("progress email:", e); return json(500, { ok: false }); }
};
