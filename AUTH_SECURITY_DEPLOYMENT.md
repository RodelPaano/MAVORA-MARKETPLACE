# Expo authentication security deployment checklist

This checklist covers the Expo auth flows and `supabase/functions/delete-account`.
It does not deploy or configure a live Supabase project.

## Before release

- [ ] In Supabase **Authentication → URL Configuration**, set the production Site URL and allow the app callback URLs used by this build, including `expoversion://verify-email` and `expoversion://reset-password`. Add the exact HTTPS callback URLs for the deployed web app and any Expo development client URLs used for testing; do not use broad wildcard redirects in production.
- [ ] In **Authentication → Providers → Email**, enable email confirmation, configure a production SMTP provider, set the minimum password length to at least 12, and enable the desired password strength rules.
- [ ] Enable secure email changes / confirmation of the new address in **Authentication → Settings**. Verify that email-change confirmation links return to `/verify-email` with the `email_change` token type.
- [ ] Set server-side Auth request and email-send limits under **Authentication → Rate Limits**. Configure CAPTCHA/Turnstile for public sign-up and password-reset flows where supported. Client cooldowns are UX only, not enforcement.
- [ ] In **Authentication → MFA**, enable TOTP factors. Decide the project-wide assurance policy. Enrollment UI alone does not enforce MFA; require `aal2` in RLS policies and security-sensitive RPCs, and define an explicit MFA requirement for administrator and seller accounts.
- [ ] Review all existing RLS policies and `SECURITY DEFINER` RPCs before enforcing `aal2`; test customer, seller, and administrator workflows. Do not rely on the client-side MFA challenge route as authorization.
- [ ] Database migration step for this feature: **none**. Verify that the target has `profiles(id, role, full_name, phone_number, avatar_url)` and the `orders.customer_id ... ON DELETE RESTRICT` relationship. If existing repository migrations are pending, deploy them through the project's approved, staging-tested migration workflow; do not replay the full master SQL against a populated project. Verify RLS behavior before production.

## Deploy the account deactivation function

- [ ] Use a staging project first. From `expo_version`, securely configure the Supabase CLI for the intended project and deploy:

  ```powershell
  supabase functions deploy delete-account --project-ref <staging-project-ref>
  ```

- [ ] Confirm the deployed function is configured with JWT verification (`supabase/config.toml` sets `verify_jwt = true`) and that the platform provides `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to Edge Functions. Never put the service-role key in the Expo app, a public environment variable, or source control.
- [ ] Ensure the production app uses the intended Supabase URL and public anon key. Do not pass a user ID to the function; it derives identity from a verified bearer token and rejects auth older than five minutes.
- [ ] Add suitable edge/API rate limiting and alerting for repeated deactivation attempts. The endpoint must remain authenticated and require recent password reauthentication; consider operational handling for administrator accounts separately.

## Verify in staging

- [ ] Reset-password requests return the same user-facing confirmation for existing and unknown email addresses. Confirm recovery links open the Expo route and expired/invalid tokens fail safely.
- [ ] Confirm sign-up verification and email-change verification callbacks reach `/verify-email`; verify incorrect and expired tokens do not authenticate the user.
- [ ] Change-password rejects mismatched confirmations and incorrect current passwords. Change-email requires reauthentication and remains pending until Supabase email confirmation completes.
- [ ] Enroll TOTP, verify it before marking MFA enabled, and test the sign-in challenge with a verified factor. Confirm sensitive RLS/RPC operations reject sessions below the required assurance level.
- [ ] Verify local sign-out affects only the current device and global sign-out revokes other sessions.
- [ ] For account deactivation, verify a stale-auth token is rejected; a recent reauthentication succeeds; profile name, phone, avatar, and auth email/metadata are anonymized; the auth account is banned; sessions are revoked; and related orders/payment history remain intact. Verify administrator accounts are rejected with an actionable message.
- [ ] Confirm support/privacy operations understand that this flow retains the Supabase Auth tombstone and required records; it is not immediate hard deletion. Handle any additional retention or erasure obligations through the approved operational process.
