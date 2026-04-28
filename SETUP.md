# Tree Design — Email Migration & Feature Guide

## What Changed

| Feature | Before | After |
|---|---|---|
| Email provider | EmailJS (browser SDK) | Nodemailer (Express server) |
| Email verification | Not checked | Confirmed via actual delivery |
| Inquiry name/email | User-editable | **Locked to registered profile** |
| Password change | No auth required | **Two methods — current PW or email OTP** |
| SMTP config | EmailJS keys | Your own SMTP credentials |

---

## 1. Install Dependencies

### Frontend (same folder as `package.json`)
```bash
npm install
npm install concurrently --save-dev   # lets you start both servers with one command
```

### Backend / Email Server
```bash
npm install express nodemailer cors
```

> **Note:** `@emailjs/browser` is no longer used — you can remove it:
> ```bash
> npm uninstall @emailjs/browser
> ```

---

## 2. File Changes — What to Replace

Copy every file from this archive into your project, replacing the originals:

```
server.js                          ← NEW — Express + Nodemailer backend
vite.config.ts                     ← Updated — adds /api proxy
package.json                       ← Updated — new scripts + deps listed
src/utils/emailApi.ts              ← NEW — all API calls to the backend
src/context/AuthContext.tsx        ← Updated — dual password change methods
src/pages/AdminDashboard.tsx       ← Updated — SMTP config + dual password UI
src/pages/GetQuote.tsx             ← Updated — locked fields + Nodemailer
src/pages/Auth.tsx                 ← Updated — email verification on signup
```

---

## 3. Run the Project

```bash
# Start both servers at once (recommended)
npm run dev:all

# Or start them separately in two terminals:
node server.js        # terminal 1 — email server on :3001
npm run dev           # terminal 2 — Vite on :5173
```

---

## 4. Configure SMTP in the Admin Panel

1. Log in as admin (`admin` / `admin123`)
2. Click **Email Setup** in the top bar
3. Fill in your SMTP details (see Gmail guide below)
4. Click **Test Connection** — wait for the green toast
5. Click **Save Config**

### Gmail App Password (recommended)
1. Enable 2-Step Verification on your Google Account
2. Go to **Google Account → Security → App Passwords**
3. Create an App Password for "Mail" → copy the 16-character code
4. Use these settings:

| Field | Value |
|---|---|
| SMTP Host | `smtp.gmail.com` |
| Port | `587` |
| Email Address | `yourmail@gmail.com` |
| App Password | *(the 16-char code)* |
| Admin Email | The address that receives inquiries & OTPs |

---

## 5. Feature Details

### Email Verification
- On **signup**, a welcome email is sent to the new user's address.
- If delivery succeeds → the email is stored as **verified** in `localStorage`.
- On the **GetQuote** form, verified emails show a green ✓ badge.
- When a customer submits an inquiry and the confirmation email is delivered, their email is also marked verified automatically.

### Locked Inquiry Fields (GetQuote)
- When a user is **logged in**, the **Full Name** and **Email** fields are read-only and pre-filled from their registered profile.
- A lock icon and a notice make this clear.
- Guest users (not logged in) can still type freely.

### Password Change — Two Methods

**Method 1 — Current Password**
Enter your existing password, then choose a new one. Instant, no email needed.

**Method 2 — Email OTP**
1. Click **Email Setup** and make sure your SMTP is configured with an Admin Email.
2. Open **Settings → Email OTP** tab.
3. Click **Send OTP to Admin Email** — a 6-digit code is emailed to the admin address.
4. Enter the OTP (valid for 10 minutes), set a new password, and confirm.

> The OTP is one-time use and expires server-side — it cannot be reused.

---

## 6. Architecture Overview

```
Browser (React/Vite :5173)
    │
    │  /api/*  (proxied by Vite)
    ▼
Express Server (:3001)  ←  server.js
    │
    │  SMTP
    ▼
Gmail / SMTP provider
```

All email calls go through `/api` endpoints. The Vite dev proxy forwards them to the Express server on port 3001. In production, run both on the same host and configure a reverse proxy (nginx/Caddy) to route `/api` to the Express server.

---

## 7. API Endpoints Reference

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/test-smtp` | Verify SMTP credentials |
| POST | `/api/send-inquiry` | Send admin notification + customer confirmation |
| POST | `/api/verify-email` | Send welcome/verification email to a new user |
| POST | `/api/send-password-reset` | Generate & email a 6-digit OTP |
| POST | `/api/verify-reset-token` | Validate OTP + token pair |

---

## 8. Production Deployment

1. Build the frontend: `npm run build`
2. Serve `dist/` with any static host
3. Run `node server.js` on your server (use PM2 for process management)
4. Point your reverse proxy so `/api/*` routes to port 3001

```nginx
# nginx example
location /api/ {
    proxy_pass http://localhost:3001;
    proxy_set_header Host $host;
}
```
