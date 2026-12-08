
"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SwarmPortrait from "./SwarmPortrait";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function Hero() {
  const heroRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const hero = heroRef.current;
      if (!hero) return;

      const title = hero.querySelector(".hero-title");
      const portrait = hero.querySelector(".hero-portrait");
      const portraitMotion = hero.querySelector(".hero-portrait-motion");

      const chips = hero.querySelectorAll<HTMLElement>(".hero-chip");
      const chipContents = hero.querySelectorAll<HTMLElement>(".hero-chip > span");
      const introItems = hero.querySelectorAll(".hero-intro > *");
      const statItems = hero.querySelectorAll(".hero-stats > *");

      if (!title || !portrait || !portraitMotion) {
        console.warn("Hero animation elements are missing.");
        return;
      }

      // 1. Initial entrance animation
      const intro = gsap.timeline({
        defaults: {
          ease: "power4.out",
        },
      });

      intro
        .from(title, {
          y: 100,
          opacity: 0,
          duration: 1.3,
        })
        .from(
          portrait,
          {
            y: 180,
            opacity: 0,
            scale: 0.9,
            duration: 1.5,
          },
          "-=0.9"
        )
        .from(
          chips,
          {
            y: 45,
            opacity: 0,
            scale: 0.75,
            stagger: 0.2,
            duration: 0.8,
          },
          "-=0.9"
        )
        .from(
          introItems,
          {
            y: 35,
            opacity: 0,
            stagger: 0.12,
            duration: 0.8,
          },
          "-=0.6"
        )
        .from(
          statItems,
          {
            y: 30,
            opacity: 0,
            stagger: 0.15,
            duration: 0.7,
          },
          "-=0.6"
        );

      // 2. Floating chip animation
      // Animate inner spans so scroll movement on outer chips
      // does not conflict with floating movement.
      chipContents.forEach((chip, index) => {
        gsap.to(chip, {
          y: index % 2 === 0 ? -13 : 13,
          rotation: index % 2 === 0 ? 2 : -2,
          duration: 2.2 + index * 0.3,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: index * 0.2,
        });
      });

      // 3. Portrait floating animation
      gsap.to(portraitMotion, {
        y: -9,
        duration: 3,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      // 4. Scroll parallax
      gsap
        .timeline({
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: 1,
          },
        })
        .to(
          title,
          {
            y: 100,
            scale: 0.92,
            opacity: 0.4,
          },
          0
        )
        .to(
          portrait,
          {
            y: 90,
          },
          0
        )
        .to(
          chips,
          {
            y: -55,
          },
          0
        );
    },
    {
      scope: heroRef,
    }
  );

  return (
    <section
      ref={heroRef}
      className="hero-section relative min-h-[680px] overflow-hidden bg-[#f0f1f5] md:h-[100svh] md:min-h-[650px]"
    >
      {/* Background gradient */}
      <div
        className="
          pointer-events-none absolute inset-0 z-0
          bg-[radial-gradient(ellipse_at_43%_40%,rgba(255,224,160,0.38),transparent_35%),radial-gradient(ellipse_at_75%_35%,rgba(190,185,255,0.25),transparent_40%),radial-gradient(ellipse_at_15%_65%,rgba(255,195,175,0.2),transparent_35%)]
        "
      />

      {/* BIG TYPOGRAPHY */}
      <div className="absolute left-1/2 top-[35px] z-[1] w-full -translate-x-1/2 overflow-hidden text-center">
        <h1
          className="
            hero-title font-bodoni inline-block whitespace-nowrap
            text-[clamp(190px,30vw,410px)]
            font-medium leading-[0.85]
            tracking-[-0.09em] text-[#ff5238]
          "
        >
          Mira
        </h1>
      </div>

      {/* SWARM PORTRAIT */}
      <div
        className="
          hero-portrait absolute left-1/2 top-0 z-[5]
          w-[340px] -translate-x-1/2
          sm:w-[390px]
          md:w-[min(34vw,460px)]
        "
      >
        <div className="hero-portrait-motion relative aspect-[2/3] w-full">
          <SwarmPortrait />
        </div>
      </div>

      {/* FLOATING LABEL 1 */}
      <div className="hero-chip absolute left-[8%] top-[43%] z-20">
        <span
          className="
            inline-block rounded-full bg-[#373cff]
            px-4 py-2.5 text-sm font-bold text-white
            shadow-lg shadow-blue-500/20
          "
        >
          Kofi <span className="mx-1 opacity-40">|</span> Brand identity
        </span>
      </div>

      {/* FLOATING LABEL 2 */}
      <div className="hero-chip absolute right-[8%] top-[30%] z-20">
        <span
          className="
            inline-block rounded-full bg-[#ff5238]
            px-4 py-2.5 text-sm font-bold text-white
            shadow-lg shadow-orange-500/20
          "
        >
          Mei <span className="mx-1 opacity-40">|</span> Web design
        </span>
      </div>

      {/* FLOATING LABEL 3 */}
      <div className="hero-chip absolute right-[21%] top-[65%] z-20">
        <span
          className="
            inline-block rounded-full bg-[#05b990]
            px-4 py-2.5 text-sm font-bold text-white
            shadow-lg shadow-emerald-500/20
          "
        >
          Sami <span className="mx-1 opacity-40">|</span> Motion
        </span>
      </div>

      {/* LEFT INTRODUCTION */}
      <div className="hero-intro absolute bottom-10 left-5 z-30 max-w-[400px] md:bottom-12 md:left-[4%]">
        <p className="mb-4 flex items-center gap-2 text-base font-semibold">
          Hi, I&apos;m Mira <span className="text-xl">👋</span>
        </p>

        <h2 className="font-bodoni text-[42px] font-semibold leading-[1.04] tracking-[-0.04em] md:text-[49px]">
          I design
          <span className="mx-1 rounded-lg bg-[#373cff] px-1.5 text-white">
            brands
          </span>
          <br />
          people
          <span className="mx-1 rounded-lg bg-[#c6f45a] px-1.5 text-black">
            fall for.
          </span>
        </h2>

        <div className="mt-7 flex gap-3">
          <a
            href="#work"
            className="
              rounded-full bg-[#111] px-7 py-3.5
              text-sm font-bold text-white
              transition hover:bg-[#373cff]
            "
          >
            See my work ↗
          </a>

          <a
            href="#about"
            className="
              rounded-full bg-white px-7 py-3.5
              text-sm font-bold text-black
              transition hover:bg-[#c6f45a]
            "
          >
            About me
          </a>
        </div>
      </div>

      {/* RIGHT STATISTICS */}
      <div className="hero-stats absolute bottom-12 right-[4%] z-30 hidden w-[330px] md:block">
        <div className="mb-7 flex items-center justify-end gap-2 text-sm">
          <span className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#05b990] opacity-50" />
            <span className="relative h-3 w-3 rounded-full bg-[#05b990]" />
          </span>

          Taking new projects for spring
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <h3 className="font-bodoni text-6xl">40+</h3>
            <p className="mt-1 text-xs text-black/50">Happy clients</p>
          </div>

          <div>
            <h3 className="font-bodoni text-6xl">6</h3>
            <p className="mt-1 text-xs text-black/50">Years experience</p>
          </div>

          <div>
            <h3 className="font-bodoni text-6xl">3</h3>
            <p className="mt-1 text-xs text-black/50">Awards won</p>
          </div>
        </div>
      </div>
    </section>
  );
}
