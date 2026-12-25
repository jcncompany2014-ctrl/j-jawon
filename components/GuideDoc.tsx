import Image from 'next/image';
import Link from 'next/link';
import { COMPANY } from '@/lib/content';
import { GUIDES, GUIDE_ORDER, type Block, type Guide, type Inline, type Rich } from '@/lib/guides';
import { PrintOpen } from './PrintOpen';

/**
 * 안내 페이지 한 장. 첫 화면이 도판과 움직임으로 회사를 보여 준다면 여기는 읽는 문서다 —
 * 질문 하나에 답 하나, 표와 순서, 자주 묻는 질문. 움직임은 넣지 않는다(검색으로 들어온 사람은
 * 답을 찾으러 왔다).
 *
 * 머리는 어두운 띠(id="top") — 헤더가 첫 화면과 같은 방식으로 바탕을 바꾼다. 띠 아래 끝의
 * 네 칸은 도면 표제란처럼 이 장의 핵심 사실만 적는다.
 */

const TEL_HREF = `tel:${COMPANY.tel.replace(/-/g, '')}`;

/** 링크·굵은 글씨·줄바꿈이 섞인 글 한 토막. 같은 사이트 안의 다른 장은 새로 고침 없이 넘어간다. */
function Text({ v }: { v: Rich }) {
  const parts: Inline[] = typeof v === 'string' ? [v] : v;
  return (
    <>
      {parts.map((x, i) => {
        if (typeof x === 'string') return x;
        if ('br' in x) return <br key={i} />;
        if ('b' in x) return <strong key={i}>{x.b}</strong>;
        if ('sup' in x) return <sup key={i}>{x.sup}</sup>;
        if (x.a.startsWith('http'))
          return (
            <a key={i} href={x.a} target="_blank" rel="noopener noreferrer">
              {x.t}
            </a>
          );
        // 첫 화면의 특정 자리(/#inquiry)는 보통 링크로 — 브라우저가 그 자리까지 내려 준다.
        if (x.a.includes('#'))
          return (
            <a key={i} href={x.a}>
              {x.t}
            </a>
          );
        return (
          <Link key={i} href={x.a}>
            {x.t}
          </Link>
        );
      })}
    </>
  );
}

function BlockView({ b }: { b: Block }) {
  switch (b.k) {
    case 'p':
      return (
        <p>
          <Text v={b.v} />
        </p>
      );
    case 'note':
      return (
        <p className="g-note">
          <Text v={b.v} />
        </p>
      );
    case 'links':
      return (
        <p className="g-links">
          <Text v={b.v} />
        </p>
      );
    case 'table':
      return (
        // 칸이 셋 이상인 표는 폰에서 줄마다 카드로 접는다(가로로 미는 표는 읽다가 놓친다).
        <div className="g-table-wrap">
          <table className={`g-table${b.head.length > 2 ? ' is-stack' : ''}`}>
            <thead>
              <tr>
                {b.head.map((h) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((row, r) => (
                <tr key={r}>
                  {row.map((c, i) =>
                    i === 0 ? (
                      <th key={i} scope="row">
                        <Text v={c} />
                      </th>
                    ) : (
                      <td key={i} data-h={b.head[i]}>
                        <Text v={c} />
                      </td>
                    )
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'figure':
      return (
        <figure className="g-figure">
          <Image src={b.src} width={b.w} height={b.h} alt={b.alt} sizes="(max-width: 560px) 78vw, 340px" />
          <figcaption>{b.cap}</figcaption>
        </figure>
      );
    case 'steps':
      // 실제로 이 순서대로 일어나는 일이라 번호를 단다.
      return (
        <ol className="g-steps">
          {b.v.map((s, i) => (
            <li key={s.t}>
              <span className="g-step-no num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div>
                <b>{s.t}</b>
                <p>
                  <Text v={s.d} />
                </p>
              </div>
            </li>
          ))}
        </ol>
      );
    case 'faq':
      return (
        <div className="g-faq">
          {b.v.map((q) => (
            <details key={q.q}>
              <summary>
                <h3>{q.q}</h3>
              </summary>
              <div className="g-faq-a">
                {q.a.map((a, i) => (
                  <p key={i}>
                    <Text v={a} />
                  </p>
                ))}
              </div>
            </details>
          ))}
        </div>
      );
  }
}

const dateKo = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${y}년 ${m}월 ${d}일`;
};

export function GuideDoc({ g }: { g: Guide }) {
  return (
    <article>
      {/* 인쇄할 때 접힌 질문의 답을 편다 */}
      <PrintOpen selector=".g-faq details" />
      <header id="top" className="g-hero on-steel">
        <div className="shell">
          <nav aria-label="현재 위치">
            <ol className="g-crumbs figtag">
              <li>
                {/* 첫 화면의 코드(움직임 라이브러리)를 미리 받지 않게 prefetch 를 끈다 */}
                <Link href="/" prefetch={false}>
                  {COMPANY.nameKo}
                </Link>
              </li>
              <li aria-current="page">{g.crumb}</li>
            </ol>
          </nav>

          <div className="g-hero-grid">
            <div>
              <p className="kicker">{g.en}</p>
              <h1 className="g-title">{g.title}</h1>
            </div>
            <div>
              <p className="g-answer">{g.answer}</p>
              <div className="g-cta">
                {/* 첫 화면으로는 일부러 <a>(새로 불러오기)로 간다 — <Link> 는 첫 화면의 움직임 코드를 여기서 미리 받아 온다. */}
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- 위 설명 */}
                <a className="btn btn-white" href="/#inquiry">
                  <span>견적 문의</span>
                  <span className="arrow" aria-hidden="true">→</span>
                </a>
                <a className="btn btn-line" href={TEL_HREF}>
                  <span className="num">{COMPANY.tel}</span>
                </a>
              </div>
            </div>
          </div>

          <dl className="g-facts">
            {g.facts.map(([k, v]) => (
              <div key={k}>
                <dt className="figtag">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <div className="g-body on-white">
        <div className="shell g-doc">
          <div className="g-main">
            {g.sections.map((s) => (
              <section key={s.h} className="g-sec">
                <h2>{s.h}</h2>
                {s.blocks.map((b, i) => (
                  <BlockView key={i} b={b} />
                ))}
              </section>
            ))}
            <p className="g-updated figtag">
              최종 수정일 <time dateTime={g.updated}>{dateKo(g.updated)}</time> · {COMPANY.nameKo}
            </p>
          </div>

          <aside className="g-aside" aria-label="문의">
            <div className="g-card xmarks">
              <p className="figtag g-card-k">견적 · 상담</p>
              <a className="g-card-tel num" href={TEL_HREF}>
                {COMPANY.tel}
              </a>
              <p>
                {COMPANY.hoursShort}
                <br />
                영업일 기준 24시간 안에 회신합니다.
              </p>
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- 위와 같음: 첫 화면은 새로 불러온다 */}
              <a className="btn" href="/#inquiry">
                <span>견적 문의</span>
                <span className="arrow" aria-hidden="true">→</span>
              </a>
              <p className="g-card-s">
                사업자·기업 물량만 받습니다.
                <br />
                {COMPANY.address}
              </p>
            </div>
          </aside>
        </div>
      </div>

      <section className="g-rel on-zinc" aria-labelledby="g-rel-title">
        <div className="shell">
          <h2 id="g-rel-title" className="kicker">
            함께 보면 좋은 안내
          </h2>
          <GuideList items={g.related.map((r) => ({ href: r.href, t: r.t, d: r.d }))} />
        </div>
      </section>
    </article>
  );
}

/** 안내 목록 — 이름, 한 줄 설명, 화살표. 안내 페이지 아래와 첫 화면 사업 섹션이 같이 쓴다. */
export function GuideList({ items }: { items: { href: string; t: string; d: string }[] }) {
  return (
    <ul className="g-list">
      {items.map((x) => (
        <li key={x.href}>
          <Link href={x.href}>
            <b>{x.t}</b>
            <span>{x.d}</span>
            <i aria-hidden="true">→</i>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** 첫 화면 사업 섹션 아래 — 여덟 장 전부. */
export function GuideIndex() {
  return (
    <nav className="g-index" aria-labelledby="g-index-title">
      <p id="g-index-title" className="kicker">
        자세한 안내
      </p>
      <GuideList items={GUIDE_ORDER.map((k) => ({ href: `/${k}`, t: GUIDES[k].crumb, d: GUIDES[k].blurb }))} />
    </nav>
  );
}
