import { NextResponse } from 'next/server';
import { COMPANY, INQUIRY_CYCLES, INQUIRY_TYPES, INQUIRY_VOLUMES } from '@/lib/content';

export const runtime = 'nodejs';

type Payload = {
  company?: string;
  person?: string;
  phone?: string;
  email?: string;
  type?: string | null;
  message?: string;
};

type Result = { ok: true } | { ok: false; status: number; error: string };

const LIMITS = { company: 100, person: 100, phone: 40, email: 200, type: 60, message: 4000 };

function clean(v: unknown, max: number) {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

/**
 * 자바스크립트 없이 폼이 그대로 제출된 경우(urlencoded). 화면의 구성기가 JSON 으로 만들어
 * 보내는 것과 같은 모양(type, message)으로 맞춘다.
 */
function fromForm(f: FormData): Payload {
  const label = <T extends { key: string; label: string }>(list: readonly T[], key: FormDataEntryValue | null) =>
    list.find((x) => x.key === key)?.label ?? '';
  const materials = f
    .getAll('material')
    // 화면의 품목 칸은 value 로 유형 이름(예: '비철금속 매각')을 보낸다. 키로 와도 받는다.
    .map((k) => INQUIRY_TYPES.find((t) => t.type === k || t.key === k)?.type)
    .filter(Boolean);
  const volume = label(INQUIRY_VOLUMES, f.get('volume'));
  const cycle = label(INQUIRY_CYCLES, f.get('cycle'));
  const notes = typeof f.get('notes') === 'string' ? String(f.get('notes')) : '';
  return {
    company: String(f.get('company') ?? ''),
    person: String(f.get('person') ?? ''),
    phone: String(f.get('phone') ?? ''),
    email: String(f.get('email') ?? ''),
    type: materials.join(', '),
    message: [volume && `예상 물량: 월 ${volume}톤`, cycle && `발생 주기: ${cycle}`, notes && `내용: ${notes}`]
      .filter(Boolean)
      .join('\n'),
  };
}

async function handle(body: Payload): Promise<Result> {
  const data = {
    company: clean(body.company, LIMITS.company),
    person: clean(body.person, LIMITS.person),
    phone: clean(body.phone, LIMITS.phone),
    email: clean(body.email, LIMITS.email),
    type: clean(body.type, LIMITS.type),
    message: clean(body.message, LIMITS.message),
  };

  if (!data.company || !data.person || !data.phone) {
    return { ok: false, status: 400, error: '회사명·담당자·연락처는 필수입니다.' };
  }
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return { ok: false, status: 400, error: '이메일 형식을 확인해 주세요.' };
  }

  const webhook = process.env.INQUIRY_WEBHOOK_URL;

  // 수신 채널이 없으면 접수된 척하지 않는다 — 문의가 조용히 사라지는 쪽이 더 나쁘다.
  if (!webhook) {
    console.error('[inquiry] INQUIRY_WEBHOOK_URL 미설정 — 문의를 전달할 수 없습니다.', {
      company: data.company,
      person: data.person,
    });
    return { ok: false, status: 503, error: '온라인 접수가 아직 연결되지 않았습니다.' };
  }

  try {
    const res = await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source: 'j-jawon.co.kr 견적문의', receivedAt: new Date().toISOString(), ...data }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`webhook responded ${res.status}`);
  } catch (err) {
    console.error('[inquiry] 웹훅 전달 실패', err);
    return { ok: false, status: 502, error: '전송 중 오류가 발생했습니다.' };
  }
  return { ok: true };
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** 자바스크립트 없이 제출한 사람에게 돌려줄 한 장짜리 안내. JSON 을 그대로 보여주지 않는다. */
function page(r: Result) {
  const title = r.ok ? '문의가 접수되었습니다' : r.status === 400 ? '입력 내용을 확인해 주세요' : '온라인 접수를 받지 못했습니다';
  const body = r.ok
    ? '영업일 기준 24시간 안에 담당자가 연락드립니다.'
    : `${esc(r.error)} 급한 건은 전화로 연락 주세요.`;
  const tel = COMPANY.tel.replace(/-/g, '');
  const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · ${esc(COMPANY.nameKo)}</title>
<style>body{margin:0;font-family:system-ui,'Pretendard',sans-serif;background:#f5f6f6;color:#0f1419;display:grid;place-items:center;min-height:100vh;padding:24px}main{max-width:520px}h1{font-size:28px;letter-spacing:-.03em;margin:0 0 12px}p{font-size:17px;line-height:1.7;color:#38424b;margin:0 0 24px}a{display:inline-block;margin-right:10px;padding:14px 20px;background:#0a3ac8;color:#fff;text-decoration:none;font-weight:700}a.l{background:transparent;color:#0f1419;border:1px solid #0f1419}</style></head>
<body><main><h1>${title}</h1><p>${body}</p><a href="tel:${tel}">${esc(COMPANY.tel)} 전화</a><a class="l" href="/#inquiry">돌아가기</a></main></body></html>`;
  return new NextResponse(html, { status: r.ok ? 200 : r.status, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

export async function POST(req: Request) {
  const ct = req.headers.get('content-type') ?? '';

  // 자바스크립트가 꺼진 채 폼이 그대로 제출됨
  if (ct.includes('application/x-www-form-urlencoded') || ct.includes('multipart/form-data')) {
    let form: FormData;
    try {
      form = await req.formData();
    } catch {
      return page({ ok: false, status: 400, error: '잘못된 요청입니다.' });
    }
    return page(await handle(fromForm(form)));
  }

  let body: Payload;
  try {
    body = (await req.json()) as Payload;
  } catch {
    return NextResponse.json({ error: '잘못된 요청입니다.' }, { status: 400 });
  }
  const r = await handle(body);
  return r.ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: r.error }, { status: r.status });
}
