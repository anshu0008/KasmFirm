# Supabase Edge Functions

Deploy:

```sh
supabase functions deploy newsletter-broadcast
supabase functions deploy newsletter-test
supabase functions deploy unsubscribe --no-verify-jwt
```

Set secrets:

```sh
supabase secrets set RESEND_API_KEY=re_xxx
supabase secrets set RESEND_FROM_EMAIL="KASM & Co. <newsletter@kasmco.in>"
supabase secrets set PUBLIC_SITE_URL=https://kasmco.in
supabase secrets set ALLOWED_ORIGIN=https://kasmco.in
```

`SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` are supplied by the Supabase runtime. Broadcast and test functions require a valid user JWT and verify server-side permissions. Unsubscribe is public but requires the subscriber's unguessable UUID token.

For local development, use `supabase functions serve` with a local secrets file that is excluded from git.
