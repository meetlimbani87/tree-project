# Tree Design — Vercel Email Setup

## Why the old server.js didn't work on Vercel

Vercel is **serverless** — it can't run a persistent Express process.
Every request is handled by an isolated function that spins up, runs, and stops.
The fix is to convert each endpoint into a **Vercel Serverless Function** inside the `api/` folder.
Vercel automatically routes `https://your-app.vercel.app/api/test-smtp` to `api/test-smtp.js`.

---

## Files added / changed

```
api/
  _mailer.js            ← shared: transporter, OTP helpers, email templates
  test-smtp.js          ← POST /api/test-smtp
  send-inquiry.js       ← POST /api/send-inquiry
  verify-email.js       ← POST /api/verify-email
  send-status-update.js ← POST /api/send-status-update
  send-date-update.js   ← POST /api/send-date-update
  send-password-reset.js← POST /api/send-password-reset
  verify-reset-token.js ← POST /api/verify-reset-token

vercel.json             ← routes SPA + configures Node 20 runtime
package.json            ← nodemailer moved to dependencies; viteSingleFile removed
vite.config.ts          ← viteSingleFile removed (it broke Vercel SPA routing)
```

> **Important:** `vite-plugin-singlefile` bundles everything into one HTML file,
> which means Vercel serves that one file for every route — including `/api/*`.
> This is why the API calls were being denied. It's been removed.

---

## Deploy to Vercel

### 1. Push the updated files to GitHub

Make sure these files are committed:
- `api/` folder (all 8 files)
- `vercel.json`
- `package.json` (updated)
- `vite.config.ts` (updated)

### 2. Vercel will auto-detect and deploy

Vercel reads `vercel.json` and:
- Runs `npm run build` → outputs `dist/`
- Deploys `api/*.js` as serverless functions on Node 20
- Routes all non-API paths to `index.html` (SPA support)

### 3. Configure SMTP in the Admin Panel

Once deployed, go to your live site → Admin Dashboard → **Email Setup**:

| Field | Value |
|---|---|
| SMTP Host | `smtp.gmail.com` |
| Port | `587` |
| Email Address | `yourmail@gmail.com` |
| App Password | 16-char code from Google App Passwords |
| From Name | `Tree Design Studio` |
| Admin Email | The address that receives inquiries & OTPs |

**Gmail App Password steps:**
1. Google Account → Security → 2-Step Verification (enable it)
2. Google Account → Security → App Passwords
3. Select app: "Mail" → Generate
4. Copy the 16-character code — use it as the password above

Click **Test Connection** — you should see a green toast.
Click **Save Config** — settings persist in `localStorage`.

---

## Local development with Vercel functions

To test the API functions locally (instead of the old `node server.js`):

```bash
npm install -g vercel      # install Vercel CLI once
vercel dev                  # starts frontend + API functions together on :3000
```

The Vite proxy in `vite.config.ts` already forwards `/api` to `:3000`.

If you prefer to keep using `npm run dev`, you can temporarily restore `server.js`
for local testing — but **never deploy it to Vercel**.

---

## How the stateless OTP works

The old `server.js` stored OTPs in a `Map()` in memory.
Vercel functions are **stateless** — memory resets between every call.

The new approach encodes the OTP + expiry into a signed token (HMAC-SHA256):

```
token = base64url({ otp, expiry }) + "." + HMAC_SHA256(payload, secret)
```

- `send-password-reset` generates the OTP, emails it, returns the token to the browser
- `verify-reset-token` receives `{ token, otp }`, verifies the HMAC, checks expiry, compares OTP
- No database or server memory needed

The signing secret defaults to a hardcoded string. For extra security, set an
environment variable in Vercel:

```
OTP_SECRET = any-long-random-string-you-choose
```

Go to Vercel Dashboard → Your Project → Settings → Environment Variables → Add `OTP_SECRET`.
