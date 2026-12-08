
/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

import React from "react";
import { paintCard } from "./painter";
import { WarpCard, WarpCarouselProps } from "./types";
import { DEFAULT_FONT, WARP_CAROUSEL_CARDS } from "./data";
import { autoplayProgress, DRIFT, LEAD, REST_PHASE, spin, spinN, STEP_FRAMES } from "./animation";
import { createGL, drawFallback, GLState, uploadCards } from "./renderer";
import { parseColor } from "./colors";
import { CH, CW, glowShape, Pose, poseAt } from "./geometry";

function usePrefersReducedMotion() {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);
  return reduced;
}

const mod = (a: number, n: number) => ((a % n) + n) % n;

interface Live {
  P: number;
  from: number;
  to: number;
  t0: number;
  n: number;
  v: number;
  mode: "rest" | "spin" | "drag" | "spring" | "fade";
  nextAuto: number;
  autoPending: boolean;
  fadeFrom: number;
  fadeT0: number;
  dragX: number;
  dragP: number;
  downX: number;
  moved: boolean;
  lastT: number;
  visible: boolean;
  hiddenAt: number;
}

export function WarpCarousel({
  cards = WARP_CAROUSEL_CARDS,
  index,
  defaultIndex = 0,
  onIndexChange,
  autoplay = true,
  interval = 3.6667,
  step = 2,
  background = "#f0f0f0",
  glow,
  warp = 1,
  font = DEFAULT_FONT,
  seconds,
  ariaLabel = "Stat cards",
  className,
  style,
}: WarpCarouselProps) {
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();

  const list = React.useMemo(() => {
    const src = cards && cards.length ? cards : WARP_CAROUSEL_CARDS;
    const out: WarpCard[] = [];
    while (out.length < 4) out.push(...src);
    return out;
  }, [cards]);

  const realCount = cards && cards.length ? cards.length : WARP_CAROUSEL_CARDS.length;
  const N = list.length;
  const stepN = Math.max(1, Math.round(step));
  const gap = Math.max(0.5, interval);

  const controlled = index !== undefined;
  const [inner, setInner] = React.useState(defaultIndex);
  const current = controlled ? (index as number) : inner;
  const startIdx = React.useRef(current).current;

  const live = React.useRef<Live>({
    P: current,
    from: current,
    to: current,
    t0: 0,
    n: STEP_FRAMES,
    v: 0,
    mode: "rest",
    nextAuto: Infinity,
    autoPending: false,
    fadeFrom: current,
    fadeT0: 0,
    dragX: 0,
    dragP: 0,
    downX: 0,
    moved: false,
    lastT: 0,
    visible: true,
    hiddenAt: 0,
  });

  const props = React.useRef({
    onIndexChange,
    controlled,
    autoplay,
    gap,
    stepN,
    seconds,
    reduced,
    realCount,
  });

  // eslint-disable-next-line react-hooks/refs
  props.current = {
    onIndexChange,
    controlled,
    autoplay,
    gap,
    stepN,
    seconds,
    reduced,
    realCount,
  };

  const handles = React.useRef<{ kick: () => void; draw: () => void }>({
    kick: () => {},
    draw: () => {},
  });

  const lastIndex = React.useRef(current);

  const request = React.useCallback((next: number) => {
    const p = props.current;
    if (p.onIndexChange) p.onIndexChange(mod(next, p.realCount));
    if (!p.controlled) setInner(next);
  }, []);

  // a change of the effective index starts a spin (or a cross-fade when motion is reduced)
  React.useEffect(() => {
    const L = live.current;
    const prev = lastIndex.current;
    lastIndex.current = current;
    if (prev === current) return;

    let delta = current - prev;
    if (props.current.controlled && Math.abs(delta) > realCount / 2) {
      delta -= Math.sign(delta) * realCount;
    }

    const now = performance.now() / 1000;
    const fromAuto = L.autoPending;
    L.autoPending = false;

    if (props.current.reduced) {
      L.fadeFrom = L.P;
      L.P = Math.round(L.P) + delta;
      L.mode = "fade";
      L.fadeT0 = now;
    } else if (L.mode !== "spring") {
      const base = Math.round(L.P - DRIFT) + delta;
      L.from = L.P;
      L.to = base + DRIFT;
      L.t0 = now;
      L.n = fromAuto ? props.current.gap * 30 : STEP_FRAMES;
      L.mode = "spin";
    }

    if (!fromAuto) L.nextAuto = now + props.current.gap;
    handles.current.kick();
  }, [current, realCount]);

  React.useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    let gls: GLState | null = createGL(canvas);
    let ctx2d: CanvasRenderingContext2D | null = null;
    if (!gls) ctx2d = canvas.getContext("2d");

    let cardCanvases: HTMLCanvasElement[] = [];
    let texW = 0;
    let raf = 0;
    let disposed = false;

    const bg = parseColor(background, [240, 240, 240]);
    const glowOverride = glow ? parseColor(glow) : null;
    const glowCols = list.map((c) =>
      glowOverride ? glowOverride : parseColor(c.glow || "#7fd0f0")
    );

    const paintAll = (w: number) => {
      cardCanvases = list.map((card) => {
        const cv = document.createElement("canvas");
        cv.width = w;
        cv.height = Math.round((w * CH) / CW);
        paintCard(cv, card, font);
        return cv;
      });

      texW = w;
      if (gls) uploadCards(gls, cardCanvases);
    };

    let W = 0;
    let H = 0;
    let unit = 1;

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      W = Math.max(2, Math.round(r.width * dpr));
      H = Math.max(2, Math.round(r.height * dpr));

      if (canvas.width !== W) canvas.width = W;
      if (canvas.height !== H) canvas.height = H;

      // the 720 unit stage fills the width; short, wide boxes shrink it so the cards always fit the height
      unit = Math.min(W / 720, H / 440);

      const want = Math.min(1024, Math.max(256, Math.round(CW * unit * 1.25)));
      if (want !== texW) paintAll(want);
    };

    const poseSet = (P: number) => {
      const ids = Array.from({ length: N }, (_, c) => ({
        c,
        q: mod(c - P + N / 2, N) - N / 2,
      }))
        .sort((a, b) => Math.abs(a.q) - Math.abs(b.q))
        .slice(0, 4);

      return ids.map(({ c, q }) =>
        Math.abs(q) > 2.05
          ? { pose: [0, 0, 0] as Pose, layer: -1 }
          : { pose: poseAt(q), layer: c }
      );
    };

    const L = live.current;

    const progressAt = (now: number) => {
      const p = props.current;

      if (p.seconds !== undefined) {
        if (p.reduced) {
          const k = p.seconds < LEAD ? 0 : Math.floor((p.seconds - LEAD) / p.gap) + 1;
          return { P: startIdx + k * p.stepN, Pb: 0, mix: 0 };
        }

        return {
          P: autoplayProgress(p.seconds, startIdx, p.stepN, p.gap),
          Pb: 0,
          mix: 0,
        };
      }

      if (L.mode === "spin") {
        const f = (now - L.t0) * 30;
        L.P = L.from + (L.to - L.from) * spinN(f, L.n);
        if (f >= L.n) L.mode = "rest";
      } else if (L.mode === "spring") {
        const dt = Math.min(0.034, Math.max(0, now - L.lastT));
        L.lastT = now;

        const sub = 4;
        for (let i = 0; i < sub; i++) {
          const acc = -60 * (L.P - L.to) - 13 * L.v;
          L.v += (acc * dt) / sub;
          L.P += (L.v * dt) / sub;
        }

        if (Math.abs(L.P - L.to) < 4e-4 && Math.abs(L.v) < 3e-3) {
          L.P = L.to;
          L.v = 0;
          L.mode = "rest";
        }
      } else if (L.mode === "fade") {
        const m = Math.min(1, (now - L.fadeT0) / 0.45);
        if (m >= 1) L.mode = "rest";

        return {
          P: L.P,
          Pb: L.fadeFrom,
          mix: 1 - m * m * (3 - 2 * m),
        };
      }

      return { P: L.P, Pb: 0, mix: 0 };
    };

    const poseArr = new Float32Array(32);
    const glowArr = new Float32Array(24);
    const shapeArr = new Float32Array(24);

    const fill = (set: { pose: Pose; layer: number }[], off: number) => {
      set.forEach((s, i) => {
        const j = off + i;

        poseArr[j * 4] = s.pose[0];
        poseArr[j * 4 + 1] = s.pose[1];
        poseArr[j * 4 + 2] = s.pose[2];
        poseArr[j * 4 + 3] = s.layer;

        const gc = s.layer >= 0 ? glowCols[s.layer] : [255, 255, 255]; // ls:keep (unused slot)

        glowArr[j * 3] = gc[0] / 255;
        glowArr[j * 3 + 1] = gc[1] / 255;
        glowArr[j * 3 + 2] = gc[2] / 255;

        const gs = s.layer >= 0 ? glowShape(s.pose) : [0, 1, 0];

        shapeArr[j * 3] = gs[0];
        shapeArr[j * 3 + 1] = gs[1];
        shapeArr[j * 3 + 2] = gs[2];
      });
    };

    const draw = (now: number) => {
      if (disposed) return;

      const { P, Pb, mix } = progressAt(now);
      const setA = poseSet(P);

      if (gls) {
        const { gl, prog, loc } = gls;

        gl.viewport(0, 0, W, H);
        gl.useProgram(prog);

        fill(setA, 0);
        if (mix > 0) fill(poseSet(Pb), 4);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, gls.tex);

        gl.uniform1i(loc.uTex, 0);
        gl.uniform2f(loc.uRes, W, H);
        gl.uniform1f(loc.uUnit, unit);
        gl.uniform4fv(loc.uPose, poseArr);
        gl.uniform3fv(loc.uGlowCol, glowArr);
        gl.uniform3fv(loc.uGlowShape, shapeArr);
        gl.uniform3f(loc.uBg, bg[0] / 255, bg[1] / 255, bg[2] / 255);
        gl.uniform1f(loc.uWarp, Math.max(0, Math.min(1, warp)));
        gl.uniform1f(loc.uMix, mix);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      } else if (ctx2d) {
        const css = `rgb(${bg[0]}, ${bg[1]}, ${bg[2]})`;

        drawFallback(ctx2d, W, H, unit, setA, cardCanvases, css, glowCols);

        if (mix > 0) {
          ctx2d.globalAlpha = mix;
          drawFallback(ctx2d, W, H, unit, poseSet(Pb), cardCanvases, css, glowCols);
          ctx2d.globalAlpha = 1;
        }
      }
    };

    const loop = () => {
      raf = 0;
      if (disposed || !L.visible) return;

      const now = performance.now() / 1000;
      const p = props.current;

      if (
        p.seconds === undefined &&
        p.autoplay &&
        L.mode !== "drag" &&
        L.mode !== "spring" &&
        now >= L.nextAuto
      ) {
        L.nextAuto = Math.max(L.nextAuto + p.gap, now + p.gap * 0.5);
        L.autoPending = true;
        request(lastIndex.current + p.stepN);
      }

      draw(now);

      const busy = p.seconds === undefined && (L.mode !== "rest" || p.autoplay);
      if (busy) raf = requestAnimationFrame(loop);
    };

    const kick = () => {
      if (!raf && !disposed && L.visible) raf = requestAnimationFrame(loop);
    };

    handles.current = {
      kick,
      draw: () => draw(performance.now() / 1000),
    };

    // the reference opens mid-rest, a moment before its first spin
    const t0 = performance.now() / 1000;

    if (props.current.autoplay && !props.current.reduced && props.current.seconds === undefined) {
      L.from = current - props.current.stepN + DRIFT;
      L.to = current + DRIFT;
      L.t0 = t0 - REST_PHASE / 30;
      L.n = STEP_FRAMES;
      L.mode = "spin";
      L.P = L.from + (L.to - L.from) * spin(REST_PHASE);
      L.nextAuto = t0 + LEAD;
    } else {
      L.nextAuto = t0 + props.current.gap;
    }

    resize();

    const ro = new ResizeObserver(() => {
      resize();
      draw(performance.now() / 1000);
    });

    ro.observe(wrap);

    const setVisible = (vis: boolean) => {
      const now = performance.now() / 1000;
      if (vis === L.visible) return;

      if (!vis) L.hiddenAt = now;
      else {
        const dt = now - L.hiddenAt;
        L.t0 += dt;
        L.fadeT0 += dt;
        L.nextAuto += dt;
        L.lastT = now;
      }

      L.visible = vis;
      if (vis) kick();
    };

    let inView = true;

    const io = new IntersectionObserver((ents) => {
      inView = ents.some((e) => e.isIntersecting);
      setVisible(inView && document.visibilityState === "visible");
    });

    io.observe(wrap);

    const onVis = () => setVisible(inView && document.visibilityState === "visible");

    document.addEventListener("visibilitychange", onVis);

    let lost = false;

    const onLost = (e: Event) => {
      e.preventDefault();
      lost = true;
    };

    const onRestored = () => {
      if (!lost) return;

      lost = false;
      gls = createGL(canvas);
      texW = 0;
      resize();
      kick();
    };

    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    const fonts = (document as unknown as { fonts?: FontFaceSet }).fonts;

    const repaint = () => {
      if (disposed) return;

      texW = 0;
      resize();
      draw(performance.now() / 1000);
    };

    fonts?.addEventListener?.("loadingdone", repaint);

    draw(t0);
    kick();

    return () => {
      disposed = true;

      if (raf) cancelAnimationFrame(raf);

      ro.disconnect();
      io.disconnect();

      document.removeEventListener("visibilitychange", onVis);

      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);

      fonts?.removeEventListener?.("loadingdone", repaint);

      if (gls) {
        gls.gl.deleteTexture(gls.tex);
        gls.gl.deleteProgram(gls.prog);
      }
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list, background, glow, warp, font, N]);

  React.useEffect(() => {
    if (seconds !== undefined) handles.current.draw();
    else handles.current.kick();
  }, [seconds, autoplay, reduced]);

  /* ---------------- interaction ---------------- */

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (seconds !== undefined || e.button > 0) return;

    const L = live.current;

    e.currentTarget.setPointerCapture?.(e.pointerId);

    L.mode = "drag";
    L.dragX = e.clientX;
    L.downX = e.clientX;
    L.dragP = L.P;
    L.v = 0;
    L.moved = false;
    L.lastT = performance.now() / 1000;

    handles.current.kick();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const L = live.current;
    if (L.mode !== "drag") return;

    const r = wrapRef.current!.getBoundingClientRect();
    const unitCss = Math.min(r.width / 720, r.height / 440);
    const now = performance.now() / 1000;

    const P = L.dragP - (e.clientX - L.dragX) / (unitCss * 300);
    const dt = Math.max(1 / 240, now - L.lastT);

    L.v = 0.6 * L.v + 0.4 * ((P - L.P) / dt);
    L.P = P;
    L.lastT = now;

    if (Math.abs(e.clientX - L.downX) > 5) L.moved = true;

    handles.current.draw();
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const L = live.current;
    if (L.mode !== "drag") return;

    const now = performance.now() / 1000;
    L.nextAuto = now + gap;

    if (!L.moved) {
      L.mode = "rest";

      const r = wrapRef.current!.getBoundingClientRect();
      const u = (e.clientX - r.left - r.width / 2) / Math.min(r.width / 720, r.height / 440);

      if (u > 168) request(lastIndex.current + 1);
      else if (u < -168) request(lastIndex.current - 1);

      return;
    }

    if (now - L.lastT > 0.08) L.v = 0;

    const target = Math.round(L.P + L.v * 0.16);
    const from = Math.round(L.dragP - DRIFT);

    L.to = target;
    L.mode = "spring";
    L.lastT = now;

    const next = lastIndex.current + (target - from);

    if (next !== lastIndex.current) {
      lastIndex.current = next;

      const p = props.current;

      if (p.onIndexChange) p.onIndexChange(mod(next, p.realCount));
      if (!p.controlled) setInner(next);
    }

    handles.current.kick();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;

    e.preventDefault();

    request(lastIndex.current + (e.key === "ArrowRight" ? 1 : -1));
  };

  const front = list[mod(current, N)];

  return (
    <div
      ref={wrapRef}
      className={className}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={onKeyDown}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: 420,
        aspectRatio: "5 / 4",
        overflow: "hidden",
        background,
        touchAction: "pan-y",
        userSelect: "none",
        cursor: "grab",
        outline: "none",
        ...style,
      }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          display: "block",
        }}
      />

      <div
        aria-live="polite"
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          overflow: "hidden",
          clipPath: "inset(50%)",
        }}
      >
        {front
          ? `${front.title.replace("\n", " ")}: ${front.value}${front.unit || ""}. ${front.footer || ""}`
          : ""}
      </div>
    </div>
  );
}

export default WarpCarousel;
