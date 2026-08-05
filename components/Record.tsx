import { CLIENTS, RECORDS } from '@/lib/content';
import { LineReveal, Reveal } from './motion-primitives';

export function Record() {
  return (
    <section id="record" className="band bay">
      <div className="shell">
        <div className="section-head-title">
          <div className="eyebrow">07 &nbsp;실적 · 거래 관계</div>
          <h2 className="h2">
            <LineReveal lines={['해온 일로 증명합니다']} />
          </h2>
        </div>

        <ol className="records">
          {RECORDS.map((r, i) => (
            <Reveal as="li" key={r.tag} delay={i * 0.08}>
              <div className="record">
                <div className="record-tag">{r.tag}</div>
                <h3 className="record-title">{r.title}</h3>
                <p className="record-desc">{r.desc}</p>
              </div>
            </Reveal>
          ))}
        </ol>

        <div className="clients">
          <div className="label">거래처 — 로고 제공 시 교체</div>
          <ul className="clients-grid">
            {CLIENTS.map((c) => (
              <li className="client" key={c}>
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
