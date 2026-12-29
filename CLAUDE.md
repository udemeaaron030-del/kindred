# Kindred

"Most dating apps match you on photos. Kindred matches you on minds."
An anonymous, live matching app: two strangers get paired, both answer the same 5 questions, can chat anonymously while answering, see a kindred score, and only swap X handles if both tap Connect. Not kindred? Hit Next.

Owner: Majesty (A.U.M.). Talk to him casually and directly, give honest assessments, and ship polished, ready-to-use work.

## Stack
- `server.js`: Node 18+, Express (static files) + `ws` WebSocket server at `/ws`. All state lives in memory (one process).
- `public/index.html`: the whole frontend in one file (HTML + CSS + JS, no build step). Brand logo is an inline SVG (`LOGO_SVG`).
- `geoip-lite`: offline IP → country. Only the country code is used; IPs are never stored or sent.
- `render.yaml`: Render Blueprint (free web service, health check `/healthz`).

## Run
```
npm install
npm start                                  # http://localhost:3000
ALLOW_IP_OVERRIDE=1 npm start              # local only: ?ip=8.8.8.8 fakes a country
```
To test, open two browser windows (different ?ip values) and pair them. Never enable ALLOW_IP_OVERRIDE in production.

## How it works
- WS messages, client → server: `find {me, with, handle, device, blocked}`, `answer {qi, a}`, `chat {text}`, `typing`, `connect`, `next`, `cancel`, `report {reason}`.
- Server → client: `hello`, `online`, `searching`, `matched {partnerCountry, questions}`, `partner_progress`, `reveal {score, kindred, mine, theirs}`, `chat`, `chat_ack`, `typing`, `partner_wants_connect`, `connected {handle}`, `partner_left`, `blocked_device`, `reported`, `banned`, `error`.
- Matching: gender prefs (`me` m/w/x, `with` m/w/any), no instant rematch with your last partner, never rematch blocked devices.
- Questions: 150 in `questions.js` (50 each Deep/Values/Fun). Every pair gets a random 5 (2+2+1 across categories, random order, shuffled options; same set and order for both people). Each connection's last 50 questions are skipped. History resets on page refresh.
- Score: `SCORE[matches]` = 12/31/49/68/84/97. Kindred means 3+ matching answers.
- Chat: `cleanChat()` masks links, @handles, emails and phone numbers as ••• until both people have connected (protects the mutual-consent step). Rate limited.
- Safety: report reasons (harassment/spam/underage/hate/other) plus block-only. 3 distinct reporters in 24h trigger a 24h pause. Device ID and blocks live in localStorage.

## Brand / design
- Black `#000003`, royal blue `#2f7bff`, silver/cream `#ebe7ea`, muted `#8a8ea3`, lines `#1b2033`. Blue radial "orbs" in the top-left and bottom-right corners.
- Font: Outfit (300/400/500). Wordmark "Kindred™", tagline "Find your kindred." (wide letter-spacing, "kindred." in blue).
- Logo: two heads (white + blue) over a K made of a white body, blue arm and white→blue ribbon. The animated version is in `public/index.html` CSS (`.mark.play`).
- Keep marketing international (US/global examples, globally relatable questions like pineapple on pizza), not Nigeria-centred.

## Known limits / next steps
- In-memory state: reports, bans and the queue reset on restart. Move to Redis for persistence or multiple instances.
- Not deployed yet. Target is Render (Blueprint). Vercel can't host the WebSocket server as-is.
- Planned: $KINDRED token with in-app utility (extra matches, custom questions, second-chance rematch), not just trading. Terms + Privacy page mentioning country detection.
