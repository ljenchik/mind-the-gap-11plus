// Maths 11+: a short weekly email to each parent, sent by itself on Sunday (see netlify.toml).
// It reads each family's saved progress, and sends through Resend, the same service as the sign-in emails.
// Netlify → Project configuration → Environment variables needs:
//   SUPABASE_URL, SUPABASE_SERVICE_KEY   (already there for payments)
//   RESEND_API_KEY                       (Resend → API Keys → Create; "Sending access" is enough)
// Optional:
//   WEEKLY_EMAIL = off                   (stops every weekly email)
//   MAIL_FROM                            (default: Maths 11+ <no-reply@maths11plus.co.uk>)
// A parent turns it off in the app: Parents → Parent's account → Weekly email.
// No email goes to a family with no practice in the last 14 days.

const DAY = 864e5;
const APP = "https://maths11plus.co.uk/app/";
const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const parse = (v, d) => { try { const x = JSON.parse(v); return x == null ? d : x; } catch (e) { return d; } };
const dayOf = t => new Date(t).toISOString().slice(0, 10);
const paperName = t => String(t).replace(/^Practice test (\d+)/, "Paper $1").replace(/ · retake$/, " retake").replace(/^Quick check$/, "Quick assessment");

async function supa(path) {
  const r = await fetch(process.env.SUPABASE_URL + path, { headers: { apikey: process.env.SUPABASE_SERVICE_KEY, Authorization: "Bearer " + process.env.SUPABASE_SERVICE_KEY } });
  if (!r.ok) throw new Error(`Supabase ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return r.json();
}

// one child's week, from the saved history
function weekOf(history, now) {
  const from = now - 7 * DAY, h = history.filter(x => x && x.at > from && x.at <= now && (x.answered > 0 || x.marks > 0));
  const real = h.filter(x => !x.paper);   // marks typed in from a printed paper have no questions
  const answered = real.reduce((a, x) => a + (x.answered || 0), 0), right = real.reduce((a, x) => a + (x.right || 0), 0);
  const skills = {};
  real.forEach(x => Object.entries(x.types || {}).forEach(([k, v]) => {
    const parts = k.split(" · "), name = /^(Quick check|Quick assessment|Initial assessment)$/.test(parts[0]) ? parts[1] : parts[0];
    if (!name || !Array.isArray(v)) return; const s = skills[name] = skills[name] || [0, 0]; s[0] += v[0] || 0; s[1] += v[1] || 0;
  }));
  const list = Object.entries(skills).map(([name, [r, n]]) => ({ name, r, n, pct: n ? r / n : 0 }));
  const well = list.filter(s => s.n >= 4 && s.pct >= 0.8).sort((a, b) => b.pct - a.pct || b.n - a.n)[0];
  const next = list.filter(s => s.n >= 3 && s.pct < 0.7).sort((a, b) => a.pct - b.pct || b.n - a.n)[0];
  const tests = h.filter(x => x.mock && x.total && !/^Times table/.test(x.topic)).map(x => `${paperName(x.topic)}, ${x.marks} out of ${x.total} (${Math.round(x.marks / x.total * 100)}%)`);
  return { days: new Set(h.map(x => dayOf(x.at))).size, mins: Math.round(h.reduce((a, x) => a + (x.secs || 0), 0) / 60), answered, right, tests, well, next };
}

// the email for one family, or null when there is nothing to send
function buildEmail(data, now) {
  if (parse(data["y4maths:emailWeekly"], true) === false) return null;
  const hist = k => parse(data["y4maths:" + (k.id ? "c:" + k.id + ":" : "") + "history"], []);
  const kids = parse(data["y4maths:children"], []).filter(k => k && k.name && hist(k).length);   // a child who has not started yet is left out
  if (!kids.length) return null;
  if (!kids.some(k => hist(k).some(x => x && x.at > now - 14 * DAY))) return null;   // nobody practised for two weeks: no email
  const d = t => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "Europe/London" });
  const range = `${d(now - 6 * DAY)} to ${d(now)}`;
  const text = [], html = [];
  kids.forEach(k => {
    const w = weekOf(hist(k), now), lines = [];
    if (!w.days) lines.push("No practice this week. About 10 minutes on most days is enough.");
    else {
      lines.push(`Practised on ${w.days} day${w.days > 1 ? "s" : ""}, ${w.mins} minute${w.mins === 1 ? "" : "s"} in all.`);
      if (w.answered) lines.push(`${w.answered} question${w.answered > 1 ? "s" : ""} answered, ${w.right} right.`);   // a count, not a percentage: "80% right" beside a test score of 33% read as a contradiction
      if (w.tests.length) lines.push((w.tests.length > 1 ? "Tests: " : "Test: ") + w.tests.slice(0, 4).join("; ") + ".");
      if (w.well) lines.push(`Went well: ${w.well.name} (${w.well.r} of ${w.well.n}).`);
      if (w.next) lines.push(`To practise next: ${w.next.name} (${w.next.r} of ${w.next.n}).`);
    }
    text.push(k.name, ...lines, "");
    html.push(`<h2 style="font-size:17px;margin:18px 0 6px">${esc(k.name)}</h2>` + lines.map(l => `<p style="margin:0 0 4px">${esc(l)}</p>`).join(""));
  });
  const names = kids.map(k => k.name), subject = `Maths 11+: ${names.length === 1 ? names[0] + "'s week" : "this week"}`;
  const foot1 = "Next: open the app. Home shows today's practice.", foot2 = "You get this email once a week because you have a Maths 11+ account. To stop it, open the app and go to Parents, Parent's account, Weekly email.", foot3 = "Maths 11+ is independent and not connected with CSSE.";
  return {
    subject,
    text: [`This week in Maths 11+ (${range})`, "", ...text, foot1, APP, "", foot2, foot3].join("\n"),
    html: `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#1c2b30;max-width:520px">
<p style="margin:0;color:#5b7079">This week in Maths 11+ (${esc(range)})</p>${html.join("")}
<p style="margin:18px 0 6px">${esc(foot1)}</p><p style="margin:0 0 18px"><a href="${APP}" style="color:#0f7c8c">Open Maths 11+</a></p>
<p style="margin:0 0 4px;font-size:13px;color:#5b7079">${esc(foot2)}</p><p style="margin:0;font-size:13px;color:#5b7079">${esc(foot3)}</p></div>`,
  };
}

exports.buildEmail = buildEmail;   // for the test
exports.handler = async () => {
  if (String(process.env.WEEKLY_EMAIL || "").toLowerCase() === "off") return { statusCode: 200, body: "weekly email is switched off" };
  const key = process.env.RESEND_API_KEY, from = process.env.MAIL_FROM || "Maths 11+ <no-reply@maths11plus.co.uk>";
  if (!key || !process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) { console.error("weekly email: RESEND_API_KEY, SUPABASE_URL or SUPABASE_SERVICE_KEY is missing"); return { statusCode: 500, body: "settings missing" }; }
  try {
    const now = Date.now(), emails = {};
    for (let page = 1; page <= 20; page++) {   // parents' email addresses
      const r = await supa(`/auth/v1/admin/users?page=${page}&per_page=200`), users = r.users || r || [];
      users.forEach(u => { if (u.email) emails[u.id] = u.email; });
      if (users.length < 200) break;
    }
    const families = await supa("/rest/v1/family?select=user_id,data"), batch = [];
    families.forEach(f => { const to = emails[f.user_id]; if (!to) return; const m = buildEmail(f.data || {}, now); if (m) batch.push({ from, to: [to], subject: m.subject, text: m.text, html: m.html }); });
    let sent = 0;
    for (let i = 0; i < batch.length; i += 50) {   // Resend takes up to 100 emails in one request
      const r = await fetch("https://api.resend.com/emails/batch", { method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" }, body: JSON.stringify(batch.slice(i, i + 50)) });
      if (!r.ok) throw new Error(`Resend ${r.status}: ${(await r.text()).slice(0, 200)}`);
      sent += Math.min(50, batch.length - i);
    }
    console.log(`weekly email: ${sent} sent, ${families.length - batch.length} families skipped`);
    return { statusCode: 200, body: `sent ${sent}` };
  } catch (e) {
    console.error(e);
    return { statusCode: 500, body: "weekly email failed: " + String(e && e.message || e).slice(0, 200) };
  }
};
