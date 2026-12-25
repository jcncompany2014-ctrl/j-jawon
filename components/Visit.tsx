import Image from 'next/image';
import { ACCESS, COMPANY, JOBS } from '@/lib/content';
import { PHOTOS } from '@/lib/images';
import { Reveal, RevealImage } from './motion-primitives';

/**
 * 오시는 길 + 채용. 야드 항공 사진을 현장 기록 도판처럼 크게 두고, 위치도(지도)를
 * 도면의 부분 상세처럼 모서리에 겹친다. 사진 안 구역에 이름을 지어 붙이지 않는다 —
 * 확인된 배치도가 아니다.
 *
 * 지도는 키 없이 쓸 수 있는 구글 지도 임베드(흑백), 길 안내는 국내에서 실제로 쓰는
 * 네이버·카카오로 넘긴다. 두 링크 모두 lib/content.ts 의 장소 주소 하나씩을 쓴다(안내 페이지와 같은 곳).
 */
export function Visit() {
  const q = encodeURIComponent(COMPANY.address);
  return (
    <section id="visit" className="section on-zinc visit">
      <div className="shell">
        <div className="visit-grid">
          <div className="visit-side">
            <p className="kicker">오시는 길</p>
            <h2 className="display visit-title">
              {COMPANY.addressParts.region} {COMPANY.addressParts.locality}
              <br />
              {COMPANY.addressParts.street}
            </h2>
            <dl className="visit-list">
              {ACCESS.map((a) => (
                <div key={a.k}>
                  <dt className="figtag">{a.k}</dt>
                  <dd>{a.v}</dd>
                </div>
              ))}
            </dl>
            <div className="visit-links">
              <a className="btn btn-line dark" href={COMPANY.naverPlace} target="_blank" rel="noopener noreferrer">
                <span>네이버 지도</span>
                <span className="arrow" aria-hidden="true">↗</span>
                <span className="sr-only">(새 창)</span>
              </a>
              <a className="btn btn-line dark" href={COMPANY.kakaoPlace} target="_blank" rel="noopener noreferrer">
                <span>카카오맵</span>
                <span className="arrow" aria-hidden="true">↗</span>
                <span className="sr-only">(새 창)</span>
              </a>
            </div>
          </div>

          <div className="visit-site">
            <figure className="visit-photo vf">
              <RevealImage className="visit-photo-in">
                <Image
                  src="/images/aerial.webp"
                  alt="위에서 내려다본 야드 — 품목별로 나뉜 적치장 사이로 트럭과 굴삭기가 오간다"
                  fill
                  sizes="(max-width: 960px) 100vw, 60vw"
                  placeholder="blur"
                  blurDataURL={PHOTOS.aerial.blurDataURL}
                  style={{ objectFit: 'cover' }}
                />
              </RevealImage>
              <figcaption className="visit-plate">
                <span className="figtag">SITE</span>
                <span className="figtag">야드 전경 · 항공</span>
              </figcaption>
            </figure>

            <Reveal className="visit-map" delay={0.25}>
              <p className="visit-map-tag figtag">
                <span>위치도</span>
                <span aria-hidden="true">MAP</span>
              </p>
              <div className="visit-map-frame">
                <iframe
                  title={`${COMPANY.nameKo} 위치 지도`}
                  src={`https://maps.google.com/maps?q=${q}&hl=ko&z=15&output=embed`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </Reveal>
          </div>
        </div>

        <div id="recruit" className="recruit">
          <figure className="recruit-photo vf">
            <RevealImage className="recruit-photo-in" from="left">
              <Image
                src="/images/crew.webp"
                alt="안전모와 형광 조끼를 입은 현장 직원 세 명이 고철 더미 사이 길을 걸어가는 뒷모습"
                fill
                sizes="(max-width: 960px) 100vw, 50vw"
                placeholder="blur"
                blurDataURL={PHOTOS.crew.blurDataURL}
                style={{ objectFit: 'cover', objectPosition: '50% 60%' }}
              />
            </RevealImage>
            <figcaption className="visit-plate">
              <span className="figtag">CREW</span>
              <span className="figtag">현장 인력</span>
            </figcaption>
          </figure>

          <div className="recruit-body">
            <p className="kicker">채용</p>
            <h3>현장을 아는 사람과 오래 일합니다</h3>
            <p className="recruit-lede">
              경력은 우대하되, 처음이어도 사수를 붙여 단계별로 가르칩니다. 지원은{' '}
              <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
            </p>
            <ul className="jobs">
              {JOBS.map((j) => (
                <li key={j.title}>
                  <a href={`mailto:${COMPANY.email}?subject=${encodeURIComponent(`[지원] ${j.title}`)}`}>
                    <span className="job-t">{j.title}</span>
                    <span className="job-m">{j.meta}</span>
                    <span className="job-type figtag">
                      {j.type} <span aria-hidden="true">↗</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
