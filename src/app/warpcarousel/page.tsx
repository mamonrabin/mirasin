"use client";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import WarpCarousel from "@/components/WarpCarousel";

export default function Page() {
  return (
    <main className="min-h-screen bg-[#f0f0f0] flex flex-col items-center justify-center">
   {/* <Navbar/> */}
      <div className="-mt-20">
        <WarpCarousel
          autoplay
          interval={3.6667}
          step={2}
          warp={1}
          background="#f0f0f0"
        />
      </div>
   <Footer/>
    </main>
  );
}