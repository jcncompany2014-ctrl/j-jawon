'use client';

import { useRef } from 'react';
import { motion } from 'motion/react';
import { EASE_OUT, useRevealed } from './motion-primitives';

/**
 * 푸터의 마지막 문장. 화면에 들어오면 글자가 하나씩 밑에서 솟는다(Knupfer).
 * 단어 단위로 마스크를 씌우고 줄바꿈도 단어 단위 — 한국어가 음절 중간에서 끊기지 않게.
 * 화면 낭독기는 문장 하나로 읽는다. 동작 줄이기면 처음부터 제자리.
 * 서버 HTML 에서는 글자가 제자리에 있다 — 자바스크립트가 안 돌아도 문장이 보인다.
 * 첫 화면(홈)에서만 쓴다. 안내 페이지의 푸터는 움직임 없이 같은 문장을 그대로 적는다.
 */
export function FooterLine({ text, className }: { text: string; className?: string }) {
  const words = text.split(' ');
  let n = 0;
  const ref = useRef<HTMLParagraphElement>(null);
  const shown = useRevealed(ref, { amount: 0.5 });

  return (
    // 렌더를 동작 줄이기로 가르지 않는다(서버 HTML 과 어긋남). 동작 줄이기는 MotionConfig 와
    // footer.css 의 미디어쿼리가 처리한다.
    <p ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, wi) => (
          <span key={wi}>
            <span className="ftr-word">
              {Array.from(w).map((ch) => {
                const i = n++;
                return (
                  <motion.span
                    key={i}
                    className="ftr-ch"
                    initial={false}
                    animate={{ y: shown ? '0%' : '110%' }}
                    transition={shown ? { duration: 0.95, delay: i * 0.045, ease: EASE_OUT } : { duration: 0 }}
                  >
                    {ch}
                  </motion.span>
                );
              })}
            </span>
            {wi < words.length - 1 && ' '}
          </span>
        ))}
      </span>
    </p>
  );
}
