# Kindred: live

Matches minds, not photos. This is a real-time anonymous matching app built with Node.js, WebSockets and IP-to-country lookup.

## What's live
- **Online count**: the real number of people connected, updated instantly.
- **Real matching**: you're paired with another real person, filtered by "I am" and "Match me with".
- **Country from IP**: each person's country is detected on the server and shown to their match (flag + name). Only the country is shared. The IP address is never stored or sent to anyone.
- **5 random questions per match**: picked from a pool of 150 (`questions.js`), with the answer order shuffled. Both people get the same set, and recent questions are skipped. You can see your match's progress live.
- **Anonymous chat**: matched strangers can chat while they answer, and after the reveal. You see a typing indicator and an unread badge. Links, @handles, emails and phone numbers are masked as ••• until both people tap Connect, so nobody can skip the mutual-consent step.
- **Real reveal**: the score comes from both people's actual answers.
- **Mutual X connect**: handles are only swapped when both people tap Connect.
- **Next**: skip at any time (button or Esc key). The other person is told and put straight back in the queue. The person you just skipped won't come up again right away.

## Safety
- **Report**: on the question, reveal and connect screens. Reasons: harassment, spam/scam, under 18, hate, other. The reported person is skipped right away.
- **Block**: "Just block, don't report" skips them without counting as a report.
- Either way, you'll never be matched with that person again. Blocks are saved on your device.
- **Auto-ban**: if 3 different people report someone within 24h, that person's matching is paused for 24 hours.
- Reports go to the server log (reason + count only). Nothing personal is stored.

## Run it locally
```
npm install
npm start
```
Open http://localhost:3000 in two browser windows to match with yourself.
To fake countries locally, run `ALLOW_IP_OVERRIDE=1 npm start`, then open `?ip=102.89.0.1` (Nigeria) in one window and `?ip=8.8.8.8` (US) in the other. **Never turn this on in production.**

## Deploy (Render, free tier)
1. Push this folder to a GitHub repo.
2. On render.com, choose New, then Web Service, then pick the repo.
3. Build command: `npm install`. Start command: `npm start`.
4. Deploy. WebSockets work out of the box.

Railway and Fly.io also work. **Vercel won't work**, because it doesn't keep WebSocket connections open.
If you put Cloudflare in front, the server uses Cloudflare's country header automatically.

## Before a real public launch
- Matching state lives in server memory. That's fine for one server with a few thousand users. To scale beyond that, move the queue into Redis.
- Add a Terms + Privacy page that mentions country detection. Reports and bans live in memory and reset when the server restarts; move them to Redis or a database for persistence.
- The 18+ check is self-declared.
