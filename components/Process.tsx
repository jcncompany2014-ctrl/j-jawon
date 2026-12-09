'use client';

import { useSyncExternalStore } from 'react';
import { useReducedMotion } from 'motion/react';
import { ProcessPinned } from './ProcessPinned';
import { ProcessStack } from './ProcessStack';

/**
 * 처리 과정 — 발생처 → 수거 → 계량 → 가공 → 납품. 실제로 이 순서로 일어나므로 번호를 단다.
 *
 * 넓은 화면에서는 짐 한 차를 따라가는 고정 스크롤판(ProcessPinned), 폰·태블릿과 "동작 줄이기"
 * 에서는 차례로 쌓인 목록(ProcessStack)이다. 서버는 늘 쌓인 목록을 그린다 — 자바스크립트가
 * 늦어도 내용과 최종 숫자가 다 보이고, 넓은 화면이면 그 뒤에 고정판으로 바뀐다(이 섹션은 첫
 * 화면 아래라 바뀌는 순간이 보이지 않는다).
 */

const WIDE = '(min-width: 1024px) and (min-height: 620px)';

function subscribe(cb: () => void) {
  const m = window.matchMedia(WIDE);
  m.addEventListener('change', cb);
  return () => m.removeEventListener('change', cb);
}

export function Process() {
  const reduced = useReducedMotion();
  const wide = useSyncExternalStore(subscribe, () => window.matchMedia(WIDE).matches, () => false);
  const pinned = wide && reduced === false;

  return (
    <section id="process" className={`on-zinc proc ${pinned ? 'is-pinned' : 'section is-stacked'}`}>
      {/* 고정판은 스크롤이 길다 — 키보드로 바로 건너뛸 수 있게. */}
      <a href="#control" className="proc-skip">
        처리 과정 건너뛰기
      </a>
      {pinned ? <ProcessPinned /> : <ProcessStack />}
    </section>
  );
}
