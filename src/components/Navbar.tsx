import Image from "next/image";

const Navbar = () => {
  return (
    <header className="absolute left-0 top-0 z-50 w-full px-5 py-5 md:px-12">
      <nav className="mx-auto flex max-w-[1500px] items-center justify-between">

        {/* Logo */}
        <a href="#" className="flex items-center gap-3">
          <div className="relative h-10 w-10 overflow-hidden rounded-full border-2 border-white">
            <Image
              src="/images/portrait.webp"
              alt="Mira Sen"
              fill
              className="object-cover"
              sizes="40px"
            />
          </div>

          <span className="font-bodoni text-2xl font-bold">
            Mira Sen
          </span>
        </a>

        {/* Navigation */}
        <div className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-9 rounded-full border border-black/10 bg-white/80 px-7 py-4 shadow-sm backdrop-blur-xl md:flex">
          {["Work", "alloy", "warpcarousel", "Contact"].map((item) => (
            <a
              key={item}
              href={`${item.toLowerCase()}`}
              className="text-sm font-medium transition-colors hover:text-[#ff5238]"
            >
              {item}
            </a>
          ))}
        </div>

        {/* Contact button */}
        <a
          href="#contact"
          className="rounded-full bg-[#111] px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#ff5238]"
        >
          Say hello ↗
        </a>
      </nav>
    </header>
  );
};

export default Navbar;