
"use client";

import { useRef } from "react";

import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import SelectedWork from "@/components/SelectedWork";
import Services from "@/components/Services";
import Process from "@/components/Process";
import Testimonial from "@/components/Testimonial";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

import { useGsapAnimations } from "@/hooks/useGsapAnimations";


export default function Home() {
  const container = useRef<HTMLDivElement>(null);

  useGsapAnimations(container);

  return (
    <main ref={container}>
      <Navbar />
      <Hero />
      <Marquee />
  
      <SelectedWork />
      <Services />
      <Process />
      <Testimonial />
      <Contact />
      <Footer />
    </main>
  );
}
