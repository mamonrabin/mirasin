
const Testimonial = () => {
  return (
    <section className="testimonial relative overflow-hidden bg-[#f36acb] px-6 py-32 md:px-12">
      <p className="mb-12 text-sm font-semibold">Kind words ✦</p>

      <h2 className="heading-font max-w-[1100px] text-4xl leading-[1.2] tracking-tight md:text-7xl">
        She designed the app with our engineers, not for them.
        It shipped on time and people actually like opening their bank.
      </h2>

      <div className="mt-14">
        <p className="font-bold">Daniel Smith</p>
        <p className="mt-1 text-sm opacity-70">
          Founder, Orbit Bank
        </p>
      </div>
    </section>
  );
};

export default Testimonial;
