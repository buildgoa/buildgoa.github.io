# Vidya Mitra: switching on the AI study friend

Vidya Mitra's code is already on the website, but it stays hidden until these three things are set up.
The AI's secret key is kept on Cloudflare, never in the website code.

## 1. Anthropic API account (the AI engine)
1. Go to https://platform.claude.com and sign up with vidyavana.gurukul@gmail.com.
   This is separate from a Claude chat subscription.
2. Billing: add a payment card and buy a small amount of credit (for example 10 US dollars).
3. Limits: set a monthly spend limit (for example 10 US dollars), so there are never surprise bills.
4. API keys: create a key named "vidya-mitra". Copy it and keep it private. Never send it by chat or email.

## 2. Cloudflare Worker (the small server that holds the key)
1. Sign up free at https://dash.cloudflare.com.
2. Workers & Pages > Create > Worker. Name it `vidya-mitra` and deploy the starter.
3. Edit code: replace everything with the contents of `worker/vidya-mitra.js`, then Deploy.
4. Storage & Databases > KV > Create a namespace named `vidya-mitra-counts`.
5. Back in the worker: Settings > Bindings > Add > KV namespace. Variable name `VM`, namespace `vidya-mitra-counts`.
6. Settings > Variables and Secrets > Add > Type: Secret. Name `ANTHROPIC_API_KEY`, value: paste the key from step 1. Deploy.
7. Copy the worker address, which looks like `https://vidya-mitra.<your-name>.workers.dev`.

## 3. Switch it on
Put the worker address in `config.js`: `ai: { name: 'Vidya Mitra', url: 'https://vidya-mitra.<your-name>.workers.dev' }`,
then publish. The "Ask Vidya Mitra" button appears on every page of the app.

## Limits built in
- Only signed-in families (after parent consent) can ask.
- 50 questions per account per day, and at most 900 for the whole site per day (change DAILY and SITE_DAILY at the top of the worker).
- Model: claude-haiku-5-5, about 0.04 rupees per question.
- No chats are stored. Only today's question count per account is kept, and it is deleted after two days.
