'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { COMPANY, CONTACT_INFO, INQUIRY_TYPES } from '@/lib/content';
import { LineReveal } from './motion-primitives';

type Status = 'idle' | 'sending' | 'sent' | 'error';

const EMPTY = { company: '', person: '', phone: '', email: '', message: '' };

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
      if (!res.ok) throw new Error(data.error ?? '전송에 실패했습니다.');
      setStatus('sent');
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : '전송에 실패했습니다.');
    }
  }

  function reset() {
    setForm(EMPTY);
    setType(null);
    setStatus('idle');
    setError(null);
  }

  return (
    <section id="inquiry" className="band bay tint">
      <div className="shell">
        <div className="duo">
          <div className="duo-left">
            <div className="eyebrow">08 &nbsp;견적 · 상담</div>
            <h2 className="h2">
              <LineReveal lines={['품목과 물량만 주시면', '24시간 내 회신합니다']} />
            </h2>
            <p className="lede">
              정기 반출 계약, 일회성 대량 처리, 공장 철거·설비 매입 모두 현장 실사 후 서면 견적으로
              제출합니다.
            </p>

            <dl className="dl">
              {CONTACT_INFO.map((ci) => (
                <div className="dl-row" key={ci.k}>
                  <dt>{ci.k}</dt>
                  <dd>{ci.v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="form-card">
            <AnimatePresence mode="wait" initial={false}>
              {status === 'sent' ? (
                <motion.div
                  key="done"
                  className="form-done"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4, ease: [0.22, 0.61, 0.36, 1] }}
                >
                  <div className="form-done-tag">RECEIVED — 접수완료</div>
                  <div className="form-done-title">문의가 접수되었습니다</div>
                  <p className="form-done-text">
                    영업일 기준 24시간 내 담당자가 연락드립니다. 급한 건은 {COMPANY.tel}으로 직접
                    연락 주세요.
                  </p>
                  <button type="button" className="btn btn-ghost form-done-reset" onClick={reset}>
                    새 문의 작성
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  className="form"
                  onSubmit={onSubmit}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="form-head">
                    <div className="form-title">견적 문의서</div>
                    <div className="form-code">FORM / RFQ-01</div>
                  </div>

                  <div className="form-grid">
                    <label className="field">
                      <span className="field-label">회사명 *</span>
                      <input
                        type="text"
                        required
                        name="company"
                        autoComplete="organization"
                        placeholder="(주)000"
                        value={form.company}
                        onChange={set('company')}
                      />
                    </label>
                    <label className="field">
                      <span className="field-label">담당자 / 부서 *</span>
                      <input
                        type="text"
                        required
                        name="person"
                        autoComplete="name"
                        placeholder="홍길동 / 구매팀"
                        value={form.person}
                        onChange={set('person')}
                      />
                    </label>
                    <label className="field">
                      <span className="field-label">연락처 *</span>
                      <input
                        type="tel"
                        required
                        name="phone"
                        autoComplete="tel"
                        placeholder="010-0000-0000"
                        value={form.phone}
                        onChange={set('phone')}
                      />
                    </label>
                    <label className="field">
                      <span className="field-label">이메일</span>
                      <input
                        type="email"
                        name="email"
                        autoComplete="email"
                        placeholder="name@company.com"
                        value={form.email}
                        onChange={set('email')}
                      />
                    </label>
                  </div>

                  <fieldset className="chips">
                    <legend className="field-label">문의 유형</legend>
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
                    <span className="field-label">품목 · 예상 물량 · 발생 주기</span>
                    <textarea
                      rows={4}
                      name="message"
                      placeholder="예) 인천 공장 발생 고철 월 300톤, 매월 말 반출 희망"
                      value={form.message}
                      onChange={set('message')}
                    />
                  </label>

                  {error && (
                    <p className="form-error" role="alert">
                      {error} 급한 건은 {COMPANY.tel}으로 연락 주세요.
                    </p>
                  )}

                  <button type="submit" className="btn form-submit" disabled={status === 'sending'}>
                    {status === 'sending' ? '전송 중…' : '문의 보내기'}
                  </button>

                  <p className="form-consent">
                    전송 시 개인정보 수집·이용에 동의한 것으로 간주합니다. 회신 목적으로만
                    사용합니다.
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
