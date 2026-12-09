'use client';

import { motion } from 'motion/react';
import { EASE_OUT } from './motion-primitives';

/**
 * 푸터의 마지막 문장. 화면에 들어오면 글자가 하나씩 밑에서 솟는다(Knupfer).
 * 단어 단위로 마스크를 씌우고 줄바꿈도 단어 단위 — 한국어가 음절 중간에서 끊기지 않게.
 * 화면 낭독기는 문장 하나로 읽는다. 동작 줄이기면 처음부터 제자리.
 */
export function FooterLine({ text, className }: { text: string; className?: string }) {
  const words = text.split(' ');
  let n = 0;

  return (
    <motion.p
      className={className}
      // 렌더를 동작 줄이기로 가르지 않는다(서버 HTML 과 어긋남). 동작 줄이기는 MotionConfig 와
      // footer.css 의 미디어쿼리가 처리한다.
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.5 }}
    >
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
                    variants={{ hidden: { y: '110%' }, show: { y: '0%' } }}
                    transition={{ duration: 0.95, delay: i * 0.045, ease: EASE_OUT }}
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
    </motion.p>
  );
}
