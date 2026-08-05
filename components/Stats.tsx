'use client';

import { STATS } from '@/lib/content';
import { Counter, Reveal } from './motion-primitives';

export function Stats() {
  return (
    <section className="band stats" aria-label="핵심 지표">
      <div className="shell">
        <dl className="stats-grid">
          {STATS.map((s, i) => (
            <Reveal key={s.code} delay={i * 0.07}>
              <div className="stat">
                <dt className="stat-code">{s.code}</dt>
                <dd className="stat-body">
                  <span className="stat-value">
                    {/* 연도는 세지 않고 그대로 — 1998이 카운트업하면 읽기 이상하다. */}
                    {'raw' in s && s.raw ? s.value : <Counter to={s.value} />}
                    {s.suffix}
                    <span className="stat-unit">{s.unit}</span>
                  </span>
                  <span className="stat-label">{s.label}</span>
                </dd>
              </div>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}
