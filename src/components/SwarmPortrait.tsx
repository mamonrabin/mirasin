
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface Particle {
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  color: string;
  size: number;
  delay: number;
  curve: number;
  alpha: number;
}

const WIDTH = 900;
const HEIGHT = 1350;
const GAP = 8;

export default function SwarmPortrait() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<gsap.core.Timeline | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const imageRef = useRef<HTMLImageElement | null>(null);

  const progressRef = useRef({ value: 0 });
  const [loaded, setLoaded] = useState(false);

  // Draw particles on canvas
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");

    if (!canvas || !ctx) return;

    const progress = progressRef.current.value;

    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    particlesRef.current.forEach((particle) => {
      const localProgress = gsap.utils.clamp(
        0,
        1,
        (progress - particle.delay) / (1 - particle.delay)
      );

      const eased = gsap.parseEase("power3.out")(localProgress);
      const remaining = 1 - eased;

      const swirl =
        Math.sin(localProgress * Math.PI * 3) *
        particle.curve *
        remaining;

      const x =
        particle.startX +
        (particle.targetX - particle.startX) * eased +
        swirl;

      const y =
        particle.startY +
        (particle.targetY - particle.startY) * eased +
        Math.cos(localProgress * Math.PI * 2) *
          particle.curve *
          remaining;

      ctx.globalAlpha = particle.alpha * (0.35 + eased * 0.65);
      ctx.fillStyle = particle.color;

      ctx.fillRect(x, y, particle.size, particle.size);
    });

    ctx.globalAlpha = 1;
  }, []);

  // Start or replay particle reconstruction
  const startAnimation = useCallback(() => {
    if (!loaded || !canvasRef.current || !imageRef.current) return;

    animationRef.current?.kill();

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const image = imageRef.current;

    if (!ctx) return;

    progressRef.current.value = 0;

    // Create temporary canvas to read image pixels
    const tempCanvas = document.createElement("canvas");

    tempCanvas.width = WIDTH;
    tempCanvas.height = HEIGHT;

    const tempCtx = tempCanvas.getContext("2d", {
      willReadFrequently: true,
    });

    if (!tempCtx) return;

    tempCtx.drawImage(image, 0, 0, WIDTH, HEIGHT);

    const pixels = tempCtx.getImageData(
      0,
      0,
      WIDTH,
      HEIGHT
    ).data;

    const particles: Particle[] = [];

    // Generate particles from image pixels
    for (let y = 0; y < HEIGHT; y += GAP) {
      for (let x = 0; x < WIDTH; x += GAP) {
        const index = (y * WIDTH + x) * 4;
        const alpha = pixels[index + 3];

        if (alpha < 100) continue;

        const edge = Math.floor(Math.random() * 4);

        let startX = 0;
        let startY = 0;

        if (edge === 0) {
          startX = -100 - Math.random() * 500;
          startY = Math.random() * HEIGHT;
        } else if (edge === 1) {
          startX = WIDTH + Math.random() * 500;
          startY = Math.random() * HEIGHT;
        } else if (edge === 2) {
          startX = Math.random() * WIDTH;
          startY = -100 - Math.random() * 500;
        } else {
          startX = Math.random() * WIDTH;
          startY = HEIGHT + Math.random() * 500;
        }

        particles.push({
          startX,
          startY,
          targetX: x,
          targetY: y,
          color: `rgb(${pixels[index]},${pixels[index + 1]},${pixels[index + 2]})`,
          size: GAP * 1.15,
          delay: Math.random() * 0.3,
          curve: (Math.random() - 0.5) * 120,
          alpha: alpha / 255,
        });
      }
    }

    particlesRef.current = particles;

    // Draw initial scattered particles
    draw();

    // Reconstruct portrait
    animationRef.current = gsap.timeline({
      onComplete: () => {
        ctx.clearRect(0, 0, WIDTH, HEIGHT);
        ctx.globalAlpha = 1;

        // Show original sharp portrait
        ctx.drawImage(image, 0, 0, WIDTH, HEIGHT);
      },
    });

    animationRef.current.to(progressRef.current, {
      value: 1,
      duration: 4,
      ease: "power2.inOut",
      onUpdate: draw,
    });
  }, [loaded, draw]);

  // Load portrait image
  useEffect(() => {
    const image = new window.Image();

    image.onload = () => {
      imageRef.current = image;
      setLoaded(true);
    };

    image.onerror = () => {
      console.error(
        "Portrait image not found. Check public/images/portrait.webp"
      );
    };

    image.src = "/images/portrait.webp";

    return () => {
      image.onload = null;
      image.onerror = null;
      animationRef.current?.kill();
    };
  }, []);

  // Trigger animation when portrait enters viewport
  useEffect(() => {
    const canvas = canvasRef.current;

    if (!loaded || !canvas) return;

    const trigger = ScrollTrigger.create({
      trigger: canvas,
      start: "top 75%",
      once: true,
      onEnter: () => {
        startAnimation();
      },
    });

    return () => {
      trigger.kill();
      animationRef.current?.kill();
    };
  }, [loaded, startAnimation]);

  // Clean up animation
  useEffect(() => {
    return () => {
      animationRef.current?.kill();
    };
  }, []);

  return (
    <div
      className="relative h-full w-full"
      onMouseEnter={startAnimation}
    >
      <canvas
        ref={canvasRef}
        width={WIDTH}
        height={HEIGHT}
        className="absolute inset-0 h-full w-full"
      />

      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center text-sm text-black/40">
          Loading portrait...
        </div>
      )}

      {/* Replay button */}
      <button
        type="button"
        onClick={startAnimation}
        disabled={!loaded}
        className="
          absolute bottom-3 left-1/2 z-50
          -translate-x-1/2
          whitespace-nowrap
          rounded-full bg-white/90
          px-5 py-2
          text-xs font-semibold text-black
          shadow-lg backdrop-blur-md
          transition-all duration-300
          hover:scale-105 hover:bg-white
          disabled:opacity-50
        "
      >
        ↻ Replay rebuild
      </button>
    </div>
  );
}
