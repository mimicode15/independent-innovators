# Setup, testing and going live

## A. Clerk (needed before local testing)

1. Create an account and an application at https://dashboard.clerk.com.
2. Sign-in options: **Email** and password. Require email verification.
3. Turn **off** "Allow users to delete their accounts" (the app has its own
   delete button, which also removes their data).
4. API keys page: copy the Publishable key, the Secret key and the Frontend API
   URL.

`backend/.env` (keep your existing database and Groq lines):

```
CLERK_ISSUER=<Frontend API URL, starting with https://>
CLERK_SECRET_KEY=sk_test_...
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:8000
```

`frontend/.env.local`:

```
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
```

Never put a secret key in a `VITE_` variable.

## B. Local test checklist

- [ ] Sign up with your old email: your old page and admin role are still there
- [ ] Sign up with a new email: you are asked for username and age group
- [ ] Create a project with a logo, an idea, a blog post and a tracker
- [ ] A `t.me` link and a romantic post are both rejected
- [ ] Invite-only club: a different age group cannot join
- [ ] Posting is closed until the club has 3 members
- [ ] Report something, then resolve it on the Admin page
- [ ] Delete a test account from My account
- [ ] Narrow the browser to phone width and visit each page

## C. Going live

You need a **domain you own**: Clerk's production mode does not work on a free
`onrender.com` address. A subdomain of a domain you already have works.

1. **Database (Neon, https://neon.tech):** create a PostgreSQL 16 project and
   copy the direct (not pooled) connection string.
2. **Images (Cloudflare R2):** create a bucket, enable a public custom domain
   for it, and create an API token with Object Read & Write on that bucket only.
3. **Hosting (Render, https://render.com):** New > Web Service > your GitHub
   repository. Runtime: Docker. Health check path: `/api/health`. One instance
   (the rate limiter keeps its counts in memory).
4. Add these environment variables in Render:
   `DATABASE_URL`, `GROQ_API_KEY`, `MODERATION_MODEL`, `CLERK_ISSUER`,
   `CLERK_SECRET_KEY`, `VITE_CLERK_PUBLISHABLE_KEY`, `R2_ACCOUNT_ID`,
   `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_URL`,
   `ALLOWED_ORIGINS=https://your.domain`, `PRODUCTION=true`.
5. Add your domain in Render, then create the Clerk **production** instance for
   it, add the DNS records Clerk shows, and swap in the `live` keys and URL.
6. **Webhook:** Clerk dashboard > Webhooks > add
   `https://your.domain/api/webhooks/clerk` with `user.updated` and
   `user.deleted`. Put the signing secret in `CLERK_WEBHOOK_SECRET`.
7. Sign up on the live site, then in Render's shell (or locally with
   `DATABASE_URL` set to the Neon string) run
   `python -m scripts.make_admin you@example.com`.

Images already in your local `uploads/` folder are not copied to R2.

## D. Before inviting members

- [ ] Repeat the checklist in section B on the live site
- [ ] Back up: `sh scripts/backup.sh "<Neon connection string>"`, weekly
- [ ] Publish a privacy policy and terms, and get advice on the rules for
      members under 18 where they live
- [ ] Check reports daily: **uploaded images are not checked automatically**

## Security notes

- Sign-in, password reset, email verification and bot protection: Clerk
- The API accepts only signed tokens sent in a header, from allowed origins
- No cross-origin access is enabled (the website and API share one address)
- Every change checks ownership on the server; admin routes check the role
- Row-level security is not used: only the API connects to the database
