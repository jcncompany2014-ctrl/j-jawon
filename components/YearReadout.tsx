/**
 * 첫 화면의 숫자 — 한 해 처리량.
 *
 * 관제 화면의 숫자판처럼 읽힌다: 이름, 숫자, 그리고 그 숫자가 어떻게 쌓이는지.
 * 아래 막대 12칸은 장식이 아니라 열두 달이다. 월평균 × 12 = 한 해.
 *
 * 움직임(숫자가 굴러 올라가고 달이 차례로 찬다)은 전부 CSS 다. 서버 HTML 에 최종 값이 들어 있어
 * 하이드레이션이 늦은 폰에서도 첫 페인트부터 움직이고, 동작 줄이기나 도중 스크롤(.hero.is-skip)이면
 * 애니메이션만 꺼져 바로 최종 값이 된다. 스타일은 app/styles/readout.css.
 */

const MONTHS = 12;

export function YearReadout({ value, label, note }: { value: number; label: string; note: string }) {
  const text = value.toLocaleString('ko-KR');
  const monthly = Math.round(value / MONTHS).toLocaleString('ko-KR');

  return (
    <figure className="rdo rdo-year">
      <figcaption className="rdo-head">
        <span className="rdo-label">{label}</span>
        <span className="rdo-note">{note}</span>
      </figcaption>

      <p className="rdo-value">
        <span className="sr-only">{text}톤</span>
        <Roll text={text} />
        <span className="rdo-unit" aria-hidden="true">톤</span>
      </p>

      <div className="rdo-months" aria-hidden="true">
        {Array.from({ length: MONTHS }, (_, i) => (
          <i key={i} style={{ '--i': i } as React.CSSProperties} />
        ))}
      </div>

      <p className="rdo-foot">
        <span>월평균 {monthly}톤</span>
        <span>× {MONTHS}개월</span>
      </p>
    </figure>
  );
}

/**
 * 자릿수마다 숫자 띠를 굴린다. 아랫자리일수록 더 많이 돈다.
 * 띠는 data 속성 + ::before 로 그린다 — 본문 텍스트에 0123… 이 섞여 검색·복사에 잡히지 않게.
 */
function Roll({ text }: { text: string }) {
  let place = 0;
  return (
    <span className="rdo-roll" aria-hidden="true">
      {[...text].map((c, i) => {
        if (!/\d/.test(c)) return <span key={i}>{c}</span>;
        const at = place++;
        const turns = Math.min(at, 2);
        const steps = turns * 10 + Number(c);
        const strip = Array.from({ length: steps + 1 }, (_, n) => n % 10).join('\n');
        return (
          <span key={i} className="rdo-digit">
            <span className="rdo-strip" data-strip={strip} style={{ '--n': steps, '--p': at } as React.CSSProperties} />
          </span>
        );
      })}
    </span>
  );
}
