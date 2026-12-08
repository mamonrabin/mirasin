
const steps = [
  {
    number: "01",
    title: "Discover",
    description: "Understanding your vision, goals and audience.",
  },
  {
    number: "02",
    title: "Strategy",
    description: "Creating a clear direction for the project.",
  },
  {
    number: "03",
    title: "Design",
    description: "Turning ideas into beautiful experiences.",
  },
  {
    number: "04",
    title: "Launch",
    description: "Making everything ready for the world.",
  },
];

const Process = () => {
  return (
    <section id="about" className="px-6 py-28 md:px-12">
      <div className="mb-14">
        <p className="mb-4 text-sm text-gray-500">How I work ✦</p>
        <h2 className="heading-font text-5xl md:text-7xl">
          From hello
          <br />
          to <span className="text-blue-600">launch.</span>
        </h2>
      </div>

      <div className="grid gap-5 md:grid-cols-4">
        {steps.map((step) => (
          <div
            key={step.number}
            className="process-card min-h-[280px] rounded-2xl border border-black/10 bg-white p-7"
          >
            <span className="text-sm text-gray-400">
              {step.number}
            </span>

            <div className="mt-24">
              <h3 className="heading-font text-3xl">
                {step.title}
              </h3>
              <p className="mt-4 text-sm leading-6 text-gray-500">
                {step.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Process;
