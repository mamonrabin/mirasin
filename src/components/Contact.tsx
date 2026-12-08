
const Contact = () => {
  return (
    <section id="contact" className="px-6 py-32 md:px-12">
      <p className="mb-8 text-sm text-gray-500">Have a project in mind?</p>

      <h2 className="heading-font text-6xl leading-[1.05] tracking-tight md:text-[110px]">
        Let&apos;s make
        <br />
        something <span className="text-[#ff5238]">lovely.</span>
      </h2>

      <div className="mt-14 flex flex-col justify-between gap-8 md:flex-row md:items-end">
        <div>
          <p className="text-sm text-gray-500">
            Want to work together?
          </p>

          <a
            href="mailto:hello@example.com"
            className="mt-3 inline-block rounded-full bg-black px-8 py-4 text-white transition hover:bg-[#ff5238]"
          >
            hello@example.com ↗
          </a>
        </div>

        <p className="text-sm text-gray-500">
          Available for selected projects.
        </p>
      </div>
    </section>
  );
};

export default Contact;
