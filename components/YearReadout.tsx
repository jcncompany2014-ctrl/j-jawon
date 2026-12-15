/**
 * 첫 화면 바닥 표제란의 첫 칸 — 한 해 처리량.
 *
 * 처리 과정의 계량 화면(ProcessScale)은 차 한 대를 재는 계기이고, 이쪽은 한 해를 적은 기록이다.
 * 그래서 얼굴도 다르다. 옆의 계단은 장식이 아니라 열두 달이다: 한 칸이 한 달 평균이고,
 * 마지막 기둥(12개월 누적)이 옆에 적힌 숫자다. 월별 실적이 아니라 평균이므로 그렇게 적는다.
 *
 * 움직임(숫자가 굴러 오르고 달이 차례로 쌓인다)은 전부 CSS 다. 서버 HTML 에 최종 값이 들어 있어
 * 하이드레이션이 늦은 폰에서도 첫 페인트부터 움직이고, 동작 줄이기나 도중 스크롤(.hero.is-skip)이면
 * 애니메이션만 꺼져 바로 최종 값이 된다. 스타일은 app/styles/readout.css 의 .yr.
 */

const MONTHS = 12;

export function YearReadout({ value, label, note }: { value: number; label: string; note: string }) {
  const text = value.toLocaleString('ko-KR');
  const monthly = Math.round(value / MONTHS).toLocaleString('ko-KR');

  return (
    <figure className="yr">
      <div className="yr-main">
        <figcaption className="yr-head">
          <span className="yr-label">{label}</span>
          <span className="yr-note">{note}</span>
        </figcaption>
        <p className="yr-value">
          <span className="sr-only">{text}톤</span>
          <Roll text={text} />
          <span className="yr-unit" aria-hidden="true">톤</span>
        </p>
      </div>

      <div className="yr-months">
        <div className="yr-stack" aria-hidden="true">
          {Array.from({ length: MONTHS }, (_, i) => (
            <i key={i} style={{ '--i': i } as React.CSSProperties} />
          ))}
        </div>
        <p className="yr-foot">
          <span>월평균 {monthly}톤씩</span>
          <span>{MONTHS}개월</span>
        </p>
      </div>
    </figure>
  );
}

/**
 * 자릿수마다 숫자 띠를 굴린다. 아랫자리일수록 더 많이, 조금 늦게 돈다.
 * 띠는 data 속성 + ::before 로 그린다 — 본문 텍스트에 0123… 이 섞여 검색·복사에 잡히지 않게.
 */
function Roll({ text }: { text: string }) {
  let place = 0;
  return (
    <span className="yr-roll" aria-hidden="true">
      {[...text].map((c, i) => {
        if (!/\d/.test(c)) return <span key={i}>{c}</span>;
        const at = place++;
        const steps = Math.min(at, 2) * 10 + Number(c);
        const strip = Array.from({ length: steps + 1 }, (_, n) => n % 10).join('\n');
        return (
          <span key={i} className="yr-digit">
            <span className="yr-strip" data-strip={strip} style={{ '--n': steps, '--p': at } as React.CSSProperties} />
          </span>
        );
      })}
    </span>
  );
}
