/* Mind the Gap 11+ site settings. The publishable key is safe here: the database rules stop anyone seeing another family's data.
   Never put the Supabase secret (service_role) key or the Stripe secret key in this file. */
window.MTG_CONFIG = {
  supabaseUrl: "https://almjdzbrxbfhyeudnbtj.supabase.co",
  supabaseKey: "sb_publishable_DqTGeVQQUo7bukAPUXBVyQ_fyDJJWxz",
  paywall: false,      /* switch to true once the Stripe links below are filled in and tested */
  payMonthly: "",      /* Stripe payment link for £6 a month */
  payOneoff: ""        /* Stripe payment link for £39 until the test */
};
