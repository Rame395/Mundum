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
  const featuredCategory = featuredTags[0] || "Expedition Guide";
  const featuredReadTime =
    featuredPost.readingTimeMin > 0
      ? `${featuredPost.readingTimeMin} min read`
      : "5 min read";
  const featuredAuthor = featuredPost.authorName?.trim() || "Mundum Field Team";

  return (
    <section
      id="latest-journal"
      aria-labelledby="latest-journal-heading"
      className="relative z-30 w-full bg-[#F4F9F6] border-t border-[#DCE9E1]/80 scroll-mt-20"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-16 lg:py-20">
        {/* Centered Header */}
        <ScrollReveal direction="up" distance={18}>
          <div className="text-center max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-2 text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#138443] mb-2">
              <span className="h-[2px] w-5 rounded-full bg-[#F47716]" />
              Travel Stories &amp; Trail Guides
              <span className="h-[2px] w-5 rounded-full bg-[#F47716]" />
            </span>
            <h2
              id="latest-journal-heading"
              className="font-heading font-extrabold text-[#1e1915] text-[clamp(1.5rem,2.9vw,2.5rem)] leading-[1.15] tracking-[-0.02em]"
            >
              Latest From Our{" "}
              <span className="text-[#F47716]">Journal</span>
            </h2>
            <p className="mt-2 text-[13.5px] sm:text-[15.5px] text-[#4a423a]">
              Field notes, route conditions, and practical Himalayan trekking advice from our expedition team
            </p>
          </div>
        </ScrollReveal>

        {/* Row 1: Featured Spotlight Article */}
        <ScrollReveal direction="up" distance={20} className="mt-7 sm:mt-12">
          <Link
            href={`/journal/${featuredPost.slug}`}
            className="group grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-10 items-center overflow-hidden rounded-[18px] sm:rounded-[20px] bg-white border border-[#DCE9E1] hover:border-[#F47716] lg:p-6 shadow-[0_14px_34px_-20px_rgba(30,25,21,0.18)] hover:shadow-[0_22px_48px_-20px_rgba(20,94,53,0.2)] transition-all duration-300"
          >
            {/* Featured Photograph (edge-to-edge top on mobile, framed split on desktop) */}
            <div className="lg:col-span-6 relative aspect-[16/10] sm:aspect-[16/11] w-full overflow-hidden lg:rounded-[14px] bg-[#1e1915]">
              <SafeImage
                src={featuredPost.image}
                alt={featuredPost.title}
                fill
                sizes="(min-width: 1024px) 580px, 100vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>

            {/* Featured Copy */}
            <div className="lg:col-span-6 flex flex-col justify-center p-4 sm:p-6 lg:px-2 lg:py-1">
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[12px] sm:text-[13px] text-[#6b6258] leading-snug">
                <span className="font-semibold text-[#138443]">
                  {featuredCategory}
                </span>
                <span aria-hidden="true">·</span>
                <span>By {featuredAuthor}</span>
                {featuredDate && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{featuredDate}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>{featuredReadTime}</span>
              </div>

              <h3 className="mt-2.5 sm:mt-3.5 font-heading font-extrabold text-[19px] sm:text-[26px] lg:text-[30px] text-[#1e1915] group-hover:text-[#138443] leading-[1.24] tracking-[-0.015em] transition-colors">
                {featuredPost.title}
              </h3>

              {(featuredSummary || featuredPost.subtitle?.trim()) && (
                <p className="mt-2 sm:mt-3 text-[13.5px] sm:text-[14.5px] leading-[1.6] text-[#4a423a] line-clamp-2 sm:line-clamp-3">
                  {featuredSummary || featuredPost.subtitle}
                </p>
              )}

              <div className="mt-4 pt-3.5 border-t border-[#E6EFEA] flex items-center justify-between gap-3">
                <span className="text-[13.5px] font-semibold text-[#1e1915] group-hover:text-[#138443] transition-colors">
                  Read article
                </span>
                <ArrowRight className="h-4 w-4 text-[#4a423a] group-hover:text-[#F47716] group-hover:translate-x-1 transition-all duration-300" />
              </div>
            </div>
          </Link>
        </ScrollReveal>

        {/* Row 2 Mobile: Compact Horizontal List Cards matching compact stacked feed */}
        {gridPosts.length > 0 && (
          <div className="mt-3.5 flex flex-col gap-3 md:hidden">
            {gridPosts.map((post) => {
              const tags = getPostTags(post);
              const categoryLabel = tags[0] || "Trekking Guide";
              const dateLabel = formatShortDateUTC(
                post.publishedAt || post.updatedAt
              );
              const readTimeLabel =
                post.readingTimeMin > 0
                  ? `${post.readingTimeMin} min read`
                  : "5 min read";
              const authorLabel = post.authorName?.trim() || "Mundum Field Team";

              return (
                <Link
                  key={`mobile-${post.id}`}
                  href={`/journal/${post.slug}`}
                  className="group flex items-center gap-3.5 rounded-[16px] bg-white border border-[#DCE9E1] hover:border-[#F47716] p-3 shadow-[0_8px_22px_-16px_rgba(30,25,21,0.16)] transition-colors"
                >
                  <div className="relative h-[88px] w-[96px] shrink-0 overflow-hidden rounded-[12px] bg-[#1e1915]">
                    <SafeImage
                      src={post.image}
                      alt={post.title}
                      fill
                      sizes="110px"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-[11.5px] leading-tight truncate text-[#6b6258]">
                      <span className="font-semibold text-[#138443]">
                        {categoryLabel}
                      </span>
                      {dateLabel && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>{dateLabel}</span>
                        </>
                      )}
                    </p>

                    <h3 className="mt-1 font-heading font-bold text-[15px] leading-[1.3] text-[#1e1915] group-hover:text-[#138443] line-clamp-2 transition-colors">
                      {post.title}
                    </h3>

                    <p className="mt-1.5 text-[11.5px] text-[#6b6258] truncate">
                      By {authorLabel} · {readTimeLabel}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Row 2 Desktop: 3-Column Supporting Article Grid */}
        {gridPosts.length > 0 && (
          <ScrollReveal
            direction="up"
            distance={20}
            className="hidden md:grid md:grid-cols-3 gap-6 lg:gap-7 mt-8"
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
                <div key={post.id} className="h-full">
                  <Link
                    href={`/journal/${post.slug}`}
                    className="group h-full flex flex-col overflow-hidden rounded-[18px] bg-white border border-[#DCE9E1] hover:border-[#F47716] shadow-[0_12px_30px_-18px_rgba(30,25,21,0.16)] hover:shadow-[0_20px_40px_-18px_rgba(20,94,53,0.2)] transition-all duration-300"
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
                            <span className="rounded-[6px] bg-[#F4F9F6] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#C94E12]">
                              {tags[0]}
                            </span>
                          )}
                          {tags[1] && (
                            <span className="rounded-[6px] bg-[#F4F9F6] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#138443]">
                              {tags[1]}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Title */}
                      <h3 className="mt-3 font-heading font-bold text-[17.5px] sm:text-[18.5px] text-[#1e1915] group-hover:text-[#138443] leading-[1.32] line-clamp-2 transition-colors">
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
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F47716] text-white font-heading font-bold text-[11px]"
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

                        <ArrowUpRight className="h-4 w-4 shrink-0 text-[#F47716] opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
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
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#138443] hover:bg-[#0D5C2E] px-6 py-3 text-[13.5px] font-semibold text-white shadow-sm transition-colors"
          >
            <span>View All Articles</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
