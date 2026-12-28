// KINDRED — live server
// Live anonymous matching over WebSockets: online count, IP → country, 5 questions, reveal, mutual X connect, next.
const path = require('path');
const http = require('http');
const express = require('express');
const { WebSocketServer } = require('ws');
const geoip = require('geoip-lite');

const PORT = process.env.PORT || 3000;
const ALLOW_IP_OVERRIDE = process.env.ALLOW_IP_OVERRIDE === '1'; // local testing only

/* ---------------- daily questions ---------------- */
const POOL = {
  Deep: [
    { q: "It's 2am and you can't sleep. What's on your mind?", o: ["The future", "Someone from my past", "An idea I need to build", "Nothing. I'm at peace"] },
    { q: "What do people usually get wrong about you?", o: ["They think I'm cold", "They think I'm loud", "They think I have it all together", "Honestly, nothing"] },
    { q: "What are you most scared of?", o: ["Being ordinary", "Being alone", "Wasting my time", "Losing the people I love"] },
    { q: "When things fall apart, you…", o: ["Go quiet and fix it alone", "Call my people", "Pray or reflect", "Pretend I'm fine"] },
  ],
  Values: [
    { q: "Pick one, forever.", o: ["Broke and free", "Rich and bored", "Famous and watched", "Unknown and happy"] },
    { q: "How do you show love?", o: ["Showing up", "Saying it out loud", "Doing things for them", "Remembering small details"] },
    { q: "What matters most in a person?", o: ["Loyalty", "Ambition", "Kindness", "Honesty, even when it hurts"] },
    { q: "Success to you looks like…", o: ["Freedom with my time", "Taking care of family", "Building something that lasts", "Peace of mind"] },
  ],
  Fun: [
    { q: "Pineapple on pizza? Defend yourself.", o: ["Yes, and I'm proud", "Absolutely not", "Only if someone else orders", "I don't even like pizza"] },
    { q: "Perfect Friday night?", o: ["Out with the gang", "Home, movie, food", "Building till 3am", "Somewhere new, no plan"] },
    { q: "Your phone is at 2%. Last app you open?", o: ["X", "WhatsApp", "Music", "Maps, I'm lost"] },
    { q: "Pick a superpower.", o: ["Read minds", "Teleport", "Pause time", "Never need sleep"] },
  ],
};
const SHAPE = ['Deep', 'Values', 'Fun', 'Deep', 'Values'];
function todaysQuestions() {
  const day = Math.floor(Date.now() / 86400000);
  const used = { Deep: 0, Values: 0, Fun: 0 };
  return SHAPE.map((type) => {
    const list = POOL[type];
    const item = list[(day + used[type]++ * 2) % list.length];
    return { type, ...item };
  });
}
const SCORE = [12, 31, 49, 68, 84, 97];

/* ---------------- safety: reports, blocks, temp bans ---------------- */
const REPORT_LIMIT = 3;                 // distinct reporters within the window → temp ban
const WINDOW = 24 * 3600 * 1000;
const reports = new Map();              // deviceId -> Map(reporterDevice -> time)
const bans = new Map();                 // deviceId -> ban expiry
function isBanned(dev) { const t = bans.get(dev); if (t && t > Date.now()) return true; if (t) bans.delete(dev); return false; }
function addReport(target, reporter, reason) {
  if (!target || !reporter || target === reporter) return;
  const m = reports.get(target) || new Map();
  m.set(reporter, Date.now());
  for (const [k, t] of m) if (Date.now() - t > WINDOW) m.delete(k);
  reports.set(target, m);
  console.log(`[report] reason=${reason} reports_in_24h=${m.size}`);
  if (m.size >= REPORT_LIMIT) { bans.set(target, Date.now() + WINDOW); reports.delete(target); return true; }
  return false;
}
const REASONS = ['harassment', 'spam', 'underage', 'hate', 'other', 'block'];

/* ---------------- helpers ---------------- */
function clientIp(req) {
  if (ALLOW_IP_OVERRIDE) {
    const u = new URL(req.url, 'http://x');
    if (u.searchParams.get('ip')) return u.searchParams.get('ip');
  }
  const cf = req.headers['cf-connecting-ip'];
  if (cf) return cf;
  const xff = req.headers['x-forwarded-for'];
  if (xff) return xff.split(',')[0].trim();
  return (req.socket.remoteAddress || '').replace(/^::ffff:/, '');
}
function countryOf(req) {
  const cf = req.headers['cf-ipcountry'];
  if (cf && /^[A-Z]{2}$/.test(cf) && cf !== 'XX') return cf;
  const g = geoip.lookup(clientIp(req));
  return g && g.country ? g.country : null; // IP itself is never stored
}
const cleanHandle = (h) => String(h || '').replace(/^@+/, '').replace(/[^A-Za-z0-9_]/g, '').slice(0, 15);

// Chat stays anonymous: links, @handles, emails and phone numbers are masked until both people connect.
function cleanChat(raw) {
  let t = String(raw || '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 300);
  let masked = false;
  const mask = (re) => { t = t.replace(re, () => { masked = true; return '•••'; }); };
  mask(/\b[\w.+-]+@[\w-]+\.[\w.]+\b/g);                 // emails
  mask(/(https?:\/\/|www\.)\S+/gi);                      // links
  mask(/\b[\w-]+\.(com|net|org|io|xyz|me|app|co|gg|ly|link|to|tv)\b\S*/gi);
  mask(/(?<=^|\s)@[A-Za-z0-9_]{2,}/g);                       // @handles
  mask(/\+?\d[\d\s().-]{7,}\d/g);                          // phone numbers
  return { text: t, masked };
}
const send = (ws, msg) => ws && ws.readyState === 1 && ws.send(JSON.stringify(msg));

/* ---------------- state ---------------- */
const clients = new Set();
let queue = []; // waiting sockets

function compatible(a, b) {
  if (a === b || a.lastPartner === b.id || b.lastPartner === a.id) return false;
  if (a.device === b.device || a.blocked.has(b.device) || b.blocked.has(a.device)) return false;
  const okA = a.prefs.with === 'any' || a.prefs.with === b.prefs.me;
  const okB = b.prefs.with === 'any' || b.prefs.with === a.prefs.me;
  return okA && okB;
}

function leaveQueue(ws) { queue = queue.filter((x) => x !== ws); }

function endPair(ws, reason) {
  const p = ws.pair;
  if (!p) return;
  const other = p.a === ws ? p.b : p.a;
  ws.pair = null;
  if (other && other.pair === p) {
    other.pair = null;
    send(other, { t: 'partner_left', reason });
  }
}

function tryMatch(ws) {
  const partner = queue.find((o) => o.readyState === 1 && !isBanned(o.device) && compatible(ws, o));
  if (!partner) {
    if (!queue.includes(ws)) queue.push(ws);
    send(ws, { t: 'searching' });
    return;
  }
  leaveQueue(partner);
  leaveQueue(ws);
  const questions = todaysQuestions();
  const pair = { a: ws, b: partner, questions, answers: new Map([[ws, []], [partner, []]]), connect: new Map(), revealed: false };
  ws.pair = partner.pair = pair;
  ws.lastPartner = partner.id;
  partner.lastPartner = ws.id;
  const qs = questions.map(({ type, q, o }) => ({ type, q, o }));
  send(ws, { t: 'matched', partnerCountry: partner.country, questions: qs });
  send(partner, { t: 'matched', partnerCountry: ws.country, questions: qs });
}

function maybeReveal(pair) {
  const A = pair.answers.get(pair.a), B = pair.answers.get(pair.b);
  if (pair.revealed || A.length < 5 || B.length < 5) return;
  pair.revealed = true;
  const matches = A.filter((x, i) => x === B[i]).length;
  const score = SCORE[matches];
  const kindred = matches >= 3;
  send(pair.a, { t: 'reveal', score, kindred, mine: A, theirs: B });
  send(pair.b, { t: 'reveal', score, kindred, mine: B, theirs: A });
}

let onlineTimer = null;
function broadcastOnline() {
  if (onlineTimer) return;
  onlineTimer = setTimeout(() => {
    onlineTimer = null;
    const n = clients.size;
    for (const c of clients) send(c, { t: 'online', n });
  }, 400);
}

/* ---------------- server ---------------- */
const app = express();
app.disable('x-powered-by');
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));
app.get('/healthz', (_, res) => res.json({ ok: true, online: clients.size }));
app.get('/api/online', (_, res) => res.json({ online: clients.size }));

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 4 * 1024 });
let nextId = 1;

wss.on('connection', (ws, req) => {
  ws.id = nextId++;
  ws.country = countryOf(req);
  ws.alive = true;
  ws.tokens = 30;
  ws.device = null;
  ws.blocked = new Set();
  clients.add(ws);
  send(ws, { t: 'hello', country: ws.country, online: clients.size });
  broadcastOnline();

  ws.on('pong', () => (ws.alive = true));
  ws.on('message', (raw) => {
    if (--ws.tokens < 0) return; // simple flood guard
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    const p = ws.pair;

    switch (m.t) {
      case 'find': {
        const me = ['m', 'w', 'x'].includes(m.me) ? m.me : 'x';
        const w = ['m', 'w', 'any'].includes(m.with) ? m.with : 'any';
        ws.prefs = { me, with: w };
        ws.handle = cleanHandle(m.handle);
        if (typeof m.device === 'string' && /^[a-z0-9]{12,40}$/.test(m.device)) ws.device = m.device;
        if (!ws.device) return send(ws, { t: 'error', msg: 'Refresh the page and try again.' });
        if (Array.isArray(m.blocked)) m.blocked.slice(0, 200).forEach((d) => typeof d === 'string' && ws.blocked.add(d));
        if (isBanned(ws.device)) return send(ws, { t: 'banned' });
        if (!ws.handle) return send(ws, { t: 'error', msg: 'Add your X handle first.' });
        endPair(ws, 'next');
        tryMatch(ws);
        break;
      }
      case 'next': {
        endPair(ws, 'next');
        if (ws.prefs && !isBanned(ws.device)) tryMatch(ws);
        break;
      }
      case 'cancel': {
        leaveQueue(ws);
        endPair(ws, 'left');
        break;
      }
      case 'answer': {
        if (!p) return;
        const list = p.answers.get(ws);
        const qi = Number(m.qi), a = Number(m.a);
        if (qi !== list.length || !(a >= 0 && a <= 3)) return;
        list.push(a);
        const other = p.a === ws ? p.b : p.a;
        send(other, { t: 'partner_progress', n: list.length });
        maybeReveal(p);
        break;
      }
      case 'chat': {
        if (!p) return;
        if ((ws.chatTokens = (ws.chatTokens ?? 8) - 1) < 0) return send(ws, { t: 'chat_slow' });
        const other = p.a === ws ? p.b : p.a;
        const { text, masked } = cleanChat(m.text);
        if (!text) return;
        const connected = p.connect.get(ws) && p.connect.get(other);
        const out = connected ? String(m.text).trim().slice(0, 300) : text;
        send(other, { t: 'chat', text: out });
        send(ws, { t: 'chat_ack', id: m.id, text: out, masked: masked && !connected });
        break;
      }
      case 'typing': {
        if (!p) return;
        const now = Date.now();
        if (now - (ws.lastTyping || 0) < 1500) return;
        ws.lastTyping = now;
        send(p.a === ws ? p.b : p.a, { t: 'typing' });
        break;
      }
      case 'report': {
        if (!p) return;
        const other = p.a === ws ? p.b : p.a;
        const reason = REASONS.includes(m.reason) ? m.reason : 'other';
        ws.blocked.add(other.device);
        send(ws, { t: 'blocked_device', device: other.device });
        const banned = reason !== 'block' && addReport(other.device, ws.device, reason);
        endPair(ws, 'next');
        if (banned) { send(other, { t: 'banned' }); leaveQueue(other); }
        send(ws, { t: 'reported', reason });
        tryMatch(ws);
        break;
      }
      case 'connect': {
        if (!p || !p.revealed) return;
        p.connect.set(ws, true);
        const other = p.a === ws ? p.b : p.a;
        if (p.connect.get(other)) {
          send(ws, { t: 'connected', handle: other.handle });
          send(other, { t: 'connected', handle: ws.handle });
        } else {
          send(other, { t: 'partner_wants_connect' });
        }
        break;
      }
    }
  });

  ws.on('close', () => {
    clients.delete(ws);
    leaveQueue(ws);
    endPair(ws, 'left');
    broadcastOnline();
  });
});

// token refill + dead-socket cleanup
setInterval(() => { for (const c of clients) { c.tokens = Math.min(30, c.tokens + 10); c.chatTokens = Math.min(8, (c.chatTokens ?? 8) + 2); } }, 1000);
setInterval(() => {
  for (const c of clients) {
    if (!c.alive) { c.terminate(); continue; }
    c.alive = false;
    c.ping();
  }
}, 25000);

server.listen(PORT, () => console.log(`Kindred live on http://localhost:${PORT}`));
