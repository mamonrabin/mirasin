
const services = [
  {
    number: "01",
    title: "Brand Identity",
    text: "Building brands that people remember.",
    color: "#343cff",
  },
  {
    number: "02",
    title: "Websites",
    text: "Beautiful websites that make an impact.",
    color: "#ff573d",
  },
  {
    number: "03",
    title: "Motion",
    text: "Bringing ideas to life with movement.",
    color: "#f36acb",
  },
  {
    number: "04",
    title: "Packaging",
    text: "Products that stand out on every shelf.",
    color: "#c5f45a",
  },
];

const Services = () => {
  return (
    <section id="services" className="px-6 py-28 md:px-12">
      <div className="mb-12">
        <p className="mb-4 text-sm text-gray-500">What I do ✦</p>
        <h2 className="heading-font text-5xl md:text-7xl">
          A little bit
          <br />
          of everything.
        </h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {services.map((service) => (
          <div
            key={service.number}
            className="service-card flex min-h-[350px] flex-col justify-between rounded-2xl p-7"
            style={{ backgroundColor: service.color }}
          >
            <span className="text-sm font-bold">{service.number}</span>

            <div>
              <h3 className="heading-font mb-4 text-3xl">
                {service.title}
              </h3>
              <p className="max-w-[220px] text-sm leading-6">
                {service.text}
              </p>
              <div className="mt-8 text-4xl">↗</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Services;
