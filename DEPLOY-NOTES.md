# In Secure: private deploy notes

Keep this file on your computer only. Do not upload it to GitHub. Set the GitHub repository to Private (Vercel can import private repositories).

## Folder structure

```
/
├── index.html          The page and all screens
├── styles.css          All styling
├── app.js              All app logic (screens, safety, plans, reminders)
├── matcher.js          Matching engine
├── data-core.js        Settings, tags, questions, safety phrases, helplines, messages
├── data-1.js           Concern content, part 1
├── data-2.js           Concern content, part 2
├── README.md           Public description
├── .gitignore
├── .vercelignore       Keeps tests/ and these notes out of the deploy
├── tests/              Local test scripts
└── api/
    └── understand.js   Vercel serverless function that calls Gemini (the ONLY copy; delete any understand.js in the root)
```

No vercel.json is needed. Vercel serves the root files as a static site and runs api/understand.js as a function by itself.

## Run it locally

1. Open a terminal in the project folder.
2. Run: python3 -m http.server
3. Open http://localhost:8000

Locally the AI function does not run, so the app uses its built-in word matching.

## Deploy on Vercel

1. Put the project in a Private GitHub repository.
2. Go to vercel.com and sign in.
3. Click Add New, then Project, then import the repository.
4. Leave the build settings as they are and click Deploy.
5. Add the two environment variables below, then redeploy.

## Environment variables

Add these in the Vercel project under Settings, then Environment Variables, on the Project tab.

| Name | Value |
| --- | --- |
| GEMINI_API_KEY | Your key from Google AI Studio. Save it as a Secret. |
| GEMINI_MODEL | gemini-3.5-flash-lite (Config type is fine) |

Never put the key in any file, in GitHub, or in a chat. After you add or change a variable, redeploy. Vercel only applies new values to new deployments.

If a variable is missing or Gemini fails, the app quietly falls back to its built-in word matching.

## Check that the AI function works

Use your own Vercel address, with one slash before api:

    curl -X POST https://YOUR-DOMAIN.vercel.app/api/understand -H "Content-Type: application/json" -d '{"text":"red spots on my cheek"}'

- A reply with tags, redFlag and distress means it works.
- {"fallback":true,"reason":"..."} means the function ran but Gemini did not give a usable answer. Read the reason: no_api_key or no_model (variable missing, redeploy), http_429 (rate limit), http_400 or http_403 (wrong key or model name), timeout, network_error, unusable_reply.

## How to update

1. Change the files.
2. Upload the changed files to GitHub.
3. Vercel redeploys by itself. It takes about a minute.

In index.html the script and style links end in ?v= and a number. When you change that file, raise its number by one so phones do not show an old copy. Current numbers: styles.css v=7, data-core.js v=7, data-1.js v=4, data-2.js v=5, matcher.js v=2, app.js v=9.

## Where to change things

- Words the app reacts to for safety: distressPhrases and redFlagPhrases in data-core.js.
- Words and phrases the matcher understands, including Pidgin: `phrases` in data-core.js. Add the words people really type here. Format: ["phrase", weight]. 3 to 4.5 = clear sign, 2 = fair, 1 to 1.5 = weak.
- Worries you do not cover (shows "not covered yet"): outOfScopePhrases in data-core.js.
- Questions and what each answer adds: questions in data-core.js. Options can use add (tags), boost (a concern id or "group:Face") and sub (lowers a concern).
- How sure the app must be before it stops asking: config.matching in data-core.js (strongScore, weakScore, leadRatio, maxQuestions).
- The AI's concern list: CONCERNS, TAGS, AREAS and CONCERN_WHERE at the top of api/understand.js. If you add or rename a concern, tag or body area, change it there too.
- Body areas: `areaWords` (words that name an area) and `concernAreas` (where each concern can show up) in data-core.js. A concern that does not appear in the area the person named is marked down, and can never be shown as the confident answer.
- When a question may be asked: each question in data-core.js can have `needs` (a tag must already be present), `skipIfTags`, `skipIfArea` and `areasAny` (areas it makes sense for). Add these to every new question, so it is only asked when it fits what the person wrote.
- When nothing fits after the questions, the app says "I could not match that" (`cantMatch` in data-core.js messages) instead of guessing.
- Advice text: data-1.js and data-2.js only.

## Tests

Run these on your computer before uploading (needs Node.js):

    node tests/run.js
    SET=holdout2.js node tests/run.js
    node tests/api.test.js
    npm i jsdom && node tests/ui.test.js
    node tests/relevance.js
    node tests/live.js https://in-secure.vercel.app

Add every phrase that fails in real use to tests/phrases.js, and add its words to `phrases` in data-core.js.
