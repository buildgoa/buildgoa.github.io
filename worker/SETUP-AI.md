# Vina (the Vidyavana AI): switching it on

Vina's code is already on the website, but it stays hidden until these three things are set up.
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

## 2b. Safe daily counts (D1 database, free)
Without this step Vina still works, but questions sent at the very same moment can slip past the daily limit.
1. Cloudflare dashboard > Storage & Databases > D1 SQL Database > Create. Name it `vidya-mitra-counts`.
2. Open the worker > Settings > Bindings > Add > D1 database. Variable name `DB`, database `vidya-mitra-counts`. Deploy.
3. Nothing else to do: the worker makes its own table the first time it runs and clears counts older than two days.

## 3. Switch it on
Put the worker address in `config.js`: `ai: { name: 'Vina', url: 'https://vidya-mitra.<your-name>.workers.dev' }`,
then publish. The "Ask Vina" button appears on every page of the app.

## Limits built in
- Only signed-in families (after parent consent) can ask.
- 80 questions per family account per day (change DAILY at the top of the worker). Each question is counted before Vina answers, and given back if Vina could not answer. The monthly spend limit in the Anthropic console is the overall cost cap.
- Models, mixed: claude-sonnet-5-5 for homework photos, teacher mode and each account's first 3 questions of the day (about 1 rupee each); claude-haiku-5-5 for everything else (about 0.04 rupees each).
- Cloudflare's free plan allows about 1,000 questions a day across the site (one storage write per question). Beyond that, the Workers Paid plan (5 US dollars a month) lifts it.
- No chats are stored. Only today's question count per account is kept, and it is deleted after two days.

## Updating Vina's code later
When `worker/vidya-mitra.js` changes, open the worker in Cloudflare > Edit code, replace everything with the new file, and Deploy. The website files update by themselves.
