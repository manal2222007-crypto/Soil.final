import crypto from 'node:crypto';
import { del, get, list, put } from '@vercel/blob';

const PREFIX = 'mobasmagtya-social-v1';
const TOKEN = process.env.BLOB_READ_WRITE_TOKEN;
const SECRET = process.env.MOB_SOCIAL_SECRET;
const RATE = new Map();

function secretKey() {
  const key = Buffer.from(String(SECRET || ''), 'base64');
  if (key.length !== 32) throw new Error('MOB_SOCIAL_SECRET must be a 32-byte base64 key.');
  return key;
}
function encrypt(value) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', secretKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(value), 'utf8'), cipher.final()]);
  return JSON.stringify({ v: 1, iv: iv.toString('base64'), tag: cipher.getAuthTag().toString('base64'), data: ciphertext.toString('base64') });
}
function decrypt(text) {
  const box = JSON.parse(text);
  if (box.v !== 1) throw new Error('Unsupported social record version.');
  const decipher = crypto.createDecipheriv('aes-256-gcm', secretKey(), Buffer.from(box.iv, 'base64'));
  decipher.setAuthTag(Buffer.from(box.tag, 'base64'));
  const clear = Buffer.concat([decipher.update(Buffer.from(box.data, 'base64')), decipher.final()]);
  return JSON.parse(clear.toString('utf8'));
}
function authHash(authKey) { return crypto.createHash('sha256').update(String(authKey)).digest('hex'); }
function sameHash(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}
function validUid(value) { return typeof value === 'string' && /^[a-zA-Z0-9_-]{6,40}$/.test(value); }
function cleanName(value) { return String(value || 'مذاكر').replace(/[<>]/g, '').trim().slice(0, 28) || 'مذاكر'; }
function assertId(value, name) {
  if (typeof value !== 'string' || !/^[a-zA-Z0-9_-]{6,90}$/.test(value)) {
    const error = new Error('Invalid ' + (name || 'id') + '.'); error.statusCode = 400; throw error;
  }
  return value;
}
function rateLimit(req) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const current = RATE.get(ip) || { start: now, count: 0 };
  if (now - current.start > 60_000) { current.start = now; current.count = 0; }
  current.count += 1; RATE.set(ip, current);
  return current.count <= 180;
}
async function readBlob(blob) {
  const result = await get(blob.url, { access: 'public', token: TOKEN });
  if (!result || result.statusCode !== 200 || !result.stream) return null;
  return decrypt(await new Response(result.stream).text());
}
async function listBlobs(prefix, maxPages) {
  const all = []; let cursor;
  // Paginate deeply so large rooms are not silently capped at the first 4,000 records.
  const pageLimit = Number.isInteger(maxPages) ? maxPages : 1000;
  for (let i = 0; i < pageLimit; i += 1) {
    const page = await list({ prefix, limit: 1000, cursor, token: TOKEN });
    all.push(...page.blobs);
    if (!page.hasMore || !page.cursor) break;
    cursor = page.cursor;
  }
  return all;
}
async function latestRecords(prefix) {
  const blobs = await listBlobs(prefix);
  const latest = new Map();
  for (const blob of blobs) {
    const cut = blob.pathname.lastIndexOf('/');
    const base = blob.pathname.slice(0, cut);
    const old = latest.get(base);
    if (!old || new Date(blob.uploadedAt).getTime() > new Date(old.uploadedAt).getTime()) latest.set(base, blob);
  }
  const selected = [...latest.values()];
  const decoded = await Promise.all(selected.map(async blob => {
    try { return { path: blob.pathname, value: await readBlob(blob), uploadedAt: blob.uploadedAt }; }
    catch (error) { return { path: blob.pathname, value: null, error: String(error.message || error) }; }
  }));
  return decoded.filter(item => item.value);
}
async function latestRecord(base) {
  const blobs = await listBlobs(base + '/', 1);
  if (!blobs.length) return null;
  blobs.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
  return readBlob(blobs[0]);
}
async function groupMemberUids(id, event) {
  const rows = await latestRecords(PREFIX + '/group-challenges/' + id + '/members/');
  const members = new Set([...(event.participants || []), ...rows.map(row => row.value?.uid)].filter(validUid));
  return [...members];
}
async function isGroupMember(id, event, memberUid) {
  if ((event.participants || []).includes(memberUid)) return true;
  return !!(await latestRecord(PREFIX + '/group-challenges/' + id + '/members/' + memberUid));
}
async function addGroupMember(id, memberUid, memberName) {
  await writeVersioned(PREFIX + '/group-challenges/' + id + '/members/' + memberUid,
    { uid: memberUid, name: cleanName(memberName), joinedAt: Date.now() }, 1);
}
async function acceptedFriendUids(memberUid) {
  const rows = await latestRecords(PREFIX + '/friend-requests/');
  return new Set(rows.map(row => row.value).filter(item =>
    item.status === 'accepted' && (item.from === memberUid || item.to === memberUid)
  ).map(item => item.from === memberUid ? item.to : item.from).filter(value => validUid(value) && value !== memberUid));
}
async function writeVersioned(base, value, keep) {
  if (!TOKEN) throw new Error('The Blob store is not connected to this project.');
  if (!SECRET) throw new Error('Social encryption is not configured.');
  const pathname = base + '/' + Date.now() + '-' + crypto.randomUUID() + '.json';
  await put(pathname, encrypt(value), {
    access: 'public', token: TOKEN, addRandomSuffix: false,
    cacheControlMaxAge: 60, contentType: 'application/json'
  });
  const keepCount = Number.isInteger(keep) ? keep : 1;
  if (keepCount >= 0) {
    const existing = await listBlobs(base + '/', 1);
    if (existing.length > keepCount) {
      existing.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
      await del(existing.slice(keepCount).map(item => item.url), { token: TOKEN });
    }
  }
}
async function requireUser(uid, authKey, name, allowRegister) {
  if (!validUid(uid)) { const error = new Error('كود الحساب غير صالح.'); error.statusCode = 400; throw error; }
  if (typeof authKey !== 'string' || authKey.length < 24 || authKey.length > 160) {
    const error = new Error('تعذر التحقق من هذا الحساب على الجهاز.'); error.statusCode = 401; throw error;
  }
  const base = PREFIX + '/users/' + uid;
  const incomingHash = authHash(authKey);
  const profile = await latestRecord(base);
  if (!profile) {
    if (!allowRegister) { const error = new Error('الحساب غير مسجل على هذا الجهاز. أعيدي تحميل المنصة.'); error.statusCode = 401; throw error; }
    await writeVersioned(base, { uid, authHash: incomingHash, name: cleanName(name), createdAt: Date.now() }, 1);
    return { uid, name: cleanName(name) };
  }
  if (!sameHash(profile.authHash, incomingHash)) {
    const error = new Error('كود الصداقة لا يكفي للدخول إلى حسابك. افتحي الحساب من جهازك الأصلي.'); error.statusCode = 401; throw error;
  }
  const nextName = cleanName(name || profile.name);
  if (nextName !== profile.name) await writeVersioned(base, { ...profile, name: nextName, updatedAt: Date.now() }, 1);
  return { uid, name: nextName };
}
async function requireChallenge(id, uid) {
  const event = await latestRecord(PREFIX + '/challenges/' + id + '/meta');
  if (!event || !['pending', 'accepted'].includes(event.status) || (event.from !== uid && event.target !== uid)) {
    const error = new Error('التحدي غير موجود أو لا يخص حسابك.'); error.statusCode = 404; throw error;
  }
  return event;
}
async function challengeState(id, uid) {
  const event = await requireChallenge(id, uid);
  const opponent = event.from === uid ? event.target : event.from;
  if (event.status !== 'accepted') {
    return { status: event.status, event, currentIndex: 0, mine: null, theirs: null, bothAnswered: false, done: false, myScore: 0, otherScore: 0, opponent, timeRemaining: null };
  }
  const answerRows = await latestRecords(PREFIX + '/challenges/' + id + '/answers/');
  const nextRows = await latestRecords(PREFIX + '/challenges/' + id + '/next/');
  const answers = new Map(answerRows.map(row => [String(row.value.questionIndex) + ':' + row.value.uid, row.value]));
  const next = new Set(nextRows.map(row => String(row.value.questionIndex) + ':' + row.value.uid));
  let currentIndex = 0;
  while (currentIndex < event.questionCount && next.has(currentIndex + ':' + uid) && next.has(currentIndex + ':' + opponent)) currentIndex += 1;
  const mine = answers.get(currentIndex + ':' + uid) || null;
  const theirs = answers.get(currentIndex + ':' + opponent) || null;
  const myScore = answerRows.filter(row => row.value.uid === uid && row.value.correct === true).length;
  const otherScore = answerRows.filter(row => row.value.uid === opponent && row.value.correct === true).length;
  return {
    status: event.status, event, currentIndex, done: currentIndex >= event.questionCount || (Number(event.endsAt) > 0 && Date.now() >= Number(event.endsAt)),
    mine, theirs: mine && theirs ? theirs : null, bothAnswered: !!mine && !!theirs,
    nextMine: next.has(currentIndex + ':' + uid), nextTheirs: next.has(currentIndex + ':' + opponent),
    myScore, otherScore, opponent,
    timeRemaining: Number(event.endsAt) > 0 ? Math.max(0, Math.ceil((Number(event.endsAt) - Date.now()) / 1000)) : null
  };
}
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Pragma', 'no-cache');
  if (req.method !== 'POST') return res.status(405).json({ error: 'استخدمي POST.' });
  if (!rateLimit(req)) return res.status(429).json({ error: 'طلبات كتير في وقت قصير. حاولي بعد دقيقة.' });
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const action = String(body.action || ''), uid = String(body.uid || ''), now = Date.now();
    const user = await requireUser(uid, body.authKey, body.name, action === 'heartbeat');

    if (action === 'heartbeat') {
      await writeVersioned(PREFIX + '/presence/' + uid, { uid, name: user.name, lastSeen: now }, 1);
      return res.status(200).json({ ok: true, uid, name: user.name, serverTime: now });
    }
    if (action === 'snapshot') {
      const results = await Promise.all([
        latestRecords(PREFIX + '/presence/'),
        latestRecords(PREFIX + '/friend-requests/'),
        latestRecords(PREFIX + '/challenges/')
      ]);
      const online = results[0].map(row => row.value).filter(value => now - Number(value.lastSeen || 0) < 180_000);
      const friendRows = results[1].map(row => row.value);
      const friendRequests = friendRows.filter(value =>
        (value.to === uid && value.status === 'pending') ||
        (value.from === uid && ['accepted', 'declined'].includes(value.status))
      );
      const friends = friendRows.filter(value => value.status === 'accepted' && (value.from === uid || value.to === uid)).map(value => ({
        uid: value.from === uid ? value.to : value.from,
        name: value.from === uid ? (value.targetName || 'صديقة') : (value.fromName || 'صديقة')
      }));
      const challenges = results[2].map(row => row.value).filter(value =>
        value.type === 'challenge' && (value.target === uid || value.from === uid) &&
        ['pending', 'accepted', 'declined'].includes(value.status)
      );
      return res.status(200).json({ ok: true, online, friendRequests, friends, challenges, serverTime: now });
    }
    if (action === 'friend-request') {
      const target = String(body.target || '');
      if (!validUid(target) || target === uid) return res.status(400).json({ error: 'اكتبي كود صديقة صحيح.' });
      const targetProfile = await latestRecord(PREFIX + '/users/' + target);
      if (!targetProfile) return res.status(404).json({ error: 'كود الصديقة غير مسجل. خليها تفتح المنصة مرة وتبعتلك كودها.' });
      const existing = await latestRecords(PREFIX + '/friend-requests/');
      const prior = existing.map(row => row.value).find(item => item.status === 'pending' && ((item.from === uid && item.to === target) || (item.from === target && item.to === uid)));
      if (prior) return res.status(200).json({ ok: true, event: prior, alreadyPending: true });
      const id = 'f-' + crypto.randomUUID();
      const event = { id, type: 'friend-request', from: uid, fromName: user.name, to: target, targetName: targetProfile.name || 'صديقة', status: 'pending', createdAt: now };
      await writeVersioned(PREFIX + '/friend-requests/' + id, event, 1);
      return res.status(200).json({ ok: true, event });
    }
    if (action === 'friend-resolve') {
      const id = assertId(body.id);
      const status = body.status === 'accepted' ? 'accepted' : body.status === 'declined' ? 'declined' : '';
      if (!status) return res.status(400).json({ error: 'اختاري قبول أو رفض.' });
      const base = PREFIX + '/friend-requests/' + id;
      const event = await latestRecord(base);
      if (!event || event.to !== uid || event.status !== 'pending') return res.status(404).json({ error: 'طلب الصداقة لم يعد متاحًا.' });
      const next = { ...event, status, targetName: user.name, resolvedAt: now };
      await writeVersioned(base, next, 1);
      return res.status(200).json({ ok: true, event: next });
    }
    if (action === 'challenge-create') {
      const target = String(body.target || '');
      if (!validUid(target) || target === uid) return res.status(400).json({ error: 'كود الصديقة غير صالح.' });
      const friendRows = await latestRecords(PREFIX + '/friend-requests/');
      const isFriend = friendRows.some(row => {
        const item = row.value;
        return item.status === 'accepted' && ((item.from === uid && item.to === target) || (item.from === target && item.to === uid));
      });
      if (!isFriend) return res.status(403).json({ error: 'لازم طلب الصداقة يتقبل الأول.' });
      const targetProfile = await latestRecord(PREFIX + '/users/' + target);
      if (!targetProfile) return res.status(404).json({ error: 'حساب الصديقة غير موجود.' });
      const id = 'c-' + crypto.randomUUID();
      const event = { id, type: 'challenge', from: uid, fromName: user.name, target, targetName: targetProfile.name, status: 'pending', questionCount: 10, createdAt: now };
      await writeVersioned(PREFIX + '/challenges/' + id + '/meta', event, 1);
      return res.status(200).json({ ok: true, event });
    }
    if (action === 'challenge-resolve') {
      const id = assertId(body.id), status = body.status === 'accepted' ? 'accepted' : body.status === 'declined' ? 'declined' : '';
      if (!status) return res.status(400).json({ error: 'اختاري قبول أو رفض.' });
      const base = PREFIX + '/challenges/' + id + '/meta';
      const event = await latestRecord(base);
      if (!event || event.target !== uid || event.status !== 'pending') return res.status(404).json({ error: 'طلب التحدي لم يعد متاحًا.' });
      const next = { ...event, status, targetName: user.name, resolvedAt: now, ...(status === 'accepted' ? { startsAt: now, endsAt: now + 10 * 60_000 } : {}) };
      await writeVersioned(base, next, 1);
      return res.status(200).json({ ok: true, event: next });
    }
    if (action === 'progress-load') {
      const record = await latestRecord(PREFIX + '/progress/' + uid);
      return res.status(200).json({ ok: true, state: record?.state || null, updatedAt: record?.updatedAt || 0 });
    }
    if (action === 'progress-save') {
      const incoming = body.state && typeof body.state === 'object' && !Array.isArray(body.state) ? body.state : {};
      const state = {};
      let total = 0;
      for (const [key, value] of Object.entries(incoming)) {
        if (!/^(tal_|mob_)/.test(key) || /^(mob_uid|mob_uid_secret|mob_name|mob_cat_avatar|mob_cloud_sync_at|mob_ink_)/.test(key)) continue;
        if (typeof value !== 'string' || value.length > 30000) continue;
        total += key.length + value.length;
        if (total > 140000) break;
        state[key] = value;
      }
      await writeVersioned(PREFIX + '/progress/' + uid, { uid, state, updatedAt: now }, 1);
      return res.status(200).json({ ok: true, updatedAt: now, keys: Object.keys(state).length });
    }
    if (action === 'group-create') {
      const title = cleanName(body.title || 'تحدي جماعي');
      const duration = Math.max(5, Math.min(60, Number(body.duration) || 15));
      const questionCount = Math.max(5, Math.min(30, Number(body.questionCount) || 10));
      const id = 'g-' + crypto.randomUUID();
      const mode = body.mode === 'study' ? 'study' : 'challenge';
      const event = { id, type: mode === 'study' ? 'study-room' : 'group-challenge', mode, title, host: uid, hostName: user.name, status: 'open', duration, questionCount, startsAt: now, endsAt: now + duration * 60_000, participants: [uid], createdAt: now };
      await writeVersioned(PREFIX + '/group-challenges/' + id + '/meta', event, 1);
      await addGroupMember(id, uid, user.name);
      return res.status(200).json({ ok: true, event });
    }
    if (action === 'friend-study-create' || action === 'friend-group-create') {
      const target = String(body.target || '');
      const friendRows = await latestRecords(PREFIX + '/friend-requests/');
      const acceptedFriends = [...new Set(friendRows.map(row => row.value).filter(item =>
        item.status === 'accepted' && (item.from === uid || item.to === uid)
      ).map(item => item.from === uid ? item.to : item.from).filter(friendUid => validUid(friendUid) && friendUid !== uid))];
      const invited = action === 'friend-group-create' || target === 'all'
        ? acceptedFriends
        : (validUid(target) && target !== uid && acceptedFriends.includes(target) ? [target] : []);
      if (!invited.length) return res.status(400).json({ error: action === 'friend-group-create' || target === 'all' ? 'ضيفي أصدقاء واقبلي طلباتهم الأول عشان تعملي غرفة.' : 'لازم تكونوا أصدقاء الأول.' });
      const duration = Math.max(5, Math.min(60, Number(body.duration) || 25));
      const id = 'g-' + crypto.randomUUID();
      const isChallenge = action === 'friend-group-create';
      const event = {
        id, type: isChallenge ? 'group-challenge' : 'study-room', mode: isChallenge ? 'challenge' : 'study',
        title: cleanName(body.title || (isChallenge ? 'تحدي الأصدقاء' : 'مذاكرة مع الأصدقاء')),
        host: uid, hostName: user.name, status: 'open', duration, questionCount: 30,
        startsAt: now, endsAt: now + duration * 60_000, participants: [uid], invited,
        private: true, friendOnly: isChallenge || target === 'all', createdAt: now
      };
      await writeVersioned(PREFIX + '/group-challenges/' + id + '/meta', event, 1);
      await addGroupMember(id, uid, user.name);
      return res.status(200).json({ ok: true, event, invitedCount: invited.length });
    }
    if (action === 'group-list') {
      const rows = await latestRecords(PREFIX + '/group-challenges/');
      const candidates = rows.map(row => row.value).filter(value => value && ['group-challenge','study-room'].includes(value.type) && value.status === 'open' && Number(value.endsAt) > now).sort((a,b)=>b.createdAt-a.createdAt);
      const friends = await acceptedFriendUids(uid);
      const groups = [];
      for (const value of candidates) {
        const participants = await groupMemberUids(value.id, value);
        const friendAccess = value.friendOnly === true && friends.has(value.host);
        if (value.private !== true || participants.includes(uid) || (value.invited || []).includes(uid) || friendAccess) {
          groups.push({ ...value, participants, participantCount: participants.length });
        }
      }
      return res.status(200).json({ ok: true, groups: groups.slice(0,100) });
    }
    if (action === 'group-inbox') {
      const rows = await latestRecords(PREFIX + '/group-challenges/');
      const candidates = rows.map(row => row.value).filter(value => value && ['group-challenge','study-room'].includes(value.type) && Number(value.endsAt) > now);
      const friends = await acceptedFriendUids(uid);
      const groups = [];
      for (const value of candidates) {
        const participants = await groupMemberUids(value.id, value);
        const friendAccess = value.friendOnly === true && friends.has(value.host);
        if (participants.includes(uid) || (value.invited || []).includes(uid) || friendAccess) groups.push({ ...value, participants });
      }
      const notifications = [];
      for (const group of groups) {
        if (((group.invited || []).includes(uid) || (group.friendOnly === true && friends.has(group.host))) && !(group.participants || []).includes(uid)) {
          notifications.push({ id: 'invite-' + group.id, kind: 'invite', groupId: group.id, groupTitle: group.title, authorName: group.hostName || 'صديقة', createdAt: group.createdAt || now });
        }
        if (!(group.participants || []).includes(uid)) continue;
        const [testRows, examRows] = await Promise.all([
          latestRecords(PREFIX + '/group-challenges/' + group.id + '/tests/'),
          latestRecords(PREFIX + '/group-challenges/' + group.id + '/exams/')
        ]);
        for (const row of testRows.filter(item => item.path.includes('/meta/') && item.value.author !== uid && now - Number(item.value.createdAt || 0) < 2 * 60 * 60_000)) {
          notifications.push({ id: row.value.id, kind: 'question', groupId: group.id, groupTitle: group.title, authorName: row.value.authorName, question: row.value.question, createdAt: row.value.createdAt });
        }
        for (const row of examRows.filter(item => item.path.includes('/meta/') && item.value.author !== uid && now - Number(item.value.createdAt || 0) < 2 * 60 * 60_000)) {
          notifications.push({ id: row.value.id, kind: 'exam', groupId: group.id, groupTitle: group.title, authorName: row.value.authorName, createdAt: row.value.createdAt, questionCount: (row.value.questions || []).length });
        }
      }
      notifications.sort((a,b)=>b.createdAt-a.createdAt);
      return res.status(200).json({ ok: true, notifications: notifications.slice(0,40) });
    }
    if (action === 'group-join') {
      const id = assertId(body.id);
      const base = PREFIX + '/group-challenges/' + id + '/meta';
      const event = await latestRecord(base);
      const friends = event?.friendOnly === true ? await acceptedFriendUids(uid) : new Set();
      const friendAccess = event?.friendOnly === true && friends.has(event.host);
      if (!event || !['group-challenge','study-room'].includes(event.type) || event.status !== 'open' || Number(event.endsAt) <= now || (event.private === true && !(event.invited || []).includes(uid) && !(await isGroupMember(id, event, uid)) && !friendAccess)) return res.status(404).json({ error: 'التحدي الجماعي انتهى أو الدعوة مش موجهة لحسابك.' });
      await addGroupMember(id, uid, user.name);
      const participants = await groupMemberUids(id, event);
      return res.status(200).json({ ok: true, event: { ...event, participants, participantCount: participants.length } });
    }
    if (action === 'group-state') {
      const id = assertId(body.id);
      const event = await latestRecord(PREFIX + '/group-challenges/' + id + '/meta');
      if (!event || !['group-challenge','study-room'].includes(event.type) || !(await isGroupMember(id, event, uid))) return res.status(404).json({ error: 'انضمي للتحدي الأول.' });
      const memberUids = await groupMemberUids(id, event);
      const rows = await latestRecords(PREFIX + '/group-challenges/' + id + '/scores/');
      const scores = rows.map(row => row.value).filter(Boolean).sort((a,b)=>(b.points||0)-(a.points||0));
      const presenceRows = await latestRecords(PREFIX + '/presence/');
      const presence = new Map(presenceRows.map(row => [row.value.uid, row.value]));
      const participants = memberUids.map(participantUid => {
        const score = scores.find(item => item.uid === participantUid);
        const profile = presence.get(participantUid);
        return { uid: participantUid, name: score?.name || profile?.name || 'مذاكر', points: score?.points || 0, answered: score?.answered || 0, correct: score?.correct || 0, lastMilestoneAt: score?.lastMilestoneAt || 0 };
      });
      const testRows = await latestRecords(PREFIX + '/group-challenges/' + id + '/tests/');
      const tests = await Promise.all(testRows.filter(row => row.path.includes('/meta/')).map(async row => {
        const answers = await latestRecords(PREFIX + '/group-challenges/' + id + '/tests/' + row.value.id + '/answers/');
        const { correctIndex, explanation, ...safeTest } = row.value;
        return { ...safeTest, answers: answers.map(item => item.value), mine: answers.some(item => item.value.uid === uid) };
      }));
      const examRows = await latestRecords(PREFIX + '/group-challenges/' + id + '/exams/');
      const exams = await Promise.all(examRows.filter(row => row.path.includes('/meta/')).map(async row => {
        const answers = await latestRecords(PREFIX + '/group-challenges/' + id + '/exams/' + row.value.id + '/answers/');
        const { questions, ...meta } = row.value;
        return { ...meta, questionCount: Array.isArray(questions) ? questions.length : 0,
          questions: (questions || []).map(q => ({ question: q.question, options: q.options })),
          answers: answers.map(item => ({ uid: item.value.uid, name: item.value.name, score: item.value.score, total: item.value.total })),
          mine: answers.some(item => item.value.uid === uid) };
      }));
      const messageRows = await latestRecords(PREFIX + '/group-challenges/' + id + '/messages/');
      const messages = messageRows.map(row => row.value).sort((a,b)=>a.createdAt-b.createdAt).slice(-30);
      return res.status(200).json({ ok: true, event: { ...event, participants: memberUids, participantCount: memberUids.length }, scores, participants, tests, exams, messages, remaining: Math.max(0, Math.ceil((Number(event.endsAt)-now)/1000)), finished: now >= Number(event.endsAt) });
    }
    if (action === 'group-message') {
      const id = assertId(body.id), event = await latestRecord(PREFIX + '/group-challenges/' + id + '/meta');
      if (!event || !(await isGroupMember(id, event, uid)) || now >= Number(event.endsAt)) return res.status(409).json({ error: 'الغرفة انتهت أو لم تنضمي إليها.' });
      const message = String(body.message || '').replace(/[<>]/g, '').trim().slice(0, 240);
      if (!message) return res.status(400).json({ error: 'اكتبي رسالة قصيرة.' });
      const item = { id: 'm-' + crypto.randomUUID(), uid, name: user.name, message, createdAt: now };
      await writeVersioned(PREFIX + '/group-challenges/' + id + '/messages/' + item.id, item, 1);
      return res.status(200).json({ ok: true, message: item });
    }
    if (action === 'group-test-create') {
      const id = assertId(body.id), event = await latestRecord(PREFIX + '/group-challenges/' + id + '/meta');
      if (!event || !(await isGroupMember(id, event, uid)) || now >= Number(event.endsAt)) return res.status(409).json({ error: 'الغرفة انتهت أو لم تنضمي إليها.' });
      const question = String(body.question || '').replace(/[<>]/g, '').trim().slice(0, 700);
      const options = Array.isArray(body.options) ? body.options.slice(0, 6).map(x => String(x).replace(/[<>]/g, '').slice(0, 180)) : [];
      const correctIndex = Number(body.correctIndex);
      if (!question || options.length < 2 || !Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= options.length) return res.status(400).json({ error: 'بيانات الاختبار غير مكتملة.' });
      const test = { id: 't-' + crypto.randomUUID(), groupId: id, author: uid, authorName: user.name, question, options, correctIndex, explanation: String(body.explanation || '').replace(/[<>]/g, '').slice(0, 500), status: 'open', createdAt: now, endsAt: Math.min(Number(event.endsAt), now + 120000) };
      await writeVersioned(PREFIX + '/group-challenges/' + id + '/tests/' + test.id + '/meta', test, 1);
      return res.status(200).json({ ok: true, test });
    }
    if (action === 'group-test-answer') {
      const id = assertId(body.id), testId = assertId(body.testId), event = await latestRecord(PREFIX + '/group-challenges/' + id + '/meta');
      if (!event || !(await isGroupMember(id, event, uid)) || now >= Number(event.endsAt)) return res.status(409).json({ error: 'الغرفة انتهت أو لم تنضمي إليها.' });
      const base = PREFIX + '/group-challenges/' + id + '/tests/' + testId;
      const test = await latestRecord(base + '/meta');
      if (!test || test.status !== 'open' || now > Number(test.endsAt) || test.author === uid) return res.status(409).json({ error: 'الاختبار لم يعد متاحًا لك.' });
      const answerBase = base + '/answers/' + uid;
      if (await latestRecord(answerBase)) return res.status(409).json({ error: 'إجابتك متسجلة بالفعل.' });
      const selected = Number(body.selected);
      if (!Number.isInteger(selected) || selected < 0 || selected >= test.options.length) return res.status(400).json({ error: 'الإجابة غير صالحة.' });
      const correct = selected === test.correctIndex;
      await writeVersioned(answerBase, { uid, name: user.name, selected, correct, createdAt: now }, 1);
      const scoreBase = PREFIX + '/group-challenges/' + id + '/scores/' + uid;
      const previous = await latestRecord(scoreBase) || { uid, name: user.name, points: 0, answered: 0, correct: 0 };
      await writeVersioned(scoreBase, { ...previous, uid, name: user.name, points: Number(previous.points || 0) + (correct ? 2 : 0), answered: Number(previous.answered || 0) + 1, correct: Number(previous.correct || 0) + (correct ? 1 : 0), updatedAt: now }, 1);
      return res.status(200).json({ ok: true, correct, explanation: test.explanation, correctIndex: test.correctIndex });
    }
    if (action === 'group-exam-create') {
      const id = assertId(body.id), event = await latestRecord(PREFIX + '/group-challenges/' + id + '/meta');
      if (!event || !(await isGroupMember(id, event, uid)) || now >= Number(event.endsAt)) return res.status(409).json({ error: 'التحدي انتهى أو لازم تنضمي له الأول.' });
      const incoming = Array.isArray(body.questions) ? body.questions.slice(0, 25) : [];
      if (incoming.length < 5) return res.status(400).json({ error: 'الامتحان الشامل محتاج 5 أسئلة على الأقل.' });
      const questions = incoming.map(q => {
        const options = Array.isArray(q.options) ? q.options.slice(0, 6).map(v => String(v).slice(0, 180)) : [];
        const correctIndex = Number(q.correctIndex);
        if (!String(q.question || '').trim() || options.length < 2 || !Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= options.length) throw Object.assign(new Error('في سؤال من بنك الأسئلة بياناته غير مكتملة.'), { statusCode: 400 });
        return { question: String(q.question).slice(0, 700), options, correctIndex, explanation: String(q.explanation || '').slice(0, 500) };
      });
      const kind = body.kind === 'quiz-challenge' ? 'quiz-challenge' : 'comprehensive';
      const exam = { id: 'e-' + crypto.randomUUID(), groupId: id, author: uid, authorName: user.name, kind, questions, status: 'open', createdAt: now, endsAt: Math.min(Number(event.endsAt), now + 30 * 60_000) };
      await writeVersioned(PREFIX + '/group-challenges/' + id + '/exams/' + exam.id + '/meta', exam, 1);
      return res.status(200).json({ ok: true, exam: { id: exam.id, questionCount: questions.length } });
    }
    if (action === 'group-exam-answer') {
      const id = assertId(body.id), examId = assertId(body.examId), event = await latestRecord(PREFIX + '/group-challenges/' + id + '/meta');
      if (!event || !(await isGroupMember(id, event, uid)) || now >= Number(event.endsAt)) return res.status(409).json({ error: 'التحدي انتهى أو لازم تنضمي له الأول.' });
      const base = PREFIX + '/group-challenges/' + id + '/exams/' + examId;
      const exam = await latestRecord(base + '/meta');
      if (!exam || now > Number(exam.endsAt)) return res.status(409).json({ error: 'وقت الامتحان انتهى.' });
      const answerBase = base + '/answers/' + uid;
      if (await latestRecord(answerBase)) return res.status(409).json({ error: 'إجاباتك في الامتحان ده متسجلة بالفعل.' });
      const answers = Array.isArray(body.answers) ? body.answers : [];
      if (answers.length !== exam.questions.length) return res.status(400).json({ error: 'جاوبي على كل أسئلة الامتحان قبل التسليم.' });
      let correct = 0;
      const details = answers.map((selected, index) => {
        const value = Number(selected), question = exam.questions[index];
        if (!Number.isInteger(value) || value < 0 || value >= question.options.length) throw Object.assign(new Error('في إجابة غير صالحة.'), { statusCode: 400 });
        const ok = value === question.correctIndex; if (ok) correct += 1;
        return { selected: value, correct: ok, correctIndex: question.correctIndex, explanation: question.explanation };
      });
      const total = exam.questions.length, bonus = 5, earned = correct * 2 + bonus;
      await writeVersioned(answerBase, { uid, name: user.name, score: earned, total, correct, details, submittedAt: now }, 1);
      const scoreBase = PREFIX + '/group-challenges/' + id + '/scores/' + uid;
      const previous = await latestRecord(scoreBase) || { uid, name: user.name, points: 0, answered: 0, correct: 0 };
      await writeVersioned(scoreBase, { ...previous, uid, name: user.name, points: Number(previous.points || 0) + earned, answered: Number(previous.answered || 0) + total, correct: Number(previous.correct || 0) + correct, updatedAt: now }, 1);
      return res.status(200).json({ ok: true, correct, total, bonus, earned, details });
    }
    if (action === 'group-milestone') {
      const id = assertId(body.id);
      const event = await latestRecord(PREFIX + '/group-challenges/' + id + '/meta');
      if (!event || !['group-challenge','study-room'].includes(event.type) || !(await isGroupMember(id, event, uid)) || now >= Number(event.endsAt)) return res.status(409).json({ error: 'التحدي غير نشط أو لم تنضمي إليه.' });
      const base = PREFIX + '/group-challenges/' + id + '/scores/' + uid;
      const previous = await latestRecord(base) || { uid, name: user.name, points: 0, answered: 0, correct: 0, lastMilestoneAt: 0 };
      const lastMilestoneAt = Number(previous.lastMilestoneAt || event.startsAt || event.createdAt || now);
      if (now - lastMilestoneAt < 10 * 60_000) return res.status(409).json({ error: 'مكافأة الالتزام بتتحسب بعد كل 10 دقائق مذاكرة فعلية.' });
      const next = { ...previous, uid, name: user.name, points: Number(previous.points || 0) + 5, lastMilestoneAt: now, updatedAt: now };
      await writeVersioned(base, next, 1);
      return res.status(200).json({ ok: true, points: next.points, earned: 5 });
    }
    if (action === 'challenge-state') {
      const id = assertId(body.id);
      return res.status(200).json({ ok: true, state: await challengeState(id, uid) });
    }
    if (action === 'challenge-answer') {
      const id = assertId(body.id), state = await challengeState(id, uid), questionIndex = Number(body.questionIndex);
      if (state.status !== 'accepted' || !Number.isInteger(questionIndex) || questionIndex < 0 || questionIndex >= 10 || questionIndex !== state.currentIndex) return res.status(409).json({ error: 'السؤال الحالي اتغير. حدّثي التحدي.' });
      if (state.mine) return res.status(409).json({ error: 'إجابتك متسجلة بالفعل.' });
      const selected = Number(body.selected);
      if (!Number.isInteger(selected) || selected < 0 || selected > 5) return res.status(400).json({ error: 'الإجابة غير صالحة.' });
      await writeVersioned(PREFIX + '/challenges/' + id + '/answers/' + questionIndex + '/' + uid, { uid, questionIndex, selected, correct: body.correct === true, createdAt: now }, 1);
      return res.status(200).json({ ok: true });
    }
    if (action === 'challenge-next') {
      const id = assertId(body.id), state = await challengeState(id, uid), questionIndex = Number(body.questionIndex);
      if (!state.bothAnswered || questionIndex !== state.currentIndex || state.nextMine) return res.status(409).json({ error: 'استني الطرفين يجاوبوا قبل السؤال التالي.' });
      await writeVersioned(PREFIX + '/challenges/' + id + '/next/' + questionIndex + '/' + uid, { uid, questionIndex, createdAt: now }, 1);
      return res.status(200).json({ ok: true });
    }
    return res.status(400).json({ error: 'إجراء غير معروف.' });
  } catch (error) {
    const status = Number(error?.statusCode) || 500;
    const detail = String(error?.message || error?.name || '');
    console.error('[social-api]', action, error?.name || 'Error', detail);
    const suspended = /suspend|blocked|quota|usage.?exceed/i.test(detail + ' ' + String(error?.name || ''));
    const message = suspended
      ? 'خدمة الأصدقاء والتحديات متوقفة مؤقتًا لأن مخزن البيانات في Vercel تجاوز حد الاستخدام. يلزم إعادة تفعيله من Vercel.'
      : status === 500 ? 'تعذر إكمال الطلب حاليًا. جربي مرة أخرى.' : error.message;
    return res.status(status).json({ error: message, code: suspended ? 'BLOB_STORE_SUSPENDED' : undefined });
  }
}
