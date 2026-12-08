
import Image from "next/image";
import { projects } from "@/data/projects";

const SelectedWork = () => {
  return (
    <section id="work" className="px-6 py-28 md:px-12">

      <div className="mb-14 flex items-end justify-between">
        <div>
          <p className="mb-4 text-sm text-gray-500">Selected projects ✦</p>
          <h2 className="heading-font text-5xl md:text-7xl">
            Good work,
            <br />
            good people.
          </h2>
        </div>

        <p className="hidden max-w-[250px] text-sm leading-6 text-gray-500 md:block">
          A collection of brands, digital experiences and creative ideas.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {projects.map((project) => (
          <article
            key={project.id}
            className="project-card group overflow-hidden rounded-2xl p-4"
            style={{ backgroundColor: project.color }}
          >
            <div className="relative h-[300px] overflow-hidden rounded-xl bg-white/20 md:h-[430px]">
              <Image
                src={project.image}
                alt={project.name}
                fill
                className="object-cover transition duration-700 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>

            <div className="flex items-end justify-between py-6 text-white">
              <div>
                <p className="mb-2 text-xs opacity-70">
                  {project.category}
                </p>
                <h3 className="heading-font text-3xl md:text-4xl">
                  {project.name}
                </h3>
              </div>

              <span className="text-3xl transition group-hover:rotate-45">
                ↗
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default SelectedWork;
