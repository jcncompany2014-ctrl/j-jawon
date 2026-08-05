import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

type Payload = {
  company?: string;
  person?: string;
  phone?: string;
  email?: string;
  type?: string | null;
  message?: string;
};

const LIMITS = { company: 100, person: 100, phone: 40, email: 200, type: 60, message: 4000 };

function clean(v: unknown, max: number) {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

export async function POST(req: Request) {
  let body: Payload;
  try {
    body = (await req.json()) as Payload;
  } catch {
    return NextResponse.json({ error: '잘못된 요청입니다.' }, { status: 400 });
  }

  const data = {
    company: clean(body.company, LIMITS.company),
    person: clean(body.person, LIMITS.person),
    phone: clean(body.phone, LIMITS.phone),
    email: clean(body.email, LIMITS.email),
    type: clean(body.type, LIMITS.type),
    message: clean(body.message, LIMITS.message),
  };

  if (!data.company || !data.person || !data.phone) {
    return NextResponse.json({ error: '회사명·담당자·연락처는 필수입니다.' }, { status: 400 });
  }
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return NextResponse.json({ error: '이메일 형식을 확인해 주세요.' }, { status: 400 });
  }

  const webhook = process.env.INQUIRY_WEBHOOK_URL;

  // 수신 채널이 없으면 접수된 척하지 않는다 — 문의가 조용히 사라지는 쪽이 더 나쁘다.
  if (!webhook) {
    console.error('[inquiry] INQUIRY_WEBHOOK_URL 미설정 — 문의를 전달할 수 없습니다.', {
      company: data.company,
      person: data.person,
    });
    return NextResponse.json(
      { error: '온라인 접수가 아직 연결되지 않았습니다.' },
      { status: 503 }
    );
  }

  try {
    const res = await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source: 'j-jawon.co.kr 견적문의',
        receivedAt: new Date().toISOString(),
        ...data,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`webhook responded ${res.status}`);
  } catch (err) {
    console.error('[inquiry] 웹훅 전달 실패', err);
    return NextResponse.json({ error: '전송 중 오류가 발생했습니다.' }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
