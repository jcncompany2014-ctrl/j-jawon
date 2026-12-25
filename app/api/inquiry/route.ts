import { createHash, randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import { COMPANY, INQUIRY_CYCLES, INQUIRY_TOPICS, INQUIRY_TYPES, INQUIRY_VOLUMES } from '@/lib/content';
import { INQUIRY_LIMITS as LIMITS, INQUIRY_MAX_BYTES, INQUIRY_TRAP } from '@/lib/inquiry';

/**
 * 견적 문의 수신. 화면의 양식(JSON)과 자바스크립트 없이 제출된 폼(urlencoded)을 같은 길로 받는다.
 *
 *   출처 확인 → 크기 확인 → 허니팟 → 입력 검사 → 횟수 제한 → 수신 주소(INQUIRY_WEBHOOK_URL)로 전달
 *
 * 응답: 200 접수 · 400 입력을 고쳐야 함(허니팟 포함) · 403 다른 사이트에서 옴 · 413 너무 큼 · 415 모르는 형식 ·
 *       429 너무 자주 · 502 전달 실패 · 503 수신 주소 없음. 실패에는 call(전화로 안내할지)과 tel 이 같이 간다.
 *
 * - 받은 내용은 이 서버에 저장하지 않는다. 수신 주소로 한 번 전달하고 끝이다.
 * - 수신 주소가 없거나 전달이 실패하면 접수된 척하지 않는다 — 손님에게 전화번호를 안내한다.
 *   문의가 조용히 사라지는 쪽이 더 나쁘다.
 * - 기록(console)에는 사람 이름·연락처·수신 주소를 남기지 않는다. 무슨 일이 있었는지만 남긴다.
 */

export const runtime = 'nodejs';
/** 전달을 한 번 더 시도하는 시간까지 넉넉히. */
export const maxDuration = 20;

type Fail = {
  ok: false;
  status: number;
  error: string;
  /** 전화로 안내해야 하는 실패(우리 쪽 문제)인가. 입력을 고치면 되는 실패는 false. */
  call: boolean;
  retryAfter?: number;
};
type Result = { ok: true } | Fail;

const fail = (status: number, error: string, call = false, retryAfter?: number): Fail => ({
  ok: false,
  status,
  error,
  call,
  retryAfter,
});

/* ─── 출처 확인 ──────────────────────────────────────────────────────── */

/**
 * 이 사이트의 화면에서 보낸 요청만 받는다. 브라우저는 POST 에 Origin(없으면 Referer)을 붙인다 —
 * 그 주소의 호스트가 이 요청이 도착한 호스트와 같아야 한다. 다른 사이트에 심어 둔 폼이나
 * 출처를 안 붙이는 단순한 자동 프로그램이 여기서 걸린다. (출처를 꾸며 보내는 프로그램은 못 막는다.)
 */
function fromThisSite(req: Request): boolean {
  if (req.headers.get('sec-fetch-site') === 'cross-site') return false;
  const here = (req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? '').split(',')[0].trim().toLowerCase();
  const allowed = new Set([here, (process.env.SITE_HOST ?? '').toLowerCase()].filter(Boolean));
  const from = req.headers.get('origin') ?? req.headers.get('referer');
  if (!from || from === 'null') return false;
  try {
    return allowed.has(new URL(from).host.toLowerCase());
  } catch {
    return false;
  }
}

/* ─── 횟수 제한 ──────────────────────────────────────────────────────── */

/**
 * 같은 곳에서 짧은 시간에 반복해 보내는 것을 막는다 — 한 곳당 10분에 5건, 전체 10분에 60건.
 *
 * 한계: 기록이 이 서버 프로세스의 메모리에만 있다. 서버리스(Vercel)에서는 요청이 여러 인스턴스로
 * 나뉘고, 쉬던 인스턴스는 메모리를 비운 채 다시 뜬다. 그래서 여기 적힌 숫자는 "인스턴스 하나가 본 것"
 * 기준이고, 작정하고 보내는 쪽은 이보다 많이 보낼 수 있다. 실수로 여러 번 누르는 사람과 단순한
 * 자동 프로그램을 거르는 용도다. 확실히 막으려면 Vercel 방화벽의 횟수 제한 규칙처럼 인스턴스 밖에서
 * 세는 장치가 필요하다(회사 계정에서 켜야 한다).
 *
 * 접속 주소(IP)는 그대로 두지 않는다. 프로세스마다 새로 만드는 값(SALT)과 섞어 알아볼 수 없는
 * 값으로 바꿔서, 시각만 10분 동안 기억했다가 지운다.
 */
const WINDOW_MS = 10 * 60_000;
const MAX_PER_SOURCE = 5;
const MAX_TOTAL = 60;
const SALT = randomBytes(16);
const bySource = new Map<string, number[]>();
let total: number[] = [];

function sourceKey(req: Request): string {
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown';
  return createHash('sha256').update(SALT).update(ip).digest('base64url').slice(0, 22);
}

/** 넘었으면 몇 초 뒤에 다시 보낼 수 있는지, 아니면 0(그리고 이번 요청을 센다). */
function overLimit(key: string, now = Date.now()): number {
  const fresh = (t: number) => now - t < WINDOW_MS;
  total = total.filter(fresh);
  for (const [k, v] of bySource) {
    const kept = v.filter(fresh);
    if (kept.length) bySource.set(k, kept);
    else bySource.delete(k);
  }
  const mine = bySource.get(key) ?? [];
  const wait = (oldest: number) => Math.max(1, Math.ceil((WINDOW_MS - (now - oldest)) / 1000));
  if (mine.length >= MAX_PER_SOURCE) return wait(mine[0]);
  if (total.length >= MAX_TOTAL) return wait(total[0]);
  mine.push(now);
  bySource.set(key, mine);
  total.push(now);
  return 0;
}

/* ─── 입력 ───────────────────────────────────────────────────────────── */

/** 양식이 보내는 값. JSON 과 폼이 같은 이름을 쓴다. */
type Input = {
  company: string;
  person: string;
  phone: string;
  email: string;
  topic: string;
  materials: string[];
  volume: string;
  cycle: string;
  notes: string;
  consent: boolean;
  trap: string;
};

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const yes = (v: unknown) => v === true || v === 'on' || v === 'true' || v === '1' || v === 'yes';

function fromJson(o: Record<string, unknown>): Input {
  return {
    company: str(o.company),
    person: str(o.person),
    phone: str(o.phone),
    email: str(o.email),
    topic: str(o.topic),
    materials: Array.isArray(o.materials) ? o.materials.slice(0, 12).map(str) : [],
    volume: str(o.volume),
    cycle: str(o.cycle),
    notes: str(o.notes),
    consent: yes(o.consent),
    trap: str(o[INQUIRY_TRAP]),
  };
}

function fromForm(f: URLSearchParams): Input {
  return {
    company: str(f.get('company')),
    person: str(f.get('person')),
    phone: str(f.get('phone')),
    email: str(f.get('email')),
    topic: str(f.get('topic')),
    materials: f.getAll('material').slice(0, 12).map(str),
    volume: str(f.get('volume')),
    cycle: str(f.get('cycle')),
    notes: str(f.get('notes')),
    consent: yes(f.get('consent')),
    trap: str(f.get(INQUIRY_TRAP)),
  };
}

/** 검사를 통과한 문의. 수신 주소가 받는 모양(company·person·phone·email·type·message)은 예전과 같고 topic 이 더해졌다. */
type Inquiry = {
  topic: string;
  company: string;
  person: string;
  phone: string;
  email: string;
  type: string;
  message: string;
};

const TOO_LONG = '내용이 너무 깁니다. 줄여서 다시 보내 주세요.';

function check(input: Input): Inquiry | Fail {
  if (!input.company || !input.person || !input.phone) return fail(400, '회사명·담당자·연락처를 적어 주세요.');
  if (
    input.company.length > LIMITS.company ||
    input.person.length > LIMITS.person ||
    input.phone.length > LIMITS.phone ||
    input.email.length > LIMITS.email ||
    input.notes.length > LIMITS.notes
  ) {
    return fail(400, TOO_LONG);
  }
  if ((input.phone.match(/\d/g) ?? []).length < 7) return fail(400, '연락처를 확인해 주세요.');
  if (input.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) return fail(400, '이메일 형식을 확인해 주세요.');
  if (!input.consent) return fail(400, '개인정보 수집·이용에 동의해 주세요.');

  // 고르는 칸은 목록에 있는 값만 받는다 — 목록 밖의 글은 버린다.
  const topic = INQUIRY_TOPICS.find((t) => t.key === input.topic) ?? INQUIRY_TOPICS[0];
  // 화면의 품목 칸은 value 로 유형 이름(예: '비철금속 매각')을 보낸다. 키로 와도 받는다.
  const picked = INQUIRY_TYPES.filter((t) => input.materials.some((m) => m === t.key || m === t.type));
  const volume = INQUIRY_VOLUMES.find((v) => v.key === input.volume);
  const cycle = INQUIRY_CYCLES.find((c) => c.key === input.cycle);
  const once = cycle?.key === 'once';

  const type = picked.map((t) => t.type).join(' · ').slice(0, LIMITS.type);
  const message = [
    picked.length && `품목: ${picked.map((t) => t.label).join(', ')}`,
    volume && `${once ? '총' : '월'} 예상 물량: ${volume.label}톤`,
    cycle && `반출 주기: ${cycle.label}`,
    input.notes && `메모: ${input.notes}`,
  ]
    .filter(Boolean)
    .join('\n');
  if (message.length > LIMITS.message) return fail(400, TOO_LONG);

  return {
    topic: topic.label,
    company: input.company,
    person: input.person,
    phone: input.phone,
    email: input.email,
    type,
    message,
  };
}

/* ─── 전달 ───────────────────────────────────────────────────────────── */

/** 한국 시간으로 '2026-12-25 14:03' */
const kst = (d: Date) => new Date(d.getTime() + 9 * 3600_000).toISOString().slice(0, 16).replace('T', ' ');

/** 받는 사람이 그대로 읽는 요약. Slack 같은 메신저는 이 글(text)만 보여 준다. */
function summary(q: Inquiry, at: Date): string {
  return [
    `[${COMPANY.nameKo} 홈페이지 문의] ${q.topic}`,
    `회사: ${q.company}`,
    `담당: ${q.person}`,
    `연락처: ${q.phone}`,
    q.email && `이메일: ${q.email}`,
    q.type && `유형: ${q.type}`,
    q.message,
    `접수: ${kst(at)} (한국 시간)`,
  ]
    .filter(Boolean)
    .join('\n');
}

/**
 * 수신 주소의 종류에 맞춘 본문.
 * - Slack·Google Chat: 정해진 칸만 받는다(Google Chat 은 모르는 칸이 있으면 거절한다) → text 만.
 *   Slack 은 < > & 를 명령으로 읽으므로 글자로 바꿔 보낸다(@channel 호출 같은 장난을 막는다).
 * - Discord: content 칸에 넣는다.
 * - 그 밖(Make·Zapier·사내 수신 주소): 칸별 값과 text 를 같이 보낸다.
 */
function bodyFor(url: URL, q: Inquiry, at: Date): Record<string, unknown> {
  const text = summary(q, at);
  const host = url.hostname.toLowerCase();
  if (host === 'slack.com' || host.endsWith('.slack.com')) {
    return { text: text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') };
  }
  if (host === 'chat.googleapis.com') return { text };
  if (host === 'discord.com' || host === 'discordapp.com') {
    return url.pathname.endsWith('/slack') ? { text } : { content: text.slice(0, 1900) };
  }
  return { text, source: `${COMPANY.nameKo} 홈페이지 견적문의`, receivedAt: at.toISOString(), ...q };
}

const UNAVAILABLE = '지금은 온라인 접수를 받을 수 없습니다.';

async function deliver(q: Inquiry): Promise<Result> {
  const raw = process.env.INQUIRY_WEBHOOK_URL?.trim();
  if (!raw) {
    console.error('[inquiry] 수신 주소(INQUIRY_WEBHOOK_URL)가 없어 문의를 전달하지 못했습니다.');
    return fail(503, UNAVAILABLE, true);
  }
  let url: URL;
  try {
    url = new URL(raw);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('protocol');
  } catch {
    console.error('[inquiry] 수신 주소(INQUIRY_WEBHOOK_URL)의 형식이 잘못되어 문의를 전달하지 못했습니다.');
    return fail(503, UNAVAILABLE, true);
  }

  const body = JSON.stringify(bodyFor(url, q, new Date()));
  // 받는 쪽이 잠깐 안 되는 경우(연결 실패·5xx)에만 한 번 더 보낸다. 4xx 는 다시 보내도 같다.
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        // 다른 주소로 넘기는 응답은 실패로 본다 — 따라가면 POST 가 GET 으로 바뀌어 전달된 척만 할 수 있다.
        redirect: 'error',
        signal: AbortSignal.timeout(7_000),
      });
      if (res.ok) return { ok: true };
      console.error(`[inquiry] 수신 주소가 ${res.status} 로 답했습니다(${attempt}번째 시도).`);
      if (res.status < 500) break;
    } catch (err) {
      // 오류 내용에 수신 주소가 섞여 나올 수 있어 종류만 남긴다.
      console.error(`[inquiry] 수신 주소에 연결하지 못했습니다(${attempt}번째 시도): ${err instanceof Error ? err.name : 'error'}`);
    }
    if (attempt === 1) await new Promise((r) => setTimeout(r, 600));
  }
  return fail(502, '문의를 전달하지 못했습니다.', true);
}

async function handle(req: Request, input: Input): Promise<Result> {
  // 허니팟에 값이 있으면 자동 프로그램으로 보고 전달하지 않는다. 그래도 받은 척은 하지 않는다 —
  // 혹시 사람이었다면(자동 채우기 등) 문의가 조용히 사라지면 안 되므로 전화번호를 안내한다.
  if (input.trap) {
    console.warn('[inquiry] 허니팟에 걸린 요청을 전달하지 않았습니다.');
    return fail(400, '문의를 보내지 못했습니다.', true);
  }
  const q = check(input);
  if ('ok' in q) return q;

  const wait = overLimit(sourceKey(req));
  if (wait) return fail(429, '짧은 시간에 여러 번 보내셨습니다. 잠시 뒤 다시 보내 주세요.', true, wait);

  return deliver(q);
}

/* ─── 응답 ───────────────────────────────────────────────────────────── */

const NO_STORE = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };

function json(r: Result) {
  if (r.ok) return NextResponse.json({ ok: true }, { headers: NO_STORE });
  return NextResponse.json(
    { error: r.error, call: r.call, tel: COMPANY.tel },
    { status: r.status, headers: { ...NO_STORE, ...(r.retryAfter ? { 'Retry-After': String(r.retryAfter) } : {}) } }
  );
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** 자바스크립트 없이 제출한 사람에게 돌려줄 한 장짜리 안내. JSON 을 그대로 보여주지 않는다. */
function page(r: Result) {
  const title = r.ok ? '문의가 접수되었습니다' : r.call ? '온라인 접수를 받지 못했습니다' : '입력 내용을 확인해 주세요';
  const body = r.ok
    ? '영업일 기준 24시간 안에 담당자가 연락드립니다.'
    : r.call
      ? `${esc(r.error)} 번거로우시겠지만 전화로 접수해 주세요.`
      : `${esc(r.error)} 돌아가서 고친 뒤 다시 보내 주세요.`;
  const tel = COMPANY.tel.replace(/-/g, '');
  const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} · ${esc(COMPANY.nameKo)}</title>
<style>body{margin:0;font-family:system-ui,'Pretendard',sans-serif;background:#f5f6f6;color:#0f1419;display:grid;place-items:center;min-height:100vh;padding:24px}main{max-width:520px}h1{font-size:28px;letter-spacing:-.03em;margin:0 0 12px}p{font-size:17px;line-height:1.7;color:#38424b;margin:0 0 24px}a{display:inline-block;margin:0 10px 10px 0;padding:14px 20px;background:#0054a6;color:#fff;text-decoration:none;font-weight:700}a.l{background:transparent;color:#0f1419;border:1px solid #0f1419}</style></head>
<body><main><h1>${title}</h1><p>${body}</p><a href="tel:${tel}">${esc(COMPANY.tel)} 전화</a><a class="l" href="/#inquiry">돌아가기</a></main></body></html>`;
  return new NextResponse(html, {
    status: r.ok ? 200 : r.status,
    headers: {
      ...NO_STORE,
      'Content-Type': 'text/html; charset=utf-8',
      ...(!r.ok && r.retryAfter ? { 'Retry-After': String(r.retryAfter) } : {}),
    },
  });
}

const BAD = '잘못된 요청입니다.';

export async function POST(req: Request) {
  const ct = (req.headers.get('content-type') ?? '').toLowerCase();
  // 자바스크립트가 꺼진 채 폼이 그대로 제출됨
  const isForm = ct.includes('application/x-www-form-urlencoded');
  const reply = isForm ? page : json;

  if (!fromThisSite(req)) return reply(fail(403, BAD));
  if (!isForm && !ct.includes('application/json')) return reply(fail(415, BAD));

  // 큰 본문은 읽기 전에(길이가 적혀 있으면), 그리고 읽은 뒤에 한 번 더 거른다.
  if (Number(req.headers.get('content-length') ?? 0) > INQUIRY_MAX_BYTES) return reply(fail(413, TOO_LONG));
  let raw: string;
  try {
    raw = await req.text();
  } catch {
    return reply(fail(400, BAD));
  }
  if (Buffer.byteLength(raw) > INQUIRY_MAX_BYTES) return reply(fail(413, TOO_LONG));

  let input: Input;
  if (isForm) {
    input = fromForm(new URLSearchParams(raw));
  } else {
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return reply(fail(400, BAD));
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return reply(fail(400, BAD));
    input = fromJson(parsed as Record<string, unknown>);
  }

  return reply(await handle(req, input));
}
