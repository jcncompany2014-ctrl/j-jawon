"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { COMPANY } from "@/lib/content";
import "./intro.css";

/* 제이자원 로고(빨간 타원 + 파란 J). 모양은 BrandLogo.tsx 의 엠블럼과 같고 좌표만 옮겨져 있다(업무 앱 scrap-ledger 의 로고 모션과 같은 코드). */
const RING = "M442.765 210.194C474.382 210.194 500.169 226.430 500.169 246.336C500.169 266.242 474.382 282.477 442.765 282.477C411.152 282.477 385.366 266.242 385.366 246.336C385.366 226.430 411.152 210.194 442.765 210.194M442.769 211.667C462.607 211.667 478.790 227.239 478.790 246.336C478.790 265.432 462.607 281.007 442.769 281.007C422.927 281.007 406.741 265.432 406.741 246.336C406.741 227.239 422.927 211.667 442.769 211.667";
const J = "M455.444 224.016L455.444 257.968L455.223 260.065L454.567 262.099L453.532 263.945L452.161 265.550L450.505 266.879L448.600 267.879L446.499 268.516L444.333 268.730L431.065 268.730L431.065 262.162L444.368 262.162L445.020 262.099L445.546 261.940L446.020 261.689L446.436 261.355L446.782 260.954L447.038 260.491L447.204 259.985L447.272 259.351L447.272 230.583L432.979 230.583L432.979 224.016Z";
const MIRROR = "translate(885.54 0) scale(-1 1)"; // 안쪽 타원은 반대 방향으로 그린다
const SYMBOL = 114.803 / 125; // 모션 그림 폭에서 로고가 차지하는 비율
// 처음 모션 길이(장면 시간). 실제로는 END / SPEED 초 — 홈페이지는 1.35초 + 헤더로 날아가 앉는 0.6초, 합쳐 1.95초(재어 보니 2초 안쪽).
// 장면의 순서와 간격(빛줄기 → 빨강 → J → 이름)은 업무 앱과 같고, 재생 속도와 끝나는 때만 다르다.
const SPEED = 3, END = 4.06;
const FLY_MS = 500; // 로고가 헤더 자리로 날아가는 시간

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const quint = (p: number) => (p < 0.5 ? 16 * p ** 5 : 1 - Math.pow(-2 * p + 2, 5) / 2);
const outCubic = (p: number) => 1 - Math.pow(1 - p, 3);
const inOut = (p: number) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

type Mote = { x: number; y: number; vx: number; vy: number; t: number; life: number; r: number };

/**
 * 로고 화면. play 이면 빛줄기가 타원을 그리고 빨간색이 번지고 J가 드러나는 처음 모션을 한 번 보이고,
 * 아니면 다 그린 로고와 회사 이름, 흐르는 줄만 보인다(불러오는 동안).
 */
export function LogoLoader({ play = false, onDone }: { play?: boolean; onDone?: () => void }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const root = useRef<HTMLDivElement>(null), done = useRef(onDone);
  useEffect(() => { done.current = onDone; });
  useLayoutEffect(() => {
    const el = root.current; if (!el) return;
    const q = <T extends Element>(s: string) => el.querySelector(s) as T;
    const wrap = q<HTMLDivElement>(".logo-intro-wrap"), svg = q<SVGSVGElement>("svg"), cv = q<HTMLCanvasElement>("canvas"), wiper = q<SVGRectElement>("[data-wipe]"), jrect = q<SVGRectElement>("[data-jclip]");
    if (!play) { // 다 그린 모습으로 바로
      el.classList.add("still"); wrap.classList.add("lit", "lock", "idle"); svg.classList.add("jon", "idle");
      wiper.setAttribute("x", "375"); jrect.setAttribute("height", "50");
      for (const c of el.querySelectorAll<SVGElement>(".comet")) c.style.opacity = "0";
      return;
    }
    const g = cv.getContext("2d"); if (!g) return;
    const size = () => { const d = Math.min(2, window.devicePixelRatio || 1), r = el.getBoundingClientRect(); cv.width = r.width * d; cv.height = r.height * d; g.setTransform(d, 0, 0, d, 0, 0); };
    size(); window.addEventListener("resize", size);
    const tracks = ([["o", 0.25, 1.5], ["i", 0.6, 1.35]] as const).map(([k, s, d]) => {
      const line = q<SVGEllipseElement>(`[data-line="${k}"]`), comet = q<SVGEllipseElement>(`[data-comet="${k}"]`), L = line.getTotalLength();
      line.style.strokeDasharray = `${L}`; line.style.strokeDashoffset = `${L}`; comet.style.strokeDasharray = `${L * 0.1} ${L * 2}`; comet.style.opacity = "0";
      return { line, comet, L, s, d };
    });
    const at = new Set<string>(), once = (k: string, when: number, now: number, f: () => void) => { if (now >= when && !at.has(k)) { at.add(k); f(); } };
    let motes: Mote[] = [], n = 0, raf = 0, last = performance.now();
    const t0 = last;
    const frame = (now: number) => {
      const t = ((now - t0) / 1000) * SPEED, dt = Math.min(0.05, (now - last) / 1000); last = now;
      const box = cv.getBoundingClientRect();
      g.clearRect(0, 0, box.width, box.height);
      for (const x of tracks) {
        const p = clamp((t - x.s) / x.d); if (p <= 0) continue;
        const len = x.L * quint(p), vis = p < 0.08 ? p / 0.08 : p > 0.86 ? clamp((1 - p) / 0.14) : 1;
        x.line.style.strokeDashoffset = `${x.L - len}`; x.comet.style.strokeDashoffset = `${x.L * 0.1 - len}`; x.comet.style.opacity = `${vis}`;
        if (p >= 1) continue;
        const m = x.line.getScreenCTM(), pt = x.line.getPointAtLength(len); if (!m) continue;
        const sx = pt.x * m.a + pt.y * m.c + m.e - box.left, sy = pt.x * m.b + pt.y * m.d + m.f - box.top;
        const gr = g.createRadialGradient(sx, sy, 0, sx, sy, 20);
        gr.addColorStop(0, `rgba(237,28,36,${vis * 0.45})`); gr.addColorStop(0.35, `rgba(237,28,36,${vis * 0.14})`); gr.addColorStop(1, "rgba(237,28,36,0)");
        g.fillStyle = gr; g.beginPath(); g.arc(sx, sy, 20, 0, 6.3); g.fill();
        if (n++ % 4 === 0 && vis > 0.5) motes.push({ x: sx + rnd(-3, 3), y: sy + rnd(-3, 3), vx: rnd(-14, 14), vy: rnd(-26, -6), t: 0, life: rnd(0.7, 1.4), r: rnd(0.5, 1.3) });
      }
      motes = motes.filter((m) => (m.t += dt) < m.life);
      for (const m of motes) { m.x += m.vx * dt; m.y += m.vy * dt; g.fillStyle = `rgba(237,28,36,${Math.sin((Math.PI * m.t) / m.life) * 0.5})`; g.beginPath(); g.arc(m.x, m.y, m.r, 0, 6.3); g.fill(); }
      const w = clamp((t - 1.55) / 1.05); if (w > 0) wiper.setAttribute("x", `${150 + 225 * inOut(w)}`);
      const jp = clamp((t - 2.25) / 0.85); if (jp > 0) jrect.setAttribute("height", `${50 * outCubic(jp)}`);
      once("lit", 1.7, t, () => wrap.classList.add("lit"));
      once("jon", 2.25, t, () => svg.classList.add("jon"));
      once("glint", 2.85, t, () => svg.classList.add("glint"));
      once("lock", 3.25, t, () => wrap.classList.add("lock"));
      once("done", END, t, () => { wrap.classList.add("idle"); done.current?.(); });
      if (t < END + 1.5) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", size); };
  }, [play]);

  return (
    <div ref={root} className="logo-intro" role="status" aria-label="불러오는 중">
      <canvas className="logo-intro-fx" aria-hidden="true" />
      <div className="logo-intro-wrap">
        <svg className="logo-intro-logo" viewBox="380 200 125 92" aria-hidden="true">
          <defs>
            <linearGradient id={`${id}s`} x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".7" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
            <linearGradient id={`${id}g`} x1="0" x2="1"><stop offset="0" stopColor="#fff" /><stop offset=".72" stopColor="#fff" /><stop offset="1" stopColor="#000" /></linearGradient>
            <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="370" y="195" width="150" height="105"><rect data-wipe="" x="150" y="195" width="220" height="105" fill={`url(#${id}g)`} /></mask>
            <clipPath id={`${id}r`}><path clipRule="evenodd" d={RING} /></clipPath>
            <clipPath id={`${id}j`}><rect data-jclip="" x="425" y="222" width="36" height="0" /></clipPath>
          </defs>
          <ellipse className="hole" cx="442.77" cy="246.34" rx="36.5" ry="35" />
          <g mask={`url(#${id}m)`}><path className="ring" fillRule="evenodd" d={RING} /></g>
          <ellipse className="line" data-line="o" cx="442.77" cy="246.34" rx="57.4" ry="36.14" />
          <ellipse className="line" data-line="i" cx="442.77" cy="246.34" rx="36.03" ry="34.67" transform={MIRROR} />
          <ellipse className="comet" data-comet="o" cx="442.77" cy="246.34" rx="57.4" ry="36.14" />
          <ellipse className="comet" data-comet="i" cx="442.77" cy="246.34" rx="36.03" ry="34.67" transform={MIRROR} />
          <g clipPath={`url(#${id}r)`}><rect className="shine" x="372" y="205" width="26" height="85" transform="skewX(-20)" fill={`url(#${id}s)`} /></g>
          <g clipPath={`url(#${id}j)`}><path className="j" d={J} /></g>
        </svg>
        <div className="name"><div className="inner"><b>{COMPANY.nameKo}</b><small>{COMPANY.nameEn}</small><div className="bar"><i /></div></div></div>
      </div>
    </div>
  );
}

/**
 * 첫 화면을 처음 열 때(창마다 한 번) 로고 모션을 보여 주고 헤더 로고 자리로 들어간다. 2초 안쪽.
 * 화면을 누르거나(탭·클릭) 아무 키(Esc 포함)를 누르거나 휠을 굴리면 바로 넘어간다.
 * 움직임 줄이기를 켠 기기, 안내 페이지로 먼저 들어온 사람, 특정 자리(#inquiry 등)로 온 사람에게는 보이지 않는다.
 */
export function LogoIntro() {
  const [stage, setStage] = useState<"off" | "on" | "fly" | "out">("off");
  const cover = useRef<HTMLDivElement>(null), wait = useRef<ReturnType<typeof setTimeout> | undefined>(undefined), fly = useRef(0);
  const go = useRef(false); // 개발 모드는 이 효과를 두 번 돌린다. 한 번 정한 것은 그대로 쓴다.
  useEffect(() => {
    if (!go.current) {
      let seen = true;
      try {
        // 이 문서를 처음 연 주소. 안내 페이지로 들어와 사이트 안에서 첫 화면으로 넘어온 사람에게는 틀지 않는다.
        const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
        const landedHere = !nav || new URL(nav.name).pathname === "/";
        seen = !landedHere || location.pathname !== "/" || !!location.hash || sessionStorage.getItem("jj-intro") === "1" || window.matchMedia("(prefers-reduced-motion: reduce)").matches; /* 안내 페이지로 바로 들어왔거나 첫 화면의 특정 자리(#inquiry 등)로 온 사람은 모션 없이 바로 본다 — 홈페이지에만 있는 조건 */
        if (!seen) sessionStorage.setItem("jj-intro", "1");
      } catch { /* 저장소를 못 쓰면 모션 없이 */ }
      if (seen) return;
      go.current = true;
    }
    const t = setTimeout(() => setStage("on"), 0);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (stage !== "out" && stage !== "fly") return;
    const t = setTimeout(() => setStage("off"), stage === "fly" ? FLY_MS + 100 : 480);
    return () => clearTimeout(t);
  }, [stage]);
  /* 닫기 — 아무 키(Esc 포함)나 휠. 누른 키는 가로채지 않는다(Tab 은 그대로 다음 자리로 간다). */
  useEffect(() => {
    if (stage !== "on") return;
    const close = () => { clearTimeout(wait.current); setStage("out"); };
    window.addEventListener("keydown", close);
    window.addEventListener("wheel", close, { passive: true });
    return () => { window.removeEventListener("keydown", close); window.removeEventListener("wheel", close); };
  }, [stage]);
  /* 모션이 끝나면 로고가 작아지면서 헤더의 로고 자리로 날아가 앉는다. 자리를 못 찾으면 그냥 흐려진다. */
  const land = () => {
    let tries = 0;
    const go = () => {
      const el = cover.current, logo = el?.querySelector<SVGSVGElement>(".logo-intro-logo");
      if (!el || !logo) return;
      const to = [...document.querySelectorAll<HTMLElement>(".hdr-emblem")].map((x) => x.getBoundingClientRect()).find((r) => r.width > 0 && r.height > 0);
      if (!to) { if (++tries < 12) { wait.current = setTimeout(go, 150); return; } setStage("out"); return; }
      const from = logo.getBoundingClientRect(), k = to.width / (from.width * SYMBOL); // 헤더 엠블럼은 여백 없이 로고만이라 그만큼 더 키운다
      const dx = to.left + to.width / 2 - (from.left + from.width / 2), dy = to.top + to.height / 2 - (from.top + from.height / 2), t0 = performance.now();
      logo.style.transformOrigin = "50% 50%";
      const step = (now: number) => { // 다른 움직임처럼 한 장면씩 직접 옮긴다
        const p = Math.max(0, Math.min(1, (now - t0) / FLY_MS)), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        logo.style.transform = `translate(${dx * e}px, ${dy * e}px) scale(${1 + (k - 1) * e})`;
        if (p < 1) fly.current = requestAnimationFrame(step);
      };
      fly.current = requestAnimationFrame(step);
      setStage("fly");
    };
    go();
  };
  useEffect(() => () => { clearTimeout(wait.current); cancelAnimationFrame(fly.current); }, []);
  if (stage === "off") return null;
  return <div ref={cover} className={`logo-intro-cover${stage === "out" ? " out" : stage === "fly" ? " fly" : ""}`} onClick={() => { clearTimeout(wait.current); setStage("out"); }}><LogoLoader play onDone={land} /></div>;
}
