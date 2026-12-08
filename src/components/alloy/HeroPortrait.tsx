
"use client";

import Image from "next/image";
import { useRef } from "react";
import type { PointerEvent, CSSProperties } from "react";

import gsap from "gsap";
import { useGSAP } from "@gsap/react";

import photo from "@/asserts/images/portrait.webp";
import photo2 from "@/asserts/images/android.webp";

gsap.registerPlugin(useGSAP);

export default function HeroPortrait() {
  const containerRef = useRef<HTMLDivElement>(null);
  const cleanRef = useRef<HTMLDivElement>(null);
  const metalRef = useRef<HTMLDivElement>(null);

  const mouse = useRef({ x: -500, y: -500 });

  const quickX = useRef<((value: number) => void) | null>(null);
  const quickY = useRef<((value: number) => void) | null>(null);

  useGSAP(
    () => {
      const clean = cleanRef.current;
      const metal = metalRef.current;

      if (!clean || !metal) return;

      // Smooth cursor animation
      quickX.current = gsap.quickTo(mouse.current, "x", {
        duration: 0.35,
        ease: "power3.out",
        onUpdate: () => {
          metal.style.setProperty("--mouse-x", `${mouse.current.x}px`);
        },
      });

      quickY.current = gsap.quickTo(mouse.current, "y", {
        duration: 0.35,
        ease: "power3.out",
        onUpdate: () => {
          metal.style.setProperty("--mouse-y", `${mouse.current.y}px`);
        },
      });

      // Portrait entrance
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
      });

      tl.fromTo(
        clean,
        {
          y: 180,
          opacity: 0,
          scale: 0.85,
        },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 1.3,
        }
      );

      // Metallic portrait reveal
      tl.fromTo(
        metal,
        {
          opacity: 0,
          y: 60,
        },
        {
          opacity: 1,
          y: 0,
          duration: 1.3,
        },
        "-=1"
      );
    },
    { scope: containerRef }
  );

  const handlePointerMove = (
    e: PointerEvent<HTMLDivElement>
  ) => {
    const container = containerRef.current;

    if (!container) return;

    const rect = container.getBoundingClientRect();

    quickX.current?.(e.clientX - rect.left);
    quickY.current?.(e.clientY - rect.top);
  };

  const handlePointerLeave = () => {
    quickX.current?.(-500);
    quickY.current?.(-500);
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="
        absolute bottom-0 left-1/2 z-20
        h-full w-full
        -translate-x-1/2
        overflow-visible
        cursor-crosshair
      "
    >
 {/* CHROME / METALLIC PORTRAIT */}
      {/* PORTRAIT PARALLAX WRAPPER */}
<div
  data-parallax="1"
  className="parallax-motion absolute inset-0"
>
  {/* CLEAN PORTRAIT */}
  <div
    ref={cleanRef}
    className="absolute left-1 top-2 inset-0 z-10"
  >
    <Image
      src={photo2}
      alt="Clean portrait"
      fill
      priority
      sizes="(max-width: 768px) 95vw, 900px"
      className="object-contain object-bottom"
    />
  </div>

  {/* METALLIC PORTRAIT */}
  <div
    ref={metalRef}
    className="metallic-reveal pointer-events-none absolute inset-0 z-20"
    style={
      {
        "--mouse-x": "-500px",
        "--mouse-y": "-500px",
      } as CSSProperties
    }
  >
    <Image
      src={photo}
      alt="Metallic portrait"
      fill
      priority
      sizes="(max-width: 768px) 95vw, 900px"
      className="object-contain object-bottom"
    />
  </div>
</div>

     
    </div>
  );
}
