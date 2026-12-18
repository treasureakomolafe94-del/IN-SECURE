# In Secure

In Secure is a free, private website for teenagers and young adults in Nigeria (ages 13 to 30) who feel insecure about their face, skin, hair or body.

A person describes their worry in their own words. The app asks a few short questions, then shows a plain, honest explanation: what is most likely going on, what helps, what does not, and when to see a doctor. They can then follow a routine plan with reminders.

The app never diagnoses. It says "most likely" and "also possible".

## What it will never do

- No login, no photos, no ads, no cookies, no analytics, no third-party scripts.
- No advice that is not in the content files. The AI only turns messy text into tags and concern ids from a fixed list. It never writes advice.
- Name, age and routine plan stay on the user's device (localStorage).
- Only the text the user typed is sent to the server function. The name and age are never sent. The function removes emails, phone numbers, links and @handles before it calls Gemini, and it does not log what people type.

## Folder structure

```
/
├── index.html          The page and all screens
├── styles.css          All styling
├── app.js              All app logic (screens, safety, plans, reminders)
├── matcher.js          Matching engine (reads messy text, ranks the 20 concerns, picks questions)
├── data-core.js        Settings, tags, phrase bank (incl. Pidgin), questions, safety phrases, helplines, messages
├── data-1.js           Concern content, part 1
├── data-2.js           Concern content, part 2
├── api/
│   └── understand.js   Vercel serverless function that calls Gemini
└── tests/              Local test scripts (not deployed)
```

All advice shown in the app comes from `data-1.js` and `data-2.js`. To change what the app says, change those files.

No `vercel.json` is needed. Vercel serves the files in the root as a static site and runs anything in `api/` as a function by itself.

## Run it locally

You need Python 3.

1. Open a terminal in the project folder.
2. Run: `python3 -m http.server`
3. Open `http://localhost:8000` in your browser.

Locally, the AI function does not run, so the app uses its built-in word matching instead. Everything else works the same.

## Deploy on Vercel

1. Put the project in a GitHub repository.
2. Go to vercel.com and sign in.
3. Click Add New, then Project, then import your GitHub repository.
4. Leave the build settings as they are and click Deploy.
5. Add the two environment variables below, then redeploy.

## Environment variables

Add these in your Vercel project under Settings, then Environment Variables.

| Name | Value |
| --- | --- |
| `GEMINI_API_KEY` | Your key from Google AI Studio. Save it as a Secret. |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` |

Never put the key in any file or in GitHub. After you add or change a variable, redeploy. Vercel only applies new values to new deployments.

If a variable is missing or Gemini fails, the app quietly falls back to its built-in word matching.

## Check that the AI function works

Use your own Vercel address, with one slash before `api`:

```
curl -X POST https://YOUR-DOMAIN.vercel.app/api/understand -H "Content-Type: application/json" -d '{"text":"red spots on my cheek"}'
```

- A reply with `concerns`, `tags`, `redFlag` and `distress` means it works.
- `{"fallback":true,"reason":"..."}` means the function ran but Gemini did not give a usable answer. The reason says why: `no_api_key`, `no_model`, `http_429` (rate limit), `http_400` or `http_403` (bad key or model name), `timeout`, `network_error` or `unusable_reply`.

## How to update

1. Change the files.
2. Upload the changed files to GitHub.
3. Vercel redeploys by itself. It takes about a minute.

In `index.html`, the script and style links end in `?v=` and a number, for example `app.js?v=8`. When you change that file, raise the number by one. This stops phones from showing an old copy.

## Tests (optional, on your computer)

```
node tests/run.js                       # matching engine on the main phrase list
SET=holdout2.js node tests/run.js       # a second phrase list
node tests/api.test.js                  # the serverless function, with a fake Gemini
npm i jsdom && node tests/ui.test.js    # clicks through the real page in a simulated browser
node tests/live.js https://YOUR-SITE.vercel.app   # asks your live site's AI the test phrases
```

## Honest limits

- Browser reminders work only while the app is open. Calendar reminders always work.
- Data is stored only on the user's device. Clearing browser data, or a different phone or browser, starts fresh.
- The app is educational information only. It is not a diagnosis or medical advice.
