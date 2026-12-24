"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SafeImage } from "@/components/site/SafeImage";
import type { JournalPostDTO } from "@/lib/types";

function formatShortDateUTC(iso?: string | null): string {
  if (!iso) return "";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

function getInitials(name?: string | null): string {
  if (!name?.trim()) return "MT";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

function getPostTags(post: JournalPostDTO): string[] {
  const list: string[] = [];
  if (post.category?.trim()) list.push(post.category.trim());
  for (const t of post.tags ?? []) {
    const clean = t.trim();
    if (clean && !list.some((x) => x.toLowerCase() === clean.toLowerCase())) {
      list.push(clean);
    }
    if (list.length >= 2) break;
  }
  if (list.length < 2 && post.readingTimeMin > 0) {
    list.push(`${post.readingTimeMin} min read`);
  }
  return list.slice(0, 2);
}

export default function LatestBlogSection({
  posts,
}: {
  posts: JournalPostDTO[];
}) {
  if (posts.length === 0) {
    return null;
  }

  const featuredPost = posts[0];
  const gridPosts = posts.slice(1, 4);
  const featuredDate = formatShortDateUTC(
    featuredPost.publishedAt || featuredPost.updatedAt
  );
  const featuredTags = getPostTags(featuredPost);
  const featuredSummary = (
    featuredPost.excerpt ||
    featuredPost.description ||
    featuredPost.subtitle ||
    ""
  ).trim();

  return (
    <section
      id="latest-journal"
      aria-labelledby="latest-journal-heading"
      className="relative z-30 w-full bg-[#eaf6ef] border-t border-[#cde4d6]/80 scroll-mt-20"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-16 lg:py-20">
        {/* Centered Header */}
        <ScrollReveal direction="up" distance={18}>
          <div className="text-center max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-2 text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#1b564a] mb-2">
              <span className="h-[2px] w-5 rounded-full bg-[#d4943a]" />
              Travel Stories &amp; Trail Guides
              <span className="h-[2px] w-5 rounded-full bg-[#d4943a]" />
            </span>
            <h2
              id="latest-journal-heading"
              className="font-heading font-extrabold text-[#1e1915] text-[clamp(1.5rem,2.9vw,2.5rem)] leading-[1.15] tracking-[-0.02em]"
            >
              Latest From Our{" "}
              <span className="text-[#d4943a]">Journal</span>
            </h2>
            <p className="mt-2 text-[13.5px] sm:text-[15.5px] text-[#4a423a]">
              Field notes, route conditions, and practical Himalayan trekking advice from our expedition team
            </p>
          </div>
        </ScrollReveal>

        {/* Row 1: Featured Spotlight Article (Image Left + Editorial Copy Right) */}
        <ScrollReveal direction="up" distance={20} className="mt-7 sm:mt-12">
          <Link
            href={`/journal/${featuredPost.slug}`}
            className="group grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7 lg:gap-10 items-center rounded-[18px] sm:rounded-[20px] bg-white border border-[#cde4d6] hover:border-[#d4943a] p-3.5 sm:p-6 shadow-[0_16px_40px_-22px_rgba(30,25,21,0.18)] hover:shadow-[0_22px_48px_-20px_rgba(20,94,53,0.2)] transition-all duration-300"
          >
            {/* Left Featured Photograph */}
            <div className="lg:col-span-6 relative aspect-[16/9] sm:aspect-[16/11] w-full overflow-hidden rounded-[12px] sm:rounded-[14px] bg-[#1e1915]">
              <SafeImage
                src={featuredPost.image}
                alt={featuredPost.title}
                fill
                sizes="(min-width: 1024px) 580px, 100vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>

            {/* Right Featured Copy */}
            <div className="lg:col-span-6 flex flex-col justify-center px-1 sm:px-2 py-1">
              <div className="flex flex-wrap items-center gap-2">
                {featuredTags[0] && (
                  <span className="rounded-[6px] bg-[#eaf6ef] border border-[#ecc077]/50 px-2.5 py-1 text-[11px] font-semibold text-[#b3751e]">
                    {featuredTags[0]}
                  </span>
                )}
                {featuredTags[1] && (
                  <span className="rounded-[6px] bg-[#edf5f3] border border-[#1b564a]/15 px-2.5 py-1 text-[11px] font-semibold text-[#1b564a]">
                    {featuredTags[1]}
                  </span>
                )}
                {featuredDate && (
                  <span className="text-[12px] font-medium text-[#6b6258] ml-1">
                    {featuredDate}
                  </span>
                )}
              </div>

              <h3 className="mt-3 sm:mt-4 font-heading font-extrabold text-[19px] sm:text-[28px] lg:text-[31px] text-[#1e1915] group-hover:text-[#1b564a] leading-[1.2] tracking-[-0.015em] transition-colors">
                {featuredPost.title}
              </h3>

              {featuredPost.subtitle?.trim() && (
                <p className="mt-2 sm:mt-3 text-[13.5px] sm:text-[15px] font-medium text-[#1e1915]/85 leading-relaxed line-clamp-2 sm:line-clamp-none">
                  {featuredPost.subtitle}
                </p>
              )}

              {featuredSummary && (
                <p className="mt-2 text-[13px] sm:text-[14.5px] leading-[1.65] text-[#4a423a] line-clamp-2 sm:line-clamp-3">
                  {featuredSummary}
                </p>
              )}

              <div className="mt-4 sm:mt-6">
                <span className="inline-flex items-center gap-1.5 text-[13px] sm:text-[13.5px] font-bold text-[#1e1915] group-hover:text-[#d4943a] transition-colors">
                  <span>Read Article</span>
                  <ArrowUpRight className="h-4 w-4 text-[#d4943a] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </div>
          </Link>
        </ScrollReveal>

        {/* Row 2: Horizontal Swipe Strip on Mobile + 3-Column Supporting Article Grid on md+ */}
        {gridPosts.length > 0 && (
          <ScrollReveal
            direction="up"
            distance={20}
            className="mt-5 sm:mt-8 flex md:grid md:grid-cols-3 gap-4 sm:gap-6 lg:gap-7 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-2 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0 no-scrollbar"
          >
            {gridPosts.map((post) => {
              const tags = getPostTags(post);
              const dateLabel = formatShortDateUTC(
                post.updatedAt || post.publishedAt
              );
              const summary = (
                post.excerpt ||
                post.description ||
                post.subtitle ||
                ""
              ).trim();

              return (
                <div
                  key={post.id}
                  className="w-[78vw] max-w-[305px] shrink-0 snap-start md:w-auto md:max-w-none h-full"
                >
                  <Link
                    href={`/journal/${post.slug}`}
                    className="group h-full flex flex-col overflow-hidden rounded-[18px] bg-white border border-[#cde4d6] hover:border-[#d4943a] shadow-[0_12px_30px_-18px_rgba(30,25,21,0.16)] hover:shadow-[0_20px_40px_-18px_rgba(20,94,53,0.2)] transition-all duration-300"
                  >
                    {/* Card Image */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1e1915]">
                      <SafeImage
                        src={post.image}
                        alt={post.title}
                        fill
                        sizes="(min-width: 1024px) 380px, (min-width: 768px) 33vw, 100vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    {/* Card Content */}
                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      {/* Category & Tag Pills */}
                      {tags.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {tags[0] && (
                            <span className="rounded-[6px] bg-[#eaf6ef] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#b3751e]">
                              {tags[0]}
                            </span>
                          )}
                          {tags[1] && (
                            <span className="rounded-[6px] bg-[#edf5f3] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#1b564a]">
                              {tags[1]}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Title */}
                      <h3 className="mt-3 font-heading font-bold text-[17.5px] sm:text-[18.5px] text-[#1e1915] group-hover:text-[#1b564a] leading-[1.32] line-clamp-2 transition-colors">
                        {post.title}
                      </h3>

                      {/* Brief Summary */}
                      {summary && (
                        <p className="mt-2.5 text-[13px] sm:text-[13.5px] leading-[1.65] text-[#4a423a] line-clamp-3">
                          {summary}
                        </p>
                      )}

                      {/* Author Avatar + Updated Date Footer */}
                      <div className="mt-auto pt-5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            aria-hidden="true"
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#d4943a] text-white font-heading font-bold text-[11px]"
                          >
                            {getInitials(post.authorName)}
                          </span>
                          <div className="min-w-0">
                            <p className="text-[12.5px] font-semibold text-[#1e1915] truncate leading-tight">
                              {post.authorName || "Mundum Field Team"}
                            </p>
                            {dateLabel && (
                              <p className="mt-0.5 text-[11px] text-[#6b6258] truncate leading-tight">
                                Updated on {dateLabel}
                              </p>
                            )}
                          </div>
                        </div>

                        <ArrowUpRight className="h-4 w-4 shrink-0 text-[#d4943a] opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                      </div>
                    </div>
                  </Link>
                </div>
              );
            })}
          </ScrollReveal>
        )}

        {/* Centered All Articles CTA */}
        <div className="mt-10 sm:mt-12 text-center">
          <Link
            href="/journal"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1b564a] hover:bg-[#134037] px-6 py-3 text-[13.5px] font-semibold text-white shadow-sm transition-colors"
          >
            <span>View All Articles</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
