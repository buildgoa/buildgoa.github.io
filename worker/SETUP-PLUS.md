# Switching on Vidya Plus (paid upgrade)

Everything is built and tested; it stays hidden until these steps are done.
Vidya keeps working exactly as before until then.

## 1. Razorpay (Sidhesh)
1. Finish KYC for Brahmi Global Services in the Razorpay dashboard. Website: https://vidyavanagurukul.in
   (Terms, Privacy, Refund policy and Contact us pages are already live.)
2. Settings → API Keys → Generate **Live** keys. Keep the Key Secret private (never send it in a chat).
3. Settings → Webhooks → Add webhook
   - URL: `https://vidya.vidyavana.workers.dev/pay/hook`
   - Secret: any long password you choose
   - Events: `payment.captured`, `order.paid`

## 2. Cloudflare Worker "vidya" (Settings → Variables and Secrets)
| Name | Type | Value |
|---|---|---|
| RAZORPAY_KEY_ID | Secret | Key Id (rzp_live_…) |
| RAZORPAY_KEY_SECRET | Secret | Key Secret |
| RAZORPAY_WEBHOOK_SECRET | Secret | the webhook secret from step 1.3 |
| PLUS_MONTH_PAISE | Text | e.g. 19900 for ₹199 (GST included) |
| PLUS_YEAR_PAISE | Text | e.g. 199900 for ₹1,999 (leave out for no yearly plan) |

Then deploy the latest `worker/vidya-mitra.js` from the repo.

## 3. Website
- In `config.js` set `plus: true`, bump `config.js?v=` in the pages, publish.
- Add to the privacy notice: Plus members' end date and Razorpay payment IDs are kept to run the pass; card and bank details are handled only by Razorpay.

## What members get
- Stronger model for every answer, 150 questions a day (free: 50), longer answers.
- One-time pass (30 or 365 days), no auto-renewal; paying again extends the end date.
- Payments are confirmed twice-safe: by the browser and by the Razorpay webhook, credited only once.

## Test first
Use Razorpay **Test** keys (rzp_test_…) and a test card before switching to Live keys.
