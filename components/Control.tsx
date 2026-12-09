import { Reveal, RevealText } from './motion-primitives';
import { ControlStage } from './ControlStage';

/**
 * 관제 — 계량대에서 찍힌 숫자가 본사 화면의 재고·배차로 그대로 이어진다는 것을
 * 화면 그림으로 보여준다. 발주처가 가장 궁금해하는 것("내 물량이 지금 어디 있나")에
 * 대한 답이고, 이 회사가 다른 고철상과 갈리는 지점이다.
 *
 * 화면 속 수치는 예시다. 화면 위에 "예시 화면"을 붙이고, 아래에도 분명히 적는다.
 * 세 가지 요점(A · B · C)은 화면의 지시선과 같은 글자로 짝을 맞춘다 — 폰에서는 지시선 대신
 * 화면 속 글자 표시와 이 목록이 짝이 된다.
 */

const POINTS = [
  {
    tag: 'A',
    callout: '계량대에서 바로 들어온 숫자',
    title: '계량 기록은 전부 남깁니다',
    body: '차량마다 총중량·공차중량·실중량과 시각이 찍힙니다. 발주처가 요청하면 그날 계량표를 그대로 드립니다.',
  },
  {
    tag: 'B',
    callout: '실사 기준 재고',
    title: '재고는 실사로 맞춥니다',
    body: '들어온 무게가 그대로 나가지 않습니다. 이물질·수분만큼 빠지는 양을 실사로 보정해, 장부가 아니라 실제 쌓인 양을 봅니다.',
  },
  {
    tag: 'C',
    callout: '빈 차 연계 배차',
    title: '빈 차로 돌아오지 않게',
    body: '납품을 끝낸 차를 그 근처 발생처에 바로 이어 붙입니다. 기사는 휴대폰 링크 하나로 배차를 받고 버튼 하나로 완료합니다.',
  },
];

export function Control() {
  return (
    <section id="control" className="section on-steel control">
      <div className="shell">
        <header className="section-head">
          <p className="kicker">관제</p>
          <RevealText as="h2" className="display" lines={['오늘 몇 톤이 들어왔고,', '지금 몇 톤이 쌓여 있는지']} />
          <p className="lede">
            계량대에서 찍힌 숫자가 그대로 본사 화면의 재고와 배차로 이어집니다. 누가 따로 집계하지 않아도 같은 숫자를 봅니다.
          </p>
        </header>

        <Reveal>
          <ControlStage />
        </Reveal>

        <ul className="ctrl-points">
          {POINTS.map((p) => (
            <li key={p.tag}>
              <p className="ctrl-point-tag">
                <b aria-hidden="true">{p.tag}</b>
                <span>{p.callout}</span>
              </p>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
            </li>
          ))}
        </ul>

        <p className="ctrl-note">
          <span className="ctrl-ex">예시 화면</span>
          화면은 이해를 돕기 위한 예시이며, 표시된 수치와 차량 정보는 실제 운영값이 아닙니다.
        </p>
      </div>
    </section>
  );
}
