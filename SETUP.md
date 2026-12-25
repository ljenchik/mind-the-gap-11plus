# Switching on accounts and payments

The site works without any of this: progress is kept on each device. Do these steps when you are ready to charge.

## 1. Database (Supabase, free plan)
1. Create a project at supabase.com. Choose the London (eu-west-2) region.
2. SQL Editor → New query → paste all of `supabase/schema.sql` → Run.
3. Authentication → URL Configuration: Site URL `https://maths11plus.co.uk/app/`, and add the same address under Redirect URLs.
4. Authentication → Providers → Email: keep it on (sign-in links, no passwords).
5. Project settings → API: copy the **Project URL** and the **anon public** key.

## 2. Payments (Stripe)
1. Create two products: "Monthly" £6 recurring monthly, and "One year" £39 one-off (the app gives 12 months from the day it is paid).
2. Make a Payment Link for each. In each link's settings, after payment redirect to `https://maths11plus.co.uk/app/`.
3. Developers → Webhooks → Add endpoint `https://maths11plus.co.uk/.netlify/functions/stripe-webhook`, events: `checkout.session.completed`, `invoice.paid`, `customer.subscription.deleted`. Copy the signing secret (`whsec_…`).

4. **Manage or cancel my plan.** Stripe → Settings → Billing → Customer portal: switch on "Cancel subscriptions" and "Update payment methods", then copy the portal link (it starts `https://billing.stripe.com/p/login/`). Put it in `app/config.js` as `portal: "…"`. Paying parents then see "Manage or cancel my plan" in Parents → Parent's account.
5. Stripe → Settings → Customer emails: switch on emails for successful payments, refunds and cancelled subscriptions, so parents get a confirmation each time.
6. In each Payment Link, switch on "Require customers to accept your terms of service" and give `https://maths11plus.co.uk/terms.html` as the terms address (Stripe → Settings → Public details).

## 3. Netlify
Site configuration → Environment variables:
- `STRIPE_WEBHOOK_SECRET` = the whsec_ secret
- `SUPABASE_URL` = the Project URL
- `SUPABASE_SERVICE_KEY` = Supabase → API → **service_role** key (secret: only here, never in the site files)

## 4. Switch on in the app
Edit `app/config.js`: fill in `supabaseUrl`, `supabaseKey` (anon key), `payMonthly`, `payOneoff`. Set `paywall: true` when you want the free limits to apply. Upload the file to GitHub; Netlify redeploys.

## 5. Before launch
- Fill in the [brackets] in `privacy.html` and `terms.html` (your name, address, email, date). Read the refund wording in `terms.html` and change it if you want a different rule.
- From 1 January 2027 new UK rules apply to subscriptions such as the monthly plan: the main facts shown before paying, an online way to cancel at any time, a confirmation when a plan ends, and a reminder about every six months. The app and `terms.html` cover the first three once the portal link is in `config.js`. The six-month reminder email you send yourself (a calendar note is enough to start with).
- Register with the ICO (data protection fee, usually £52 a year): ico.org.uk/for-organisations/data-protection-fee.
- Test with Stripe test mode first: pay, check the `access` table gets a row, check the app shows "Full access".
- If the test payment does not show "Full access": Stripe → Workbench → Webhooks → the destination → Event deliveries shows the status. A 500 with "permission denied for table access" means `supabase/schema-4-payment-function-grant.sql` has not been run. Run it, then press Resend on the failed line in Stripe.
- While `paywall` is false the app shows no "Choose" buttons. To test, open a payment link with `?client_reference_id=` and the parent's User UID (Supabase → Authentication → Users) on the end.

## Weekly email to parents
A short summary goes to each parent every Sunday at 17:00 (UTC), by itself. It is sent by `netlify/functions/weekly-email.js`; the time is set in `netlify.toml`.
1. Supabase → SQL Editor: run `supabase/schema-5-weekly-email-grant.sql` (one line: it lets the function read each family's saved progress).
2. Resend → API Keys → Create API key, with "Sending access". Copy it (it starts `re_`).
3. Netlify → Project configuration → Environment variables: add `RESEND_API_KEY` with that key, marked "Contains secret values". Never put it in the site files or in a chat.
4. Upload the files to GitHub, so that Netlify builds again with the new key.
5. To try it: Netlify → Cloud compute → Functions → `weekly-email` → **Run now**. An email comes for each family that practised in the last 14 days and has not switched it off. The function log shows how many were sent, or the reason it failed.
- A parent switches it off in the app: Parents → Parent's account → Weekly email.
- To stop it for everyone: add the variable `WEEKLY_EMAIL` with the value `off`.
- A family with no practice for 14 days gets no email.

## Monthly clean-up of old data
The privacy policy promises that old data is deleted. `netlify/functions/data-cleanup.js` does it on the 1st of each month at 03:00 (UTC); the time is in `netlify.toml`.
- It deletes: recorded answers and finished sets older than 12 months; messages older than 24 months; any account not used for 12 months, with its children and progress (never an account with a paid plan that is still running).
- Run `supabase/schema-6-cleanup-grant.sql` once in Supabase → SQL Editor. It gives the function permission, and deletes the answers recorded before 24 December 2026 from devices with no account.
- To try it: Netlify → Cloud compute → Functions → `data-cleanup` → **Run now**. The log shows counts only.
- To stop it: add the variable `CLEANUP` with the value `off`.

## Data protection
- The data protection impact assessment is a document in the owner's Claude project ("Data protection impact assessment: Maths 11+"). Review it once a year, and before any change to what data the app keeps.
- A child's answers leave the device only after a parent has signed in.
- The app loads nothing from other companies' servers: the two fonts are in `app/fonts` (SIL Open Font License, `app/fonts/OFL.txt`).
- A data protection complaint must be acknowledged within 30 days. The address is on the privacy page.

## Seeing which questions children miss
Supabase → Table editor → `hardest_questions` (or `qstats`). Reported questions come first, then the most missed. Each id (e.g. `PT12-07a`, `SK-frac-Y03b`) matches the review sheet.

## When you upload a new app version
Change `VERSION` at the top of `app/sw.js` (any new text) so installed phones pick up the update.

## Sign-in emails (set up 23 December 2026)
- Emails are sent by **Resend** from `no-reply@maths11plus.co.uk`. The domain's four DNS records are in Netlify → Domain management → DNS records (`resend._domainkey`, `rsend`, `send`, `_dmarc`). Resend → Settings → Integrations connects it to Supabase (Authentication → Emails → SMTP Settings); there is no key to copy.
- Supabase → Authentication → URL Configuration: Site URL and Redirect URL are both `https://maths11plus.co.uk/app/`.
- Supabase → Authentication → Emails → Templates: "Confirm sign up" and "Magic link" use our own text. The link is built by hand so that it always returns to the app, and the email also shows a 6-digit code:

```html
<h2>Maths 11+</h2>
<p>You asked to sign in to Maths 11+, online maths practice for the CSSE 11+ test in Essex.</p>
<p><a href="https://YOUR-PROJECT.supabase.co/auth/v1/verify?token={{ .TokenHash }}&type=magiclink&redirect_to={{ .SiteURL }}">Sign in to Maths 11+</a></p>
<p>Or type this code in the app: <b>{{ .Token }}</b></p>
<p>The link and the code work once. If you did not ask for them, you can ignore this email.</p>
<p>maths11plus.co.uk</p>
```

  In "Confirm sign up" the link has `type=signup` in place of `type=magiclink`. The code matters: some email systems open every link to scan it, which uses the link up before the parent presses it.
- Supabase → Authentication → Rate limits: emails per hour starts low (about 25 to 30). Raise it before telling many parents.

## Netlify credits
The free plan has 300 credits a month and each upload that goes live costs 15, so about 20 uploads a month. Collect changes into one upload. When the credits run out, uploads wait until the next billing month.

## Delete account (23 December 2026)
Parents → Parent's account → "Delete account" asks first, then removes the account (the email), the children, all progress, the saved answers and finished sets, and everything on that device. For the email, the answers and the finished sets to be removed too, run `supabase/schema-3-delete-own-rows.sql` once in Supabase → SQL Editor.

Note (23 December 2026): step 2 had not been applied to the live database (the table `attempts` was missing). `supabase/steps-2-and-3-together.sql` holds steps 2 and 3 in one script; run that one.
On the same evening "Delete account" was refused once. Two things were then done together, and it worked: these rights were given in the SQL Editor (`grant select, insert, update, delete on public.family to authenticated; grant select on public.access to authenticated;`), and the parent signed out and in again. They are now part of `supabase/steps-2-and-3-together.sql`. If the app ever says "The database did not allow this", run those two lines again.
