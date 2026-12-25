import type { Metadata } from 'next';
import Link from 'next/link';
import { COMPANY, INQUIRY_FIELDS, PRIVACY } from '@/lib/content';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

/**
 * 개인정보 처리방침. 이 사이트의 코드가 실제로 하는 일만 적는다 —
 * 받는 항목은 견적 문의 양식의 칸 그대로(INQUIRY_FIELDS), 쓰는 곳은 문의 답변·상담 하나.
 * 회사가 정해야 하는 값(보유 기간·보호책임자·문의를 받아 보는 외부 서비스·시행일)은
 * lib/content.ts 의 PRIVACY 한 곳에 있다. 정해지지 않은 값은 지어 적지 않고 그 줄을 뺀다.
 *
 * 양식의 칸이나 서버가 하는 일(app/api/inquiry/route.ts)이 바뀌면 이 글도 같이 고친다.
 */

const DESCRIPTION = `${COMPANY.nameKo} 홈페이지가 견적 문의로 받는 정보, 쓰는 곳, 보관 기간, 지워 달라고 요청하는 방법.`;

export const metadata: Metadata = {
  title: '개인정보 처리방침',
  description: DESCRIPTION,
  alternates: { canonical: '/privacy' },
};

const TEL_HREF = `tel:${PRIVACY.contact.tel.replace(/-/g, '')}`;

const dateKo = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${y}년 ${m}월 ${d}일`;
};

/** 문의가 거치는 곳. 홈페이지 서버는 늘 있고, 문의를 받아 보는 외부 서비스는 회사가 정했을 때만 적는다. */
const PROCESSORS = [PRIVACY.host, ...(PRIVACY.channel ? [PRIVACY.channel] : [])];

export default function PrivacyPage() {
  return (
    <>
      <Header home={false} />
      <main>
        <article>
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
                  <li aria-current="page">개인정보 처리방침</li>
                </ol>
              </nav>

              <div className="g-hero-grid">
                <div>
                  <p className="kicker">Privacy</p>
                  <h1 className="g-title">개인정보 처리방침</h1>
                </div>
                <div>
                  <p className="g-answer">
                    {COMPANY.nameKo}은 홈페이지 견적 문의에 직접 적어 주신 정보만 받고, 문의에 답하고 상담하는 데만 씁니다.
                    쿠키와 방문 분석 도구는 쓰지 않습니다.
                  </p>
                </div>
              </div>

              <dl className="g-facts">
                <div>
                  <dt className="figtag">받는 곳</dt>
                  <dd>견적 문의 양식</dd>
                </div>
                <div>
                  <dt className="figtag">쓰는 곳</dt>
                  <dd>문의 답변 · 견적 상담</dd>
                </div>
                <div>
                  <dt className="figtag">쿠키</dt>
                  <dd>쓰지 않음</dd>
                </div>
                <div>
                  <dt className="figtag">시행일</dt>
                  <dd>
                    <time dateTime={PRIVACY.effective}>{dateKo(PRIVACY.effective)}</time>
                  </dd>
                </div>
              </dl>
            </div>
          </header>

          <div className="g-body on-white">
            <div className="shell g-doc">
              <div className="g-main">
                <section className="g-sec">
                  <h2>어떤 정보를 받나요</h2>
                  <p>
                    <Link href="/#inquiry" prefetch={false}>
                      견적 문의 양식
                    </Link>
                    에 직접 적어 주신 것만 받습니다. 문의를 보내지 않으면 이름이나
                    연락처를 받지 않습니다.
                  </p>
                  <div className="g-table-wrap">
                    <table className="g-table">
                      <thead>
                        <tr>
                          <th scope="col">구분</th>
                          <th scope="col">항목</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <th scope="row">꼭 적는 칸</th>
                          <td data-h="항목">{INQUIRY_FIELDS.required.join(', ')}</td>
                        </tr>
                        <tr>
                          <th scope="row">골라 적는 칸</th>
                          <td data-h="항목">{INQUIRY_FIELDS.optional.join(', ')}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <p className="g-note">
                    주민등록번호나 계좌번호처럼 문의에 필요 없는 정보는 메모 칸에 적지 말아 주세요.
                  </p>
                </section>

                <section className="g-sec">
                  <h2>어디에 쓰나요</h2>
                  <p>문의에 답하고, 견적을 내고, 상담 일정을 잡는 데만 씁니다. 다른 용도로 쓰지 않습니다.</p>
                </section>

                <section className="g-sec">
                  <h2>언제까지 갖고 있나요</h2>
                  <p>{PRIVACY.retention}</p>
                  <p>
                    이 홈페이지의 서버는 문의를 저장하지 않습니다. 받은 문의는 회사 담당자에게 한 번 전달하고 끝납니다.
                  </p>
                </section>

                <section className="g-sec">
                  <h2>다른 곳에 넘기나요</h2>
                  <p>받은 정보를 다른 회사에 제공하지 않습니다. 문의를 담당자에게 전달하는 과정에서 아래 서비스를 거칩니다.</p>
                  <div className="g-table-wrap">
                    <table className="g-table is-stack">
                      <thead>
                        <tr>
                          <th scope="col">서비스</th>
                          <th scope="col">회사가 있는 나라</th>
                          <th scope="col">맡는 일</th>
                        </tr>
                      </thead>
                      <tbody>
                        {PROCESSORS.map((p) => (
                          <tr key={p.name}>
                            <th scope="row">{p.name}</th>
                            <td data-h="회사가 있는 나라">{p.country}</td>
                            <td data-h="맡는 일">{p.what}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="g-sec">
                  <h2>저절로 남는 정보가 있나요</h2>
                  <p>쿠키를 쓰지 않습니다. 방문 분석 도구나 광고 도구도 넣지 않았습니다. 그 밖에 남는 것은 아래가 전부입니다.</p>
                  <div className="g-table-wrap">
                    <table className="g-table">
                      <thead>
                        <tr>
                          <th scope="col">무엇</th>
                          <th scope="col">어떻게 다루나</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <th scope="row">로고 화면을 본 표시</th>
                          <td data-h="어떻게 다루나">
                            첫 화면의 로고 화면을 한 번만 보여 주려고 브라우저의 임시 저장소에 표시 하나를 남깁니다. 누구인지
                            알 수 있는 정보가 아니고, 창을 닫으면 지워집니다.
                          </td>
                        </tr>
                        <tr>
                          <th scope="row">문의를 보낸 접속 주소(IP)</th>
                          <td data-h="어떻게 다루나">
                            같은 곳에서 짧은 시간에 여러 번 보내는 것을 막는 데만 씁니다. 알아볼 수 없는 값으로 바꿔 약 10분
                            동안 서버가 기억했다가 지웁니다. 따로 저장하지 않습니다.
                          </td>
                        </tr>
                        <tr>
                          <th scope="row">접속 기록</th>
                          <td data-h="어떻게 다루나">
                            홈페이지 서버({PRIVACY.host.name})에 접속 주소(IP), 접속 시각, 브라우저 종류 같은 기록이 남을 수
                            있습니다.
                          </td>
                        </tr>
                        <tr>
                          <th scope="row">지도</th>
                          <td data-h="어떻게 다루나">
                            첫 화면 &lsquo;오시는 길&rsquo;의 지도는 구글 지도를 화면 안에 불러옵니다. 지도가 뜰 때 접속
                            주소(IP) 등이 구글에 전달될 수 있고, 그 정보에는 구글의 개인정보 처리방침이 적용됩니다.
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="g-sec">
                  <h2>동의하지 않아도 되나요</h2>
                  <p>
                    네. 동의하지 않으셔도 됩니다. 다만 온라인 문의는 보낼 수 없으니, 그때는 전화(
                    <a className="num" href={TEL_HREF}>
                      {PRIVACY.contact.tel}
                    </a>
                    )로 문의해 주세요.
                  </p>
                </section>

                <section className="g-sec">
                  <h2>내 정보를 보거나 고치거나 지우려면</h2>
                  <p>
                    적어 주신 정보를 보여 달라, 고쳐 달라, 지워 달라, 그만 쓰라고 언제든 요구하실 수 있습니다. 아래로 알려
                    주시면 지체 없이 처리합니다.
                  </p>
                  <div className="g-table-wrap">
                    <table className="g-table">
                      <thead>
                        <tr>
                          <th scope="col">구분</th>
                          <th scope="col">연락처</th>
                        </tr>
                      </thead>
                      <tbody>
                        {PRIVACY.officer && (
                          <tr>
                            <th scope="row">개인정보 보호책임자</th>
                            <td data-h="연락처">
                              {PRIVACY.officer.name} · {PRIVACY.officer.role}
                            </td>
                          </tr>
                        )}
                        <tr>
                          <th scope="row">전화</th>
                          <td data-h="연락처">
                            <a className="num" href={TEL_HREF}>
                              {PRIVACY.contact.tel}
                            </a>
                          </td>
                        </tr>
                        <tr>
                          <th scope="row">이메일</th>
                          <td data-h="연락처">
                            <a href={`mailto:${PRIVACY.contact.email}`}>{PRIVACY.contact.email}</a>
                          </td>
                        </tr>
                        <tr>
                          <th scope="row">주소</th>
                          <td data-h="연락처">
                            {COMPANY.address} {COMPANY.nameKo}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="g-sec">
                  <h2>이 방침이 바뀌면</h2>
                  <p>바뀐 내용과 날짜를 이 페이지에 적어 알립니다.</p>
                </section>

                <p className="g-updated figtag">
                  시행일 <time dateTime={PRIVACY.effective}>{dateKo(PRIVACY.effective)}</time> · {COMPANY.nameKo}
                </p>
              </div>

              <aside className="g-aside" aria-label="개인정보 문의">
                <div className="g-card xmarks">
                  <p className="figtag g-card-k">개인정보 문의</p>
                  <a className="g-card-tel num" href={TEL_HREF}>
                    {PRIVACY.contact.tel}
                  </a>
                  <p>{COMPANY.hoursShort}</p>
                  <a className="btn" href={`mailto:${PRIVACY.contact.email}`}>
                    <span>이메일 보내기</span>
                    <span className="arrow" aria-hidden="true">→</span>
                  </a>
                  <p className="g-card-s">{COMPANY.address}</p>
                </div>
              </aside>
            </div>
          </div>
        </article>
      </main>
      <Footer home={false} />
    </>
  );
}
