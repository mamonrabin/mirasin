
"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export const useGsapAnimations = (
  container: React.RefObject<HTMLDivElement | null>
) => {
  useGSAP(
    () => {
      // HERO ANIMATION
      const hero = gsap.timeline({
        defaults: {
          ease: "power4.out",
        },
      });

      hero
        .from(".hero-title", {
          y: 180,
          opacity: 0,
          duration: 1.3,
        })
        .from(
          ".hero-image",
          {
            y: 120,
            opacity: 0,
            scale: 0.8,
            duration: 1.2,
          },
          "-=0.9"
        )
        .from(
          ".hero-tag",
          {
            y: 40,
            opacity: 0,
            stagger: 0.15,
            duration: 0.7,
          },
          "-=0.6"
        )
        .from(
          ".hero-bottom",
          {
            y: 60,
            opacity: 0,
            duration: 1,
          },
          "-=0.5"
        );

      // FLOATING LABELS
      gsap.to(".hero-tag", {
        y: -12,
        duration: 2,
        repeat: -1,
        yoyo: true,
        stagger: 0.3,
        ease: "sine.inOut",
      });

      // PROJECT CARDS
      gsap.from(".project-card", {
        scrollTrigger: {
          trigger: "#work",
          start: "top 75%",
        },
        y: 100,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: "power3.out",
      });

      // SERVICE CARDS
      gsap.from(".service-card", {
        scrollTrigger: {
          trigger: "#services",
          start: "top 75%",
        },
        y: 100,
        opacity: 0,
        scale: 0.9,
        duration: 0.9,
        stagger: 0.15,
        ease: "power3.out",
      });

      // PROCESS CARDS
      gsap.from(".process-card", {
        scrollTrigger: {
          trigger: ".process-card",
          start: "top 80%",
        },
        y: 80,
        opacity: 0,
        duration: 0.8,
        stagger: 0.2,
        ease: "power3.out",
      });

      // TESTIMONIAL
      gsap.from(".testimonial h2", {
        scrollTrigger: {
          trigger: ".testimonial",
          start: "top 75%",
        },
        y: 100,
        opacity: 0,
        duration: 1.2,
        ease: "power4.out",
      });

      // CONTACT
      gsap.from("#contact h2", {
        scrollTrigger: {
          trigger: "#contact",
          start: "top 75%",
        },
        y: 100,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
      });

    },
    {
      scope: container,
    }
  );
};
