'use client';

import Image from 'next/image';
import { useRef, useState, useSyncExternalStore, useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { COMPANY, CONTACT_INFO, INQUIRY_CYCLES, INQUIRY_TYPES, INQUIRY_VOLUMES } from '@/lib/content';
import { PHOTOS } from '@/lib/images';
import { EASE_OUT } from './motion-primitives';

type Status = 'idle' | 'sending' | 'sent' | 'error';
const EMPTY = { company: '', person: '', phone: '', email: '', notes: '' };
type Field = keyof typeof EMPTY;

const STEPS = [
  { no: '01', label: '품목' },
  { no: '02', label: '물량 · 주기' },
  { no: '03', label: '연락처' },
] as const;

const TEL = COMPANY.tel.replace(/-/g, '');

// 하이드레이션이 끝났는지. 서버와 첫 렌더는 false(모든 단계를 펼쳐 둔다), 그다음 true.
const noop = () => () => {};
const useEnhanced = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false
  );

/**
 * 견적 문의 — 한 <form> 안의 3단계 구성기(품목 → 물량·주기 → 연락처)와 옆의 견적 요청서.
 *
 * - 모든 입력은 처음부터 DOM 에 있다. 스크립트가 붙기 전에는 세 단계가 모두 펼쳐져 있고,
 *   붙은 뒤에야 한 단계씩 보여 준다(단계 이동은 덧붙인 기능).
 * - API 계약은 그대로: { company, person, phone, email, type, message }. 품목 선택이 type 이 되고,
 *   물량·주기·메모는 message 로 들어간다.
 * - 가격·예상 견적은 계산하지 않는다. 받는 곳(INQUIRY_WEBHOOK_URL)이 없으면 API 가 503 을 주고,
 *   접수된 척하지 않고 전화번호를 안내한다 — 문의가 조용히 사라지는 쪽이 더 나쁘다.
 */
export function Inquiry() {
  const enhanced = useEnhanced();
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const [materials, setMaterials] = useState<string[]>([]);
  const [volume, setVolume] = useState<string | null>(null);
  const [cycle, setCycle] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);
  const stepRefs = useRef<(HTMLFieldSetElement | null)[]>([]);
  const mainRef = useRef<HTMLDivElement>(null);

  const set = (k: Field) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  // ── 요약(견적 요청서)에 쓰는 값 ──
  const picked = INQUIRY_TYPES.filter((t) => materials.includes(t.key));
  const once = cycle === 'once';
  const vol = INQUIRY_VOLUMES.find((v) => v.key === volume);
  const volText = vol ? `${once ? '총' : '월'} ${vol.label}톤` : null;
  const cycleText = INQUIRY_CYCLES.find((c) => c.key === cycle)?.label ?? null;
  const required = [form.company, form.person, form.phone].filter((v) => v.trim()).length;
  const anySet = !!(picked.length || volText || cycleText || form.notes.trim() || required || form.email.trim());

  const type = picked.length ? picked.map((t) => t.type).join(' · ') : null;
  const message = [
    picked.length && `품목: ${picked.map((t) => t.label).join(', ')}`,
    volText && `${once ? '총' : '월'} 예상 물량: ${vol!.label}톤`,
    cycleText && `반출 주기: ${cycleText}`,
    form.notes.trim() && `메모: ${form.notes.trim()}`,
  ]
    .filter(Boolean)
    .join('\n');

  // 화면 낭독기에는 선택(품목·물량·주기)이 바뀔 때만 알린다 — 타이핑마다 읽으면 시끄럽다.
  const live = `요청서: 품목 ${picked.length ? picked.map((t) => t.label).join(', ') : '미선택'}, 물량 ${volText ?? '미선택'}, 주기 ${cycleText ?? '미선택'}`;

  // 사업 카드에서 넘어오면 그 품목을 1단계에 미리 골라 둔다. 단계는 1단계 그대로 — 고른 것이 보여야 한다.
  useEffect(() => {
    const onPick = (e: Event) => {
      const key = (e as CustomEvent<{ material?: string }>).detail?.material;
      if (!key || !INQUIRY_TYPES.some((t) => t.key === key)) return;
      setMaterials([key]);
      setStep(0);
    };
    window.addEventListener('jj:inquiry', onPick);
    return () => window.removeEventListener('jj:inquiry', onPick);
  }, []);

  function toggle(key: string) {
    setMaterials((m) => (m.includes(key) ? m.filter((k) => k !== key) : [...m, key]));
  }

  function go(n: number) {
    setStep(n);
    requestAnimationFrame(() => {
      // 폰에서는 버튼이 요청서 아래에 있어 새 단계가 화면 위로 지나가 있다 — 단계 머리로 데려간다.
      const main = mainRef.current;
      if (main && main.getBoundingClientRect().top < 0) {
        const lenis = (window as unknown as { __lenis?: { scrollTo: (t: HTMLElement, o?: { offset?: number }) => void } }).__lenis;
        if (lenis) lenis.scrollTo(main, { offset: -88 });
        else main.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
      }
      // 새 단계의 묶음(fieldset)으로 초점을 옮겨 단계 이름(legend)이 읽히게 한다.
      stepRefs.current[n]?.focus({ preventScroll: true });
    });
  }

  // 1·2단계의 글 입력칸에서 Enter 를 누르면 보내지 말고 다음 단계로.
  function onKeyDown(e: React.KeyboardEvent<HTMLFormElement>) {
    const t = e.target as HTMLElement;
    if (!enhanced || step >= 2 || e.key !== 'Enter' || t.tagName !== 'INPUT') return;
    e.preventDefault();
    go(step + 1);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === 'sending') return;
    if (enhanced && step < 2) {
      go(step + 1);
      return;
    }
    setStatus('sending');
    setError(null);
    try {
      const res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company: form.company,
          person: form.person,
          phone: form.phone,
          email: form.email,
          type,
          message,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? '보내지 못했습니다.');
      setStatus('sent');
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : '보내지 못했습니다.');
    }
  }

  function reset() {
    setForm(EMPTY);
    setMaterials([]);
    setVolume(null);
    setCycle(null);
    setStep(0);
    setStatus('idle');
    setError(null);
  }

  const hide = (i: number) => enhanced && step !== i;
  const today = enhanced
    ? new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\.\s?/g, '.').replace(/\.$/, '')
    : '';

  return (
    <section id="inquiry" className="section on-white inquiry">
      <div className="shell">
        <header className="section-head inq-head">
          <p className="kicker">견적 · 상담</p>
          <h2 className="display">
            품목과 물량만
            <br />
            알려주세요
          </h2>
          <div className="inq-lede">
            <p className="lede">
              영업일 기준 24시간 안에 회신합니다. 정기 반출, 일회성 대량 처리, 공장 철거·설비 매입 모두 현장 실사 후 서면 견적으로 드립니다.
            </p>
            {/* 연락처는 버튼 뒤에 숨기지 않는다 — 전화가 제일 빠른 길이다 */}
            <dl className="inq-contacts">
              {CONTACT_INFO.map((c) => (
                <div key={c.k} className={c.k === '대표전화' ? 'is-tel' : undefined}>
                  <dt className="figtag">{c.k}</dt>
                  <dd className={c.k === '대표전화' ? 'num' : undefined}>
                    {'href' in c && c.href ? <a href={c.href}>{c.v}</a> : c.v}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </header>

        <AnimatePresence mode="wait" initial={false}>
          {status === 'sent' ? (
            <motion.div
              key="done"
              className="inq-done"
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT }}
              role="status"
            >
              <p className="figtag inq-done-tag">접수됨 · RFQ</p>
              <h3>문의가 접수되었습니다</h3>
              <p>
                영업일 기준 24시간 안에 담당자가 연락드립니다. 급한 건은 <a href={`tel:${TEL}`}>{COMPANY.tel}</a>로 전화 주세요.
              </p>
              <button type="button" className="btn btn-line dark" onClick={reset}>
                <span>새 문의 작성</span>
              </button>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              className={`inq-form${enhanced ? ' is-enhanced' : ''}`}
              action="/api/inquiry"
              method="post"
              onSubmit={onSubmit}
              onKeyDown={onKeyDown}
              aria-label="견적 요청"
              initial={false}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="inq-main" ref={mainRef}>
                {/* 단계 표시 — 스크립트가 붙으면 눌러서 이동할 수 있다 */}
                <ol className="inq-steps" aria-label="단계">
                  {STEPS.map((s, i) => {
                    const done =
                      i === 0 ? picked.length > 0 : i === 1 ? !!(volText || cycleText) : required === 3;
                    const inner = (
                      <>
                        <span className="inq-step-no num">{s.no}</span>
                        <span className="inq-step-l">{s.label}</span>
                        {done && (
                          <>
                            <span className="inq-step-ok" aria-hidden="true" />
                            <span className="sr-only">(입력함)</span>
                          </>
                        )}
                      </>
                    );
                    return (
                      <li key={s.no} className={`${enhanced && step === i ? 'is-current' : ''}${done ? ' is-done' : ''}`}>
                        {enhanced ? (
                          <button type="button" aria-current={step === i ? 'step' : undefined} onClick={() => go(i)}>
                            {inner}
                          </button>
                        ) : (
                          <span>{inner}</span>
                        )}
                      </li>
                    );
                  })}
                </ol>

                {/* ── 1단계: 품목 ── */}
                <fieldset
                  className="inq-step"
                  hidden={hide(0)}
                  tabIndex={-1}
                  ref={(el) => {
                    stepRefs.current[0] = el;
                  }}
                >
                  <legend className="inq-legend">
                    <span className="figtag">단계 01</span>
                    어떤 품목인가요?
                  </legend>
                  <p className="inq-hint">여러 개를 골라도 됩니다.</p>
                  <div className="mat-grid">
                    {INQUIRY_TYPES.map((t) => {
                      const on = materials.includes(t.key);
                      return (
                        <label key={t.key} className={`mat${on ? ' is-on' : ''}${t.photo ? '' : ' is-etc'}`}>
                          <input
                            type="checkbox"
                            name="material"
                            value={t.type}
                            checked={on}
                            onChange={() => toggle(t.key)}
                            className="mat-input"
                          />
                          <span className={`mat-photo${on && t.photo ? ' vf' : ''}`} aria-hidden="true">
                            {t.photo ? (
                              <Image
                                src={`/images/${t.photo}.webp`}
                                alt=""
                                fill
                                sizes="(max-width: 640px) 50vw, (max-width: 1080px) 33vw, 260px"
                                placeholder="blur"
                                blurDataURL={PHOTOS[t.photo].blurDataURL}
                                style={{ objectFit: 'cover' }}
                              />
                            ) : (
                              <span className="mat-etc-mark">+</span>
                            )}
                          </span>
                          <span className="mat-body">
                            <span className="mat-label">{t.label}</span>
                            <span className="mat-en">{t.hint ?? t.en}</span>
                          </span>
                          <span className="mat-check" aria-hidden="true" />
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                {/* ── 2단계: 물량 · 주기 ── */}
                <fieldset
                  className="inq-step"
                  hidden={hide(1)}
                  tabIndex={-1}
                  ref={(el) => {
                    stepRefs.current[1] = el;
                  }}
                >
                  <legend className="inq-legend">
                    <span className="figtag">단계 02</span>
                    얼마나, 얼마나 자주 나오나요?
                  </legend>
                  <p className="inq-hint">대략이면 충분합니다. 정확한 물량은 현장 실사 때 함께 확인합니다.</p>

                  <fieldset className="inq-q">
                    <legend>
                      {once ? '총 예상 물량' : '월 예상 물량'} <span className="figtag">톤</span>
                    </legend>
                    <div
                      className="vol"
                      style={{ '--vol': vol ? INQUIRY_VOLUMES.indexOf(vol) + 1 : 0 } as React.CSSProperties}
                    >
                      <span className="vol-rail" aria-hidden="true">
                        <span className="vol-fill" />
                      </span>
                      {INQUIRY_VOLUMES.map((v) => (
                        <label key={v.key} className={`vol-opt${volume === v.key ? ' is-on' : ''}`}>
                          <input
                            type="radio"
                            name="volume"
                            value={v.key}
                            checked={volume === v.key}
                            onChange={() => setVolume(v.key)}
                            className="vol-input"
                          />
                          <span className="vol-tick" aria-hidden="true" />
                          <span className="vol-label num">{v.label}</span>
                          <span className="sr-only">톤</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <fieldset className="inq-q">
                    <legend>반출 주기</legend>
                    <div className="cyc">
                      {INQUIRY_CYCLES.map((c) => (
                        <label key={c.key} className={`cyc-opt${cycle === c.key ? ' is-on' : ''}`}>
                          <input
                            type="radio"
                            name="cycle"
                            value={c.key}
                            checked={cycle === c.key}
                            onChange={() => setCycle(c.key)}
                            className="cyc-input"
                          />
                          <span>{c.label}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <label className="field">
                    <span>
                      현장 위치 · 품목 상세 <em>선택</em>
                    </span>
                    <textarea
                      rows={3}
                      name="notes"
                      placeholder="예) 인천 남동구 공장, 프레스 공정에서 나오는 철스크랩. 매월 말 반출 희망"
                      value={form.notes}
                      onChange={set('notes')}
                    />
                  </label>
                </fieldset>

                {/* ── 3단계: 연락처 ── */}
                <fieldset
                  className="inq-step"
                  hidden={hide(2)}
                  tabIndex={-1}
                  ref={(el) => {
                    stepRefs.current[2] = el;
                  }}
                >
                  <legend className="inq-legend">
                    <span className="figtag">단계 03</span>
                    누구에게 회신할까요?
                  </legend>
                  <p className="inq-hint">회신 받을 담당자 연락처만 적어 주세요.</p>
                  <div className="inq-fields">
                    <label className="field">
                      <span>
                        회사명 <em>필수</em>
                      </span>
                      <input required name="company" autoComplete="organization" placeholder="(주)000" value={form.company} onChange={set('company')} />
                    </label>
                    <label className="field">
                      <span>
                        담당자 · 부서 <em>필수</em>
                      </span>
                      <input required name="person" autoComplete="name" placeholder="홍길동 / 구매팀" value={form.person} onChange={set('person')} />
                    </label>
                    <label className="field">
                      <span>
                        연락처 <em>필수</em>
                      </span>
                      <input required type="tel" name="phone" autoComplete="tel" placeholder="010-0000-0000" value={form.phone} onChange={set('phone')} />
                    </label>
                    <label className="field">
                      <span>이메일</span>
                      <input type="email" name="email" autoComplete="email" placeholder="name@company.com" value={form.email} onChange={set('email')} />
                    </label>
                  </div>
                </fieldset>
              </div>

              {/* ── 견적 요청서 — 고른 것이 그대로 옮겨 적힌다 ── */}
              <aside className="rfq" aria-labelledby="rfq-title">
                <div className="rfq-head">
                  <p className="figtag" id="rfq-title">
                    견적 요청서 · RFQ
                  </p>
                  <p className="figtag rfq-date num">{today || '작성 중'}</p>
                </div>

                <p className="sr-only" aria-live="polite">
                  {enhanced ? live : ''}
                </p>

                {!anySet && <p className="rfq-blank">고른 항목이 여기에 차례로 적힙니다.</p>}
                <dl className="rfq-list">
                  <RfqRow k="품목" v={picked.length ? picked.map((t) => t.label).join(' · ') : null} />
                  <RfqRow k={once ? '총 물량' : '월 물량'} v={volText} />
                  <RfqRow k="주기" v={cycleText} />
                  <RfqRow k="현장 · 상세" v={form.notes.trim() || null} clamp />
                  <RfqRow k="회사" v={form.company.trim() || null} req />
                  <RfqRow k="담당" v={form.person.trim() || null} req />
                  <RfqRow k="연락처" v={form.phone.trim() || null} req />
                  <RfqRow k="이메일" v={form.email.trim() || null} />
                </dl>

                <div className="rfq-req">
                  <span className="rfq-pips" aria-hidden="true">
                    {[0, 1, 2].map((i) => (
                      <i key={i} className={i < required ? 'is-on' : undefined} />
                    ))}
                  </span>
                  <span className="figtag num">필수 {required} / 3</span>
                </div>

                <p className="rfq-note">
                  금액은 이 화면에서 계산하지 않습니다. 현장 실사 후 서면 견적으로 드립니다.
                </p>

                {error && (
                  <div className="rfq-error" role="alert">
                    <p>
                      <b>{error}</b>
                    </p>
                    <p>
                      지금은 전화로 접수해 주세요 —{' '}
                      <a href={`tel:${TEL}`} className="num">
                        {COMPANY.tel}
                      </a>
                    </p>
                  </div>
                )}

                <div className="rfq-actions">
                  {enhanced && step < 2 ? (
                    <button type="button" className="btn rfq-btn" onClick={() => go(step + 1)}>
                      <span>다음 · {STEPS[step + 1].label}</span>
                      <span className="arrow" aria-hidden="true">→</span>
                    </button>
                  ) : (
                    <button type="submit" className="btn rfq-btn" disabled={status === 'sending'}>
                      <span>{status === 'sending' ? '보내는 중…' : '견적 요청 보내기'}</span>
                      {status !== 'sending' && (
                        <span className="arrow" aria-hidden="true">
                          →
                        </span>
                      )}
                    </button>
                  )}
                  {enhanced && step > 0 && (
                    <button type="button" className="rfq-back" onClick={() => go(step - 1)}>
                      ← 이전 단계
                    </button>
                  )}
                </div>

                <p className="rfq-consent">
                  보내시면 회신 목적의 개인정보 수집·이용에 동의한 것으로 봅니다. 다른 용도로 쓰지 않습니다.
                </p>
              </aside>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

function RfqRow({ k, v, req, clamp }: { k: string; v: string | null; req?: boolean; clamp?: boolean }) {
  return (
    <div className={`rfq-row${v ? ' is-set' : ''}`}>
      <dt className="figtag">
        {k}
        {req && (
          <>
            <span className="rfq-req-mark" aria-hidden="true">*</span>
            <span className="sr-only">(필수)</span>
          </>
        )}
      </dt>
      <dd className={clamp ? 'is-clamp' : undefined}>
        {v ?? (
          <>
            <span className="rfq-empty" aria-hidden="true">—</span>
            <span className="sr-only">비어 있음</span>
          </>
        )}
      </dd>
    </div>
  );
}
