# Vidyavana project notebook

The working notes for building vidyavanagurukul.in. Read this first when starting a new chat about the website.
This file is public (the repo is public), so it holds no passwords, keys, bank details or private plans.

Last updated: 22 Dec 2026

## 1. What the site is

- **Vidyavana Online Gurukul**: free Indian knowledge for every age. Display name "Vidyavana", pronounced "Vidyavan" (both spellings should lead here).
- Sections: Today (shloka, riddle, matchstick puzzle of the day), Gita Path (18 chapters), Stories, 15 subjects (8 parts each, with video and quiz), the 12-minute riddle test that finds your kula, and **Vina**, the Vidyavana AI.
- Co-founders: Shri Chetan Salelkar and Sidhesh R. Kholkar. Operated by Brahmi Global Services, Margao, Goa (handles payments).
- Contact: contact@vidyavanagurukul.in.

## 2. Where everything lives

| Part | Where |
|---|---|
| Website code | GitHub repo `buildgoa/buildgoa.github.io`, published by GitHub Pages. Push to `main` = live in about a minute. |
| Domain | vidyavanagurukul.in. **Auto-renew stays OFF.** |
| Sign-in and saved data | Firebase project `vidyavana-26f8e` (free Spark plan), admin account vidyavana.gurukul@gmail.com (2-step verification on). |
| Vina AI | Cloudflare Worker `vidya` at vidya.vidyavana.workers.dev. Source: `worker/vidya-mitra.js`. Deployed by pasting into the Cloudflare editor. |
| Search | Google Search Console (88 pages indexed on 22 Dec), sitemap.xml (206 URLs), IndexNow workflow pings Bing on each push, llms.txt for AI assistants. |
| Static pages | Built by `tools/build_pages.py` (subjects, Gita chapters, stories, library, sitemap). Run it after content changes. |

Main files: `index.html`, `app.js` (the app), `fb.js` (accounts, learners, parent view), `config.js` (settings), `match.js` (matchstick puzzles), `gita-data.js`, `content/*.json`.

When a file changes, raise its `?v=` number in index.html so phones load the new copy.

## 3. Vina (the AI)

- Named after Saraswati's वीणा (veena). Earlier name "Vidya" was dropped because others use "Vidya AI".
- Three modes: Student, Teacher, General. Photo questions (camera or gallery), diagrams, interactive matchstick puzzles.
- Uses a cheaper model normally, a stronger one for photos, Teacher mode, diagrams and each account's first 3 questions a day.
- Limit: 50 questions a day per account.
- Remembers the learner's class and board automatically when they mention it. Parents can see "What we asked Vina".
- **Vina Plus** (paid) is built but switched off (`plus: false` in config.js). Turn on only after Razorpay KYC and a pricing decision. Steps: `worker/SETUP-PLUS.md`.

## 4. Security

- Firebase App Check (reCAPTCHA Enterprise) is live in **monitoring** mode. Switch to **Enforce** once nearly all traffic shows "Verified".
- Firestore rules in `firestore.rules`. The AI key and payment secrets are stored only in Cloudflare, never in the code.

## 5. House rules (always follow)

1. **Show a preview before publishing** anything visual.
2. **Give advice first** (what to do, what not, and why), then act after a yes. Small safe fixes can just be done and reported.
3. Wording is for **every age**, not just children. Keep "for children" only where content really is for kids.
4. Friendly tone between the co-founders; no "fight for credit" wording. Leave the "operated by" wording as it is.
5. Never use the browser's robotic text-to-speech voice.
6. Never delete, move or rename the media in `video/stories` and `audio/stories`.
7. No bank account numbers, passwords or keys in any file. The owner types passwords, KYC, card details and API keys himself.
8. Documents for partners stay neutral. PDF details say "Vidyavana".
9. Keep forms short; automate where possible.
10. The donations section was removed; don't bring it back.
11. App icon uses the **cream** background.
12. Keep raising the standard of technology and design, and suggest new technology when useful.

## 6. Pending

- **Play Store**: personal Play Console account ($25), closed test with 12+ testers for 14 days, then publish. Kit in `tools/play-store/`. Apply for a D-U-N-S number for Brahmi Global Services to move to a business account later.
- **App Check**: review and switch to Enforce.
- **Shorts/Reels**: sample matchstick Short made; get changes, then make a batch of 7.
- **Vina Plus**: Razorpay KYC, pricing, then switch on.
- Bing Webmaster import; links to the site in YouTube video descriptions.
- WhatsApp messages drafted earlier still say "Vidya AI": change to "Vina".
- Cloudflare in front of the site for better security headers (later).
- Possible: Gita "video of the day" on Today.
- Family test feedback; Shri Chetan to review About page wording.
