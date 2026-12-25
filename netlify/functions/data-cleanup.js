// Maths 11+: the monthly clean-up that keeps the promise in the privacy policy (see netlify.toml for the time).
//   1. Recorded answers and finished sets older than 12 months are deleted.
//   2. Answers recorded without an account are deleted (none are sent since version 24m; this clears older ones).
//   3. Messages sent to us ("Report a problem", feedback) older than 24 months are deleted.
//   4. An account not used for 12 months is deleted with its children and their progress,
//      unless it has a paid plan that is still running.
// Netlify → Project configuration → Environment variables needs SUPABASE_URL and SUPABASE_SERVICE_KEY (already there).
// Supabase needs supabase/schema-6-cleanup-grant.sql run once.
// Optional: CLEANUP = off stops it. At most 200 accounts are deleted in one run.

const DAY = 864e5, MAX_ACCOUNTS = 200;
const H = () => ({ apikey: process.env.SUPABASE_SERVICE_KEY, Authorization: "Bearer " + process.env.SUPABASE_SERVICE_KEY, "Content-Type": "application/json" });

async function supa(path, method = "GET", extra = {}) {
  const r = await fetch(process.env.SUPABASE_URL + path, { method, headers: { ...H(), ...extra } });
  if (!r.ok) throw new Error(`Supabase ${r.status} on ${method} ${path.split("?")[0]}: ${(await r.text()).slice(0, 200)}`);
  return r;
}
// delete rows and say how many went (PostgREST puts the count in Content-Range: */N)
async function del(path) {
  const r = await supa(path, "DELETE", { Prefer: "return=minimal,count=exact" });
  const m = /\/(\d+)$/.exec(r.headers.get("content-range") || ""); return m ? +m[1] : 0;
}

// which accounts are old enough to delete: pure, so it can be tested
function staleAccounts(users, families, access, now) {
  const cutoff = now - 365 * DAY;
  const lastSaved = Object.fromEntries(families.map(f => [f.user_id, Date.parse(f.updated_at) || 0]));
  const paid = new Set(access.filter(a => Date.parse(a.until) > now).map(a => a.user_id));
  return users.filter(u => {
    if (paid.has(u.id)) return false;                                   // a running paid plan is never deleted
    const made = Date.parse(u.created_at) || now, signed = Date.parse(u.last_sign_in_at) || 0;
    const last = Math.max(lastSaved[u.id] || 0, signed, made);          // the latest sign of use
    return last < cutoff;
  }).map(u => u.id);
}

exports.staleAccounts = staleAccounts;   // for the test
exports.handler = async () => {
  if (String(process.env.CLEANUP || "").toLowerCase() === "off") return { statusCode: 200, body: "clean-up is switched off" };
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) { console.error("clean-up: SUPABASE_URL or SUPABASE_SERVICE_KEY is missing"); return { statusCode: 500, body: "settings missing" }; }
  try {
    const now = Date.now(), year = new Date(now - 365 * DAY).toISOString(), two = new Date(now - 730 * DAY).toISOString(), out = {};
    out.oldAnswers = await del(`/rest/v1/attempts?created_at=lt.${encodeURIComponent(year)}`);
    out.oldSets = await del(`/rest/v1/sessions?created_at=lt.${encodeURIComponent(year)}`);
    out.noAccountAnswers = await del("/rest/v1/attempts?user_id=is.null");
    out.noAccountSets = await del("/rest/v1/sessions?user_id=is.null");
    out.oldMessages = await del(`/rest/v1/feedback?created_at=lt.${encodeURIComponent(two)}`);
    const users = [];
    for (let page = 1; page <= 50; page++) { const r = await (await supa(`/auth/v1/admin/users?page=${page}&per_page=200`)).json(), list = r.users || r || []; users.push(...list); if (list.length < 200) break; }
    const families = await (await supa("/rest/v1/family?select=user_id,updated_at")).json();
    const access = await (await supa("/rest/v1/access?select=user_id,until")).json();
    const stale = staleAccounts(users, families, access, now).slice(0, MAX_ACCOUNTS);
    for (const id of stale) await supa(`/auth/v1/admin/users/${encodeURIComponent(id)}`, "DELETE");   // the account's saved progress, plan and answers go with it
    out.accounts = stale.length;
    console.log("clean-up: " + JSON.stringify(out));   // counts only, no names or addresses
    return { statusCode: 200, body: JSON.stringify(out) };
  } catch (e) {
    console.error(e);
    return { statusCode: 500, body: "clean-up failed: " + String(e && e.message || e).slice(0, 200) };
  }
};
