
const Footer = () => {
  return (
    <footer className="border-t border-black/10 px-6 py-8 md:px-12">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
        <p className="font-bold">
          Mira<span className="text-[#ff5238]">.</span>
        </p>

        <div className="flex gap-6 text-sm text-gray-500">
          <a href="#">Instagram ↗</a>
          <a href="#">Behance ↗</a>
          <a href="#">LinkedIn ↗</a>
        </div>

        <p className="text-xs text-gray-500">
          © 2026 All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
