# Deploy AyuuCode Studio to Vercel + Connect J.A.R.V.I.S. Mark VII

## Step 1 — Push to GitHub (1 Minute)
```powershell
Set-Location "C:\Users\Ayush kumar\ayuucode-studio"
git init
git add .
git commit -m "Initial AyuuCode Studio launch"
# Create a new repo on github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/ayuucode-studio.git
git branch -M main
git push -u origin main
```

## Step 2 — Import on Vercel & Set Environment Variables
1. Go to [vercel.com/new](https://vercel.com/new) and import your `ayuucode-studio` repo.
2. Add these Environment Variables before clicking **Deploy**:
   - `NEXT_PUBLIC_SITE_URL`: your production URL (e.g. `https://ayuucode-studio.vercel.app`)
   - `WEB3FORMS_ACCESS_KEY`: get a free key in 15 seconds at [web3forms.com](https://web3forms.com) with your email
   - `JARVIS_BRIDGE_SECRET`: copy the exact value of `STUDIO_BRIDGE_SECRET` from `C:\Users\Ayush kumar\Jarvis-UI\.env`
   - `JARVIS_WEBHOOK_URL`: leave blank initially, or set `https://YOUR_TUNNEL.trycloudflare.com/api/studio/booking`

## Step 3 — Live J.A.R.V.I.S. Webhook Sync (Optional Real-Time Voice Alerts)
When you want live HUD cards + voice announcements on your laptop whenever a visitor books online:
```powershell
cloudflared tunnel --url http://127.0.0.1:8000
```
Copy the generated `https://*.trycloudflare.com` URL and set Vercel's `JARVIS_WEBHOOK_URL` to:
`https://YOUR_GENERATED_URL.trycloudflare.com/api/studio/booking`

Security guarantees:
- Your public site only ever talks to `POST /api/studio/booking` signed with `X-Studio-Secret`.
- Visitors NEVER have access to `/api/command` or any local system routes.
- Even when your laptop or tunnel is offline, Web3Forms still delivers every booking to your inbox.
