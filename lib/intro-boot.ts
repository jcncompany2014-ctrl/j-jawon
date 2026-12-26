/**
 * 처음 로고 화면을 보일지 화면을 그리기 전에 정한다. app/layout.tsx 의 <head> 에 글자 그대로 들어간다.
 *
 * 보이는 때: 첫 화면(/)을 이 창에서 처음 열 때.
 * 안 보이는 때: 안내 페이지로 들어온 사람, 특정 자리(#inquiry 등)로 온 사람, 움직임 줄이기를 켠 기기, 이미 본 창.
 * 자바스크립트가 꺼져 있으면 이 줄도 돌지 않아 덮개가 나오지 않는다(intro.css 의 기본값이 숨김).
 * 그려진 뒤 1초 안에 다른 코드가 붙지 않으면(느린 폰) 로고 모션을 건너뛰고(skip) 덮개를 흐리며 첫 화면을 시작한다 —
 * 기다리게 하지 않는다. 폰이 바빠 이 시계마저 늦으면 그동안은 멈춘 로고가 보인다(intro.css 의 .logo-intro-wait).
 * 이어지는 단계는 components/LogoIntro.tsx.
 */
export const INTRO_BOOT = `(function(){try{var h=document.documentElement;if(location.pathname!=="/"||location.hash||sessionStorage.getItem("jj-intro")==="1"||matchMedia("(prefers-reduced-motion: reduce)").matches)return;sessionStorage.setItem("jj-intro","1");h.dataset.jj="wait";requestAnimationFrame(function(){window.__jj=performance.now();setTimeout(function(){if(h.dataset.jj!=="wait")return;h.dataset.jj="skip";setTimeout(function(){if(h.dataset.jj==="skip")delete h.dataset.jj},420)},1000)})}catch(e){}})()`;
