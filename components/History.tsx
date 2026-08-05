import { HISTORY } from '@/lib/content';
import { Reveal } from './motion-primitives';

export function History() {
  return (
    <section className="band bay tint" aria-label="연혁">
      <div className="shell">
        <div className="section-head">
          <div className="eyebrow">02 &nbsp;연혁</div>
          <div className="label num">1998 — 2026</div>
        </div>

        <ol className="timeline">
          {HISTORY.map((h, i) => (
            <Reveal as="li" key={h.year} delay={Math.min(i, 4) * 0.05}>
              <div className="timeline-year num">{h.year}</div>
              <div className="timeline-items">
                {h.items.map((item) => (
                  <p className="timeline-item num" key={item}>
                    {item}
                  </p>
                ))}
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
