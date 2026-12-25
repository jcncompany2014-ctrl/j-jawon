'use client';

import { useSyncExternalStore } from 'react';

const never = () => () => {};

/**
 * 올해 연도. 페이지는 올릴 때 한 번 만들어 두므로 서버가 적은 연도(built)는 "올린 해"에 멈춘다 —
 * 해가 바뀐 뒤에 열어도 맞는 연도가 보이게 브라우저의 시계로 한 번 맞춘다.
 * 자바스크립트가 안 돌면 올린 해가 그대로 보인다.
 */
export function Year({ built }: { built: number }) {
  const year = useSyncExternalStore(
    never,
    () => new Date().getFullYear(),
    () => built
  );
  return <>{year}</>;
}
