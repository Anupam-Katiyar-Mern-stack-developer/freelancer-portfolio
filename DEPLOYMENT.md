# First-Time Deployment Guide

This guide uses:
- Frontend: Netlify
- Backend: Render
- Database: PostgreSQL
- Images: Cloudflare R2 (optional)
- Email: Gmail App Password
- Payments: Razorpay

## A. Before deployment

Create accounts for:
1. GitHub
2. PostgreSQL
3. Render
4. Netlify
5. Razorpay
6. Cloudflare (if using R2)

Push the root project to a private GitHub repository.

---

## B. PostgreSQL

1. Provision a PostgreSQL database accessible to the backend.
2. Set `DATABASE_URL` to its connection URL in the backend environment, or configure `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD` and `PGDATABASE`.
3. Follow the provider requirements for TLS and network access.
4. Initialize tables with `npm run db:init`. For an existing MongoDB import, follow the README import steps before initialization.

---

## C. Deploy backend on Render

Create a new **Web Service** from the GitHub repository.

Settings:
```text
Root Directory: server
Build Command: npm install
Start Command: npm start
```

Add all variables from `server/.env.example`.

Initially set:
```env
FRONTEND_URL=https://TEMP-FRONTEND.netlify.app
ALLOWED_ORIGINS=https://TEMP-FRONTEND.netlify.app
```

You can update these after Netlify gives the final URL.

Test:
```text
https://YOUR-RENDER-URL.onrender.com/api/health
```

Expected response includes `"ok": true`.

---

## D. Deploy frontend on Netlify

Create a new Netlify site from the same GitHub repository.

Settings:
```text
Base directory: client
Build command: npm run build
Publish directory: client/dist (Netlify UI may resolve this relative to base as `dist`)
```

Environment variable:
```env
VITE_API_URL=https://YOUR-RENDER-URL.onrender.com/api
```

The included `client/netlify.toml` adds SPA routing fallback so `/projects/...`, `/admin/...`, and private client links work on refresh.

After Netlify deploys, copy the final frontend URL and update Render:
```env
FRONTEND_URL=https://YOUR-SITE.netlify.app
ALLOWED_ORIGINS=https://YOUR-SITE.netlify.app
BRAND_LOGO_URL=https://YOUR-SITE.netlify.app/anukode-logo.png
```

Redeploy/restart the Render service.

---

## E. Gmail emails

Set on Render:
```env
GMAIL_USER=...
GMAIL_APP_PASSWORD=...
OWNER_EMAIL=...
MAIL_FROM_NAME=Anukode Studio
```

Send a test onboarding invitation from Admin → Clients.

---

## F. Razorpay

Start with Razorpay Test Mode.

Set on Render:
```env
RAZORPAY_KEY_ID=...
RAZORPAY_KEY_SECRET=...
RAZORPAY_CURRENCY=INR
RAZORPAY_WEBHOOK_SECRET=...
```

Create a Razorpay webhook pointing to:
```text
https://YOUR-RENDER-URL.onrender.com/api/webhooks/razorpay
```

Subscribe to:
```text
payment.captured
```

Create a ₹1 or test-mode payment link from a test client and verify that Admin → Payments changes to `paid`.

---

## G. Cloudflare R2

If you want project image uploads from admin:

1. Create an R2 bucket.
2. Create R2 API credentials.
3. Connect a public custom domain to the bucket, or use an appropriate public URL for development.
4. Add the R2 variables to Render.
5. In Admin → Projects, use the cover-image upload field.

---

## H. Custom domain

Later, connect your portfolio domain to Netlify.

Example:
```text
anukodestudio.com → Netlify frontend
```

The Render API can stay on its Render domain initially, or later use:
```text
api.anukodestudio.com → Render
```

After domain changes, update:
```env
FRONTEND_URL
ALLOWED_ORIGINS
BRAND_LOGO_URL
VITE_API_URL
```

---

## I. Launch checklist

- [ ] Admin password changed from temporary value
- [ ] Strong JWT secret
- [ ] Correct CORS origin
- [ ] Gmail email test passed
- [ ] Requirement form test passed
- [ ] Client + owner emails received
- [ ] Razorpay test payment verified
- [ ] Razorpay webhook verified
- [ ] Testimonial link test passed
- [ ] Testimonials require approval
- [ ] Projects/services/tech stack editable from admin
- [ ] Mobile public pages checked
- [ ] Mobile admin navigation checked
- [ ] Terms/privacy text added before collecting real client data
- [ ] Razorpay live keys added only when ready to accept real payments
