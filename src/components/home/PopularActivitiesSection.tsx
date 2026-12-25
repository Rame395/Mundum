import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SafeImage } from "@/components/site/SafeImage";
import type { TripCategoryDTO, TripDTO } from "@/lib/types";

interface PopularActivitiesSectionProps {
  categories: TripCategoryDTO[];
  trips: TripDTO[];
}

export default function PopularActivitiesSection({
  categories,
  trips,
}: PopularActivitiesSectionProps) {
  const countsByCategory = new Map<string, number>();
  for (const trip of trips) {
    for (const catSlug of trip.categories) {
      countsByCategory.set(catSlug, (countsByCategory.get(catSlug) ?? 0) + 1);
    }
  }

  const activeCategories = categories
    .filter((cat) => cat.isActive !== false)
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));

  if (activeCategories.length === 0) return null;

  return (
    <section
      aria-labelledby="popular-activities-heading"
      className="relative z-30 w-full bg-white"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-16 lg:py-20">
        <ScrollReveal direction="up" distance={20}>
          <div className="text-center max-w-4xl mx-auto">
            <span className="inline-flex items-center gap-2 text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#138443] mb-2">
              <span className="h-[2px] w-5 rounded-full bg-[#F47716]" />
              Ways to Explore
              <span className="h-[2px] w-5 rounded-full bg-[#F47716]" />
            </span>
            <h2
              id="popular-activities-heading"
              className="font-heading font-extrabold text-[#1e1915] text-[clamp(1.5rem,2.9vw,2.5rem)] leading-[1.15] tracking-[-0.02em]"
            >
              Popular <span className="text-[#F47716]">Activities</span>
            </h2>
            <p className="mt-2 max-w-2xl mx-auto text-[13.5px] sm:text-[15.5px] text-[#4a423a]">
              From high-altitude glacier passes to valley heritage walks, choose the pace and style that fits your journey
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-7 sm:mt-10 grid grid-cols-2 sm:flex sm:flex-wrap sm:justify-center gap-3.5 sm:gap-6">
          {activeCategories.map((cat, idx) => {
            const count = countsByCategory.get(cat.slug) ?? 0;
            const imageSrc =
              cat.heroImage?.trim() || `/images/trips/${cat.slug}.jpg`;

            return (
              <ScrollReveal
                key={cat.id}
                direction="up"
                distance={20}
                delay={idx * 0.04}
                className="w-full sm:w-[calc(50%-12px)] md:w-[calc(33.333%-16px)] lg:w-[calc(25%-18px)]"
              >
                <Link
                  href={`/destinations/category/${cat.slug}`}
                  className="group block h-full rounded-[14px] sm:rounded-[16px] bg-white border border-[#DCE9E1]/85 shadow-[0_12px_30px_-14px_rgba(30,25,21,0.16)] overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-[#F47716]/65 hover:shadow-[0_20px_40px_-16px_rgba(13,36,24,0.24)]"
                >
                  <div className="relative h-[120px] sm:h-[195px] w-full overflow-hidden bg-[#072413]">
                    <SafeImage
                      src={imageSrc}
                      alt={cat.name}
                      fill
                      sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 48vw"
                      className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </div>

                  <div className="px-3.5 py-3 sm:px-5 sm:py-4 flex items-center justify-between gap-2 sm:gap-3">
                    <div className="min-w-0">
                      <h3 className="font-heading font-bold text-[13.5px] sm:text-[16.5px] text-[#1e1915] group-hover:text-[#138443] transition-colors leading-snug line-clamp-1">
                        {cat.name}
                      </h3>
                      <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-[12.5px] font-medium text-[#6b6258] tabular-nums">
                        {count} {count === 1 ? "Activity" : "Activities"}
                      </p>
                    </div>

                    <ArrowRight className="h-4 w-4 sm:h-4.5 sm:w-4.5 text-[#4a423a] group-hover:text-[#F47716] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </div>
                </Link>
              </ScrollReveal>
            );
          })}
        </div>

        <div className="mt-8 sm:mt-10 text-center">
          <Link
            href="/destinations"
            className="inline-flex items-center gap-2 rounded-full bg-[#138443] hover:bg-[#0D5C2E] px-7 py-3.5 text-[13.5px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(20,94,53,0.45)] transition-colors"
          >
            <span>View All Activities</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </Link>
        </div>
      </div>
    </section>
  );
}
