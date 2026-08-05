import { ACCESS, COMPANY } from '@/lib/content';
import { LineReveal } from './motion-primitives';

export function Visit() {
  const query = encodeURIComponent(COMPANY.address);

  return (
    <section id="visit" className="band">
      <div className="shell">
        <div className="split">
          <div className="split-left">
            <div className="eyebrow">09 &nbsp;오시는 길</div>
            <h2 className="h2">
              <LineReveal lines={['인천광역시 서구', '봉수대로 245']} />
            </h2>

            <dl className="dl">
              {ACCESS.map((a) => (
                <div className="dl-row" key={a.k}>
                  <dt>{a.k}</dt>
                  <dd>{a.v}</dd>
                </div>
              ))}
            </dl>

            <div className="visit-links">
              <a
                className="btn btn-ghost"
                href={`https://map.naver.com/p/search/${query}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>네이버 지도</span>
                <span className="arrow" aria-hidden="true">
                  ↗
                </span>
              </a>
              <a
                className="btn btn-ghost"
                href={`https://map.kakao.com/?q=${query}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>카카오맵</span>
                <span className="arrow" aria-hidden="true">
                  ↗
                </span>
              </a>
            </div>
          </div>

          <div className="split-right map-pane">
            {/* 지도 이미지 확보 전까지의 자리표시 — 좌표 확정 후 실제 지도로 교체 */}
            <div className="map-placeholder">
              <div className="map-grid" aria-hidden="true" />
              <div className="map-pin" aria-hidden="true">
                <span className="map-pin-dot" />
                <span className="map-pin-ring" />
              </div>
              <div className="map-note">
                <span className="label">MAP — 약도 이미지 교체 예정</span>
                <span className="map-address">{COMPANY.address}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
