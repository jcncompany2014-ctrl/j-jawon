'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { COMPANY, CONTACT_INFO, INQUIRY_TYPES } from '@/lib/content';

type Status = 'idle' | 'sending' | 'sent' | 'error';
const EMPTY = { company: '', person: '', phone: '', email: '', message: '' };

/**
 * 견적 문의. 받는 곳(INQUIRY_WEBHOOK_URL)이 없으면 API 가 503 을 주고, 여기서는
 * 접수된 척하지 않고 전화번호를 안내한다 — 문의가 조용히 사라지는 쪽이 더 나쁘다.
 */
export function Inquiry() {
  const [form, setForm] = useState(EMPTY);
  const [type, setType] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);

  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('sending');
    setError(null);
    try {
      const res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, type }),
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
    setType(null);
    setStatus('idle');
    setError(null);
  }

  return (
    <section id="inquiry" className="section on-white inquiry">
      <div className="shell inq-grid">
        <div className="inq-side">
          <p className="kicker">견적 · 상담</p>
          <h2 className="display">
            품목과 물량만
            <br />
            알려주세요
          </h2>
          <p className="lede">
            영업일 기준 24시간 안에 회신합니다. 정기 반출, 일회성 대량 처리, 공장 철거·설비 매입 모두 현장 실사 후 서면 견적으로 드립니다.
          </p>

          <a className="inq-tel" href={`tel:${COMPANY.tel.replace(/-/g, '')}`}>
            <span className="mono">바로 전화</span>
            <b className="num">{COMPANY.tel}</b>
          </a>

          <dl className="inq-info">
            {CONTACT_INFO.filter((c) => c.k !== '대표전화').map((c) => (
              <div key={c.k}>
                <dt className="mono">{c.k}</dt>
                <dd>{'href' in c && c.href ? <a href={c.href}>{c.v}</a> : c.v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="inq-card">
          <AnimatePresence mode="wait" initial={false}>
            {status === 'sent' ? (
              <motion.div
                key="done"
                className="inq-done"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
              >
                <p className="mono inq-done-tag">접수됨</p>
                <h3>문의가 접수되었습니다</h3>
                <p>영업일 기준 24시간 안에 담당자가 연락드립니다. 급한 건은 {COMPANY.tel}로 전화 주세요.</p>
                <button type="button" className="btn btn-line dark" onClick={reset}>
                  <span>새 문의 작성</span>
                </button>
              </motion.div>
            ) : (
              <motion.form key="form" className="inq-form" onSubmit={onSubmit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="inq-fields">
                  <label className="field">
                    <span>회사명 <em>필수</em></span>
                    <input required name="company" autoComplete="organization" placeholder="(주)000" value={form.company} onChange={set('company')} />
                  </label>
                  <label className="field">
                    <span>담당자 · 부서 <em>필수</em></span>
                    <input required name="person" autoComplete="name" placeholder="홍길동 / 구매팀" value={form.person} onChange={set('person')} />
                  </label>
                  <label className="field">
                    <span>연락처 <em>필수</em></span>
                    <input required type="tel" name="phone" autoComplete="tel" placeholder="010-0000-0000" value={form.phone} onChange={set('phone')} />
                  </label>
                  <label className="field">
                    <span>이메일</span>
                    <input type="email" name="email" autoComplete="email" placeholder="name@company.com" value={form.email} onChange={set('email')} />
                  </label>
                </div>

                <fieldset className="chips">
                  <legend>문의 유형</legend>
                  <div className="chips-row">
                    {INQUIRY_TYPES.map((t) => (
                      <button
                        type="button"
                        key={t}
                        className={`chip${type === t ? ' is-on' : ''}`}
                        aria-pressed={type === t}
                        onClick={() => setType((cur) => (cur === t ? null : t))}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <label className="field">
                  <span>품목 · 예상 물량 · 발생 주기</span>
                  <textarea rows={4} name="message" placeholder="예) 인천 공장에서 나오는 고철 월 300톤, 매월 말 반출 희망" value={form.message} onChange={set('message')} />
                </label>

                {error && (
                  <p className="inq-error" role="alert">
                    {error} 급한 건은 <a href={`tel:${COMPANY.tel.replace(/-/g, '')}`}>{COMPANY.tel}</a>로 전화 주세요.
                  </p>
                )}

                <button type="submit" className="btn inq-submit" disabled={status === 'sending'}>
                  <span>{status === 'sending' ? '보내는 중…' : '문의 보내기'}</span>
                  {status !== 'sending' && <span className="arrow" aria-hidden="true">→</span>}
                </button>
                <p className="inq-consent">보내시면 회신 목적의 개인정보 수집·이용에 동의한 것으로 봅니다. 다른 용도로 쓰지 않습니다.</p>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
