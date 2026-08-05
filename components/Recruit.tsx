import { COMPANY, JOBS } from '@/lib/content';
import { LineReveal, Reveal } from './motion-primitives';

export function Recruit() {
  return (
    <section id="recruit" className="band bay tint">
      <div className="shell">
        <div className="duo">
          <div className="duo-left">
            <div className="eyebrow">10 &nbsp;채용</div>
            <h2 className="h2">
              <LineReveal lines={['현장을 아는 사람과', '오래 일합니다']} />
            </h2>
            <p className="lede">
              40명의 임직원이 수거·계량·가공·운송·정산을 직접 책임집니다. 경력 우대하되 미경험자도
              사수 배치 후 단계별로 교육합니다.
            </p>
            <p className="recruit-mail">
              지원 →{' '}
              <a href={`mailto:${COMPANY.recruitEmail}`} className="recruit-mail-link">
                {COMPANY.recruitEmail}
              </a>
            </p>
          </div>

          <div className="duo-right">
            <ul className="jobs">
              {JOBS.map((j, i) => (
                <Reveal as="li" key={j.title} delay={i * 0.07}>
                  <a className="job" href={`mailto:${COMPANY.recruitEmail}?subject=${encodeURIComponent(`[지원] ${j.title}`)}`}>
                    <span className="job-name">
                      <span className="job-title">{j.title}</span>
                      <span className="job-meta">{j.meta}</span>
                    </span>
                    <span className="job-type">{j.type}</span>
                  </a>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
