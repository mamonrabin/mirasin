
const clients = [
  "Northline",
  "Mosaic",
  "Pebble",
  "Lumo",
  "Okra",
];

const Marquee = () => {
  return (
    <section className="overflow-hidden border-y border-black/10 py-8">
      <div className="marquee-track flex w-max items-center gap-16">
        {[...clients, ...clients, ...clients].map((client, index) => (
          <span
            key={index}
            className="heading-font text-3xl font-bold text-black/60 md:text-5xl"
          >
            ✦ {client}
          </span>
        ))}
      </div>

      <style jsx>{`
        .marquee-track {
          animation: marquee 25s linear infinite;
        }

        @keyframes marquee {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(-33.333%);
          }
        }
      `}</style>
    </section>
  );
};

export default Marquee;
