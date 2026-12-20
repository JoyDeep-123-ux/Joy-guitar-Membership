# Joy's Guitar Lessons — Student Membership System

A complete, online-ready website where students create their own login,
pay **₹200/month** using Joy's personal PhonePe QR code, send payment proof,
and Joy approves them. Approved students can watch all **30 lesson videos**
(10 minutes each, Hindi voiceover with arrows) for **one calendar month**.
When the month ends, videos **lock automatically** until the student renews.

Works on **Android phones, iPhone (Safari), tablets and laptops** — the
layout is mobile-first, buttons are touch-friendly, and videos play inline
on iOS.

## How the lock works (important)

- Lesson videos are stored in a **private** Supabase storage bucket. There is
  no public video link to share.
- Every time a student opens a lesson, the **server** checks: is this student
  logged in, is their membership `active`, and is the expiry date still in
  the future? Only then does it create a **30-minute signed video URL**.
- Expired, revoked, pending and non-member students never receive a playable
  URL — the lock is enforced on the server, not just hidden on the page.
- Students cannot approve or extend themselves: membership writes happen only
  in admin server actions after checking Joy's admin role, and database
  row-level security (RLS) backs this up. Admin actions are recorded in an
  audit log.
- **5-minute QR window:** when a student taps “Start payment”, the website
  shows Joy's QR with a 5:00 countdown and records the session start/expiry.
  After 5 minutes the QR is hidden and proof submission is refused; the
  student must start a fresh session. Joy's admin page shows the QR window
  and whether proof was submitted within it.
  **Honest limitation:** a personal static bank QR cannot be made to expire
  inside the banking/UPI system itself — anyone who saved the QR image could
  still pay it later. The 5-minute limit is enforced by this website's
  session and by Joy checking the window before approving. Students are told
  to check the name/amount in their UPI app before paying.

## Tech stack

- **Next.js (App Router, TypeScript)** — website + server actions/API routes
- **Supabase** — email/password auth (with email confirmation + password
  reset), Postgres database with RLS, private file storage
- **Vercel** — hosting (free tier is enough to start)

## Put it online — step by step (for Joy)

You will create two free accounts in your own name. Never share your
passwords or secret keys with anyone in chat.

### 1. Create the Supabase project (database + logins + video storage)
1. Go to <https://supabase.com> → **Start your project** → sign up.
2. **New project**: name it `joy-guitar-lessons`, choose a strong database
   password (save it somewhere safe), region **Mumbai (ap-south-1)** if offered.
3. Wait for the project to finish creating.

### 2. Create the tables
1. In Supabase, open **SQL Editor → New query**.
2. Open `supabase/migrations/001_init.sql` from this folder, copy everything,
   paste it in, and click **Run**. This creates the tables, security policies
   and the two private storage buckets (`lesson-videos`, `payment-proofs`).
3. Repeat with `supabase/migrations/002_seed_lessons.sql` to add the 30 lessons.

### 3. Set auth email settings
1. Supabase → **Authentication → URL Configuration**: set **Site URL** to your
   final website address (you will get it from Vercel in step 5; you can come
   back and update it), and add `https://YOUR-SITE.vercel.app/auth/callback`
   to **Redirect URLs**.
2. Keep **Confirm email** ON (Authentication → Providers → Email) so students
   verify their email. Note: Supabase's built-in email sender has low free
   limits; for many students, connect a custom SMTP sender later.

### 4. Get your keys
Supabase → **Project Settings → API**: copy the **Project URL**, the **anon
public** key, and the **service_role** key. The service_role key is secret —
it only goes into Vercel's environment variables, never into code or chat.

### 5. Deploy on Vercel
1. Put this folder in a GitHub repository (or use Vercel's upload/`vercel`
   CLI). Then go to <https://vercel.com> → **Add New → Project** → import it.
2. In **Environment Variables**, add everything from `.env.example` with your
   real values:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_SITE_URL` (your Vercel URL, e.g. `https://joy-guitar.vercel.app`)
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` (already set to Joy's business number)
3. Click **Deploy**. When it finishes, go back to Supabase step 3 and make
   sure the Site URL / Redirect URL match your real Vercel address exactly.

### 6. Create Joy's admin account
1. Open your deployed website → **Sign up** with Joy's email and a password.
2. Confirm the email, then in Supabase → **SQL Editor**, run (with Joy's email):
   ```sql
   update public.profiles set role = 'admin' where email = 'JOY-EMAIL-HERE';
   ```
3. Log in on the website and open **Admin** — you should see pending
   approvals and the student list.

### 7. Upload the lesson videos
1. Supabase → **Storage → lesson-videos** (private bucket).
2. Upload each video with exactly these names: `lesson-01.mp4`,
   `lesson-02.mp4`, … `lesson-30.mp4`.
   Lesson 1 Hindi video already exists in the project files; rename a copy to
   `lesson-01.mp4` for upload. Add Lessons 2–30 as they are finished — no code
   change needed, just upload the correctly named file. To replace a lesson,
   upload the new file over the old name.
3. **Free-tier note:** Supabase's free plan includes about 1 GB of storage and
   limited bandwidth. Thirty 10-minute videos may exceed that (Lesson 1 alone
   is ~18 MB; 30 similar videos ≈ 540 MB, plus student viewing bandwidth).
   If you outgrow the free tier, upgrade Supabase or move videos to a
   dedicated video host and point `lessons.video_path` at it — ask your
   developer/Muse before paying for anything.

### 8. Test the full flow (do this before inviting students)
1. In a private/incognito window, sign up as a test student, confirm email,
   log in, and confirm lessons show **locked**.
2. Go to **Join**, start the 5-minute QR session, check the countdown, and
   submit a test screenshot/UTR within the window.
3. As Joy (admin), open **Admin**, view the screenshot, click
   **Approve 1 month**.
4. As the test student, open Lesson 1 — the video should play. Check on an
   Android phone, an iPhone (Safari) and a laptop.
5. In Admin, **Revoke** the test student and confirm the video locks again.
   Also test that an expired membership locks (Admin → extend/revoke, or wait
   for a test expiry date to pass).

## Everyday use for Joy

- **Approve a student:** Admin → check screenshot/UTR + 5-minute window →
  **Approve 1 month**. Membership runs one calendar month from approval.
- **Renewal:** expired students pay again the same way; approving starts a
  fresh month from the approval date.
- **Extend manually:** Admin → student list → **Extend 1 month**.
- **Remove access:** Admin → **Revoke** (videos lock immediately).
- **Change QR code:** replace `public/phonepe-qr.jpg` and redeploy.
- **Change price:** the ₹200 price is in `lib/lessons.ts`
  (`MEMBERSHIP_PRICE_INR`), the database check `amount_paise = 20000`, and
  the join-page copy — change all together.

## Local development

```bash
npm install
cp .env.example .env.local   # fill in your own Supabase values
npm run dev
npm run typecheck
npm test
npm run build
```

The site builds and the public pages render even before Supabase keys are
added (a “Setup needed” banner appears); logins, approvals and video playback
switch on once real keys are provided.

## Project structure

- `app/` — pages (landing, lessons, join, dashboard, admin), auth pages,
  API routes for payment sessions/requests, server actions for admin
- `components/` — auth form, QR payment session with 5-minute countdown,
  payment proof form
- `lib/` — lesson catalogue seed, membership/expiry logic, Supabase clients,
  server-side auth/admin checks
- `supabase/migrations/` — database schema + RLS + storage buckets, lesson seed
- `public/phonepe-qr.jpg` — Joy's PhonePe QR (shown only inside the
  5-minute payment session)
- `tests/` — membership expiry/lock logic tests
