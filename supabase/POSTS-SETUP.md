# Blogs & news: one-time setup

The admin panel's **Blogs & news** screen needs four things set up once. Nothing secret ever goes into the website code: the keys live only in Supabase.

## 1. Database (2 minutes)
Supabase → **SQL Editor** → New query → paste all of `supabase/posts.sql` → **Run**. It should say "Success. No rows returned".

## 2. GitHub key (so Publish can create real pages)
1. GitHub → your photo → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. Name: `Amuwa admin publishing`. Expiration: 1 year (set a reminder to renew it).
3. Repository access: **Only select repositories** → `amuwawebsite`.
4. Permissions → Repository permissions → **Contents: Read and write**. Nothing else.
5. **Generate token** and copy it. You will paste it into Supabase in step 4. Don't send it to anyone.

## 3. Brevo (to email the newsletter)
1. Sign up free at brevo.com.
2. **Senders, domains & dedicated IPs → Domains → Add a domain**: `amuwa.com`. Brevo shows a few DNS records (TXT for verification, DKIM and DMARC). Add them where your domain's DNS is managed (sPanel → DNS Zone Editor, or your domain company), then click **Verify** in Brevo. It can take up to a few hours.
3. **Senders → Add a sender**: name `Amuwa Corporation`, email `newsletter@amuwa.com` (any address on amuwa.com).
4. **SMTP & API → API keys → Generate a new API key**. Copy it.

## 4. Supabase Edge Functions
Supabase → **Edge Functions**.
1. **Secrets** (Edge Functions → Secrets, or Project Settings → Edge Functions): add
   - `GITHUB_TOKEN` = the GitHub token from step 2
   - `BREVO_API_KEY` = the Brevo key from step 3
   - `NEWSLETTER_FROM_EMAIL` = `newsletter@amuwa.com`
   - Optional: `ALLOWED_ORIGINS` = `https://amuwa.com,https://www.amuwa.com` (add your Vercel test address too if you want to use the admin there)
2. **Deploy a new function → Via editor**: name `posts`, paste all of `supabase/functions/posts/index.ts`, **Deploy**. Keep **Verify JWT** on.
3. **Deploy a new function → Via editor**: name `newsletter-unsubscribe`, paste `supabase/functions/newsletter-unsubscribe/index.ts`, **Deploy**. Then open its settings and turn **Verify JWT** **off** (readers clicking Unsubscribe are not signed in).

## 5. Hosting picks up new pages
Publishing saves the new page to GitHub (`main`). sPanel → **Git Version Control** → your repo → set **Automatic Pull & Deploy** (Webhook or every 3 minutes) so new posts appear on amuwa.com by themselves. Without it, click **Pull** in sPanel after publishing.

## How it works
- **Save draft** keeps it in Supabase only (admins only).
- **Publish / Update website** builds the page from the live Blogs page design, adds its card to the Blogs, Newsletter, Documentation or Case Studies page and to `sitemap.xml`, all in one GitHub commit.
- **Unpublish** or **Delete** removes the page, the card and the sitemap entry the same way.
- **Newsletter**: after publishing, **Send a test to me**, then **Email subscribers**. Brevo's free plan sends 300 a day; the panel stops at 290 and continues the next day when you click again. Nobody gets the same issue twice, and unsubscribed readers are skipped.
- Because Publish writes to `main`, always fetch the latest `main` before making other changes to the site code.
