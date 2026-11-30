# 🐾 CareTag

QR collar tags for community animals. Anyone who finds a tagged animal hurt can scan the
collar, call its caretakers and send them the location.

**Live site:** https://mnmanishnegi.github.io/CareTag/

## Connect the database (once, free)

Until this is done the site runs in **demo mode**: data stays in one browser, so real collar
tags will not work.

1. Create a project at [supabase.com](https://supabase.com). Choose the Mumbai region if you
   are in India.
2. Open **SQL Editor**, paste all of [`supabase/schema.sql`](supabase/schema.sql) and press **Run**.
3. Open **Authentication → URL Configuration** and set **Site URL** to
   `https://mnmanishnegi.github.io/CareTag/dashboard/`.
   Add the same address under **Redirect URLs**.
4. Supabase's built-in email sender is heavily limited. For a small group, turn off
   **Confirm email** under **Authentication → Sign In / Providers → Email**. For public use,
   keep it on and set up your own SMTP sender.
5. Copy the **Project URL** and the **publishable (anon)** key from **Project Settings**.
6. In this GitHub repository open **Settings → Secrets and variables → Actions → Variables**
   and add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
7. Open **Actions → Deploy website → Run workflow**.

The publishable key is meant to be public. **Never** use the secret / `service_role` key here.

## Run on your computer

```bash
npm install
npm run dev      # http://localhost:3000
npm test
```

To use the database locally, copy `.env.example` to `.env.local` and fill it in.

## Before printing real tags

- The database is connected and the demo banner is gone.
- You have decided on the web address. Tags contain it, so changing the domain or renaming
  the repository breaks tags already on collars.
- You scanned the tag with two or three phones.

## Privacy

Anyone who scans a tag (or has its link) can see that animal's caretaker names and numbers.
Get each person's consent. Nobody can list all animals or all numbers. Pause or delete a tag
to hide it.

## Built with

Next.js (static export) · Supabase · GitHub Pages
