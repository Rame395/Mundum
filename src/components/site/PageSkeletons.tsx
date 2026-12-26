import React from "react";

export function DestinationListingSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading destinations catalog"
      className="min-h-screen bg-white text-[#1e1915]"
    >
      <span className="sr-only">Loading Himalayan destinations...</span>

      {/* Dark Forest Hero Banner Placeholder */}
      <div className="bg-[#0B3D20] pt-28 pb-14 text-white">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 space-y-5">
          {/* Breadcrumb & Eyebrow */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="mt-skeleton-dark h-3.5 w-36 rounded-full" />
            <div className="mt-skeleton-dark h-6 w-44 rounded-full" />
          </div>

          {/* Title & Subtitle */}
          <div className="space-y-3 max-w-2xl">
            <div className="mt-skeleton-dark h-10 sm:h-12 w-4/5 rounded-xl" />
            <div className="mt-skeleton-dark h-4 w-full rounded-full" />
            <div className="mt-skeleton-dark h-4 w-2/3 rounded-full" />
          </div>

          {/* 3 Stat Pills */}
          <div className="flex flex-wrap gap-3 pt-2">
            <div className="mt-skeleton-dark h-10 w-36 rounded-xl" />
            <div className="mt-skeleton-dark h-10 w-40 rounded-xl" />
            <div className="mt-skeleton-dark h-10 w-32 rounded-xl" />
          </div>
        </div>
      </div>

      {/* Filter Strip Placeholder */}
      <div className="border-b border-[#DCE9E1] bg-[#F8FBF9]">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="mt-skeleton h-9 w-24 rounded-full" />
            <div className="mt-skeleton h-9 w-28 rounded-full" />
            <div className="mt-skeleton h-9 w-32 rounded-full" />
            <div className="mt-skeleton h-9 w-24 rounded-full" />
          </div>
          <div className="mt-skeleton h-9 w-44 rounded-full" />
        </div>
      </div>

      {/* 6 Trip Cards Grid */}
      <div className="mx-auto max-w-6xl px-5 sm:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-[18px] border border-[#DCE9E1] bg-white overflow-hidden flex flex-col"
            >
              <div className="mt-skeleton aspect-[16/10] w-full" />
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="mt-skeleton h-3 w-28 rounded-full" />
                  <div className="mt-skeleton h-5 w-11/12 rounded-lg" />
                  <div className="mt-skeleton h-5 w-3/4 rounded-lg" />
                  <div className="mt-skeleton h-3.5 w-full rounded-full mt-2" />
                  <div className="mt-skeleton h-3.5 w-4/5 rounded-full" />
                </div>
                <div className="pt-3 border-t border-[#EAF1EC] flex items-center justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="mt-skeleton h-2.5 w-10 rounded-full" />
                    <div className="mt-skeleton h-6 w-20 rounded-lg" />
                  </div>
                  <div className="mt-skeleton h-9 w-28 rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TripDetailSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading expedition details"
      className="min-h-screen bg-white text-[#1e1915]"
    >
      <span className="sr-only">Loading Himalayan expedition dossier...</span>

      {/* Dark Hero & Photo Mosaic Header */}
      <div className="bg-[#0B3D20] pt-28 pb-10 text-white">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="mt-skeleton-dark h-3.5 w-52 rounded-full" />
            <div className="mt-skeleton-dark h-7 w-32 rounded-full" />
          </div>

          <div className="space-y-3 max-w-3xl">
            <div className="mt-skeleton-dark h-10 sm:h-12 w-3/4 rounded-xl" />
            <div className="mt-skeleton-dark h-4 w-full rounded-full" />
          </div>

          {/* Mosaic Frame */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-8">
              <div className="mt-skeleton-dark h-64 sm:h-80 w-full rounded-[16px]" />
            </div>
            <div className="hidden lg:grid lg:col-span-4 grid-rows-2 gap-3">
              <div className="mt-skeleton-dark h-full w-full rounded-[16px]" />
              <div className="mt-skeleton-dark h-full w-full rounded-[16px]" />
            </div>
          </div>
        </div>
      </div>

      {/* Section Tabs Bar */}
      <div className="border-b border-[#DCE9E1] bg-white">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-3.5 flex items-center gap-4 overflow-hidden">
          <div className="mt-skeleton h-8 w-24 rounded-full shrink-0" />
          <div className="mt-skeleton h-8 w-28 rounded-full shrink-0" />
          <div className="mt-skeleton h-8 w-24 rounded-full shrink-0" />
          <div className="mt-skeleton h-8 w-32 rounded-full shrink-0" />
          <div className="mt-skeleton h-8 w-20 rounded-full shrink-0 hidden sm:block" />
        </div>
      </div>

      {/* 12-Column Content + Sticky Booking Sidebar */}
      <div className="mx-auto max-w-6xl px-5 sm:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 8 Columns */}
          <div className="lg:col-span-8 space-y-8">
            {/* Quick Facts 4-Tile Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-[14px] border border-[#DCE9E1] bg-[#F8FBF9] p-4 space-y-2"
                >
                  <div className="mt-skeleton h-3 w-16 rounded-full" />
                  <div className="mt-skeleton h-5 w-24 rounded-lg" />
                </div>
              ))}
            </div>

            {/* Overview Paragraphs */}
            <div className="space-y-3">
              <div className="mt-skeleton h-6 w-48 rounded-lg" />
              <div className="mt-skeleton h-4 w-full rounded-full" />
              <div className="mt-skeleton h-4 w-11/12 rounded-full" />
              <div className="mt-skeleton h-4 w-4/5 rounded-full" />
            </div>

            {/* Itinerary Accordion Rows */}
            <div className="space-y-3">
              <div className="mt-skeleton h-6 w-56 rounded-lg" />
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-[14px] border border-[#DCE9E1] bg-white px-4 py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="mt-skeleton h-7 w-16 rounded-full shrink-0" />
                    <div className="mt-skeleton h-4 w-2/3 rounded-full" />
                  </div>
                  <div className="mt-skeleton h-4 w-14 rounded-full shrink-0" />
                </div>
              ))}
            </div>
          </div>

          {/* Right 4 Columns Sticky Booking Card Skeleton */}
          <div className="lg:col-span-4">
            <div className="rounded-[20px] border border-[#DCE9E1] bg-white p-6 space-y-5 shadow-sm">
              <div className="flex items-end justify-between border-b border-[#EAF1EC] pb-4">
                <div className="space-y-2">
                  <div className="mt-skeleton h-3 w-20 rounded-full" />
                  <div className="mt-skeleton h-8 w-28 rounded-lg" />
                </div>
                <div className="mt-skeleton h-6 w-20 rounded-full" />
              </div>

              <div className="space-y-3">
                <div className="mt-skeleton h-3 w-28 rounded-full" />
                <div className="mt-skeleton h-11 w-full rounded-xl" />
              </div>

              <div className="space-y-3">
                <div className="mt-skeleton h-3 w-24 rounded-full" />
                <div className="mt-skeleton h-11 w-full rounded-xl" />
              </div>

              <div className="h-12 w-full rounded-full bg-[#F47716]/25 animate-pulse" />
              <div className="mt-skeleton h-11 w-full rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function EditorialArticleSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading article"
      className="min-h-screen bg-white text-[#1e1915] pt-28 pb-16"
    >
      <span className="sr-only">Loading Himalayan article...</span>

      <div className="mx-auto max-w-5xl px-5 sm:px-8 space-y-8">
        {/* Breadcrumb, Category Chip, Title & Author Row */}
        <div className="space-y-4">
          <div className="mt-skeleton h-3.5 w-44 rounded-full" />
          <div className="mt-skeleton h-6 w-28 rounded-full" />
          <div className="space-y-2.5 max-w-3xl">
            <div className="mt-skeleton h-9 sm:h-11 w-11/12 rounded-xl" />
            <div className="mt-skeleton h-9 sm:h-11 w-2/3 rounded-xl" />
          </div>
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <div className="mt-skeleton h-9 w-9 rounded-full" />
            <div className="mt-skeleton h-4 w-32 rounded-full" />
            <div className="mt-skeleton h-4 w-24 rounded-full" />
          </div>
        </div>

        {/* 16:9 Cover Photo Placeholder */}
        <div className="mt-skeleton aspect-[16/9] w-full rounded-[20px]" />

        {/* 12-Column Article Body + TOC Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-2">
          <div className="lg:col-span-8 space-y-4">
            <div className="mt-skeleton h-4 w-full rounded-full" />
            <div className="mt-skeleton h-4 w-11/12 rounded-full" />
            <div className="mt-skeleton h-4 w-5/6 rounded-full" />
            <div className="mt-skeleton h-6 w-56 rounded-lg mt-6" />
            <div className="mt-skeleton h-4 w-full rounded-full" />
            <div className="mt-skeleton h-4 w-10/12 rounded-full" />
            <div className="mt-skeleton h-4 w-full rounded-full" />
            <div className="mt-skeleton h-4 w-3/4 rounded-full" />
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-[16px] border border-[#DCE9E1] bg-[#F8FBF9] p-5 space-y-3">
              <div className="mt-skeleton h-5 w-32 rounded-lg" />
              <div className="mt-skeleton h-3.5 w-full rounded-full" />
              <div className="mt-skeleton h-3.5 w-4/5 rounded-full" />
              <div className="mt-skeleton h-3.5 w-5/6 rounded-full" />
              <div className="mt-skeleton h-3.5 w-2/3 rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DirectoryGridSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading directory"
      className="min-h-screen bg-white text-[#1e1915]"
    >
      <span className="sr-only">Loading directory items...</span>

      {/* Soft Brand Header Band */}
      <div className="bg-[#F8FBF9] border-b border-[#DCE9E1] pt-28 pb-12">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="mt-skeleton h-3.5 w-32 rounded-full" />
            <div className="mt-skeleton h-6 w-44 rounded-full" />
            <div className="mt-skeleton h-10 sm:h-12 w-4/5 rounded-xl" />
            <div className="mt-skeleton h-4 w-full max-w-xl rounded-full" />
            <div className="mt-skeleton h-4 w-2/3 max-w-lg rounded-full" />
          </div>
          <div className="lg:col-span-5">
            <div className="mt-skeleton aspect-[16/10] w-full rounded-[18px]" />
          </div>
        </div>
      </div>

      {/* Search / Filter Bar + 6 Clean White Cards */}
      <div className="mx-auto max-w-6xl px-5 sm:px-8 py-10 sm:py-14 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="mt-skeleton h-11 w-full sm:w-80 rounded-full" />
          <div className="flex items-center gap-2">
            <div className="mt-skeleton h-9 w-24 rounded-full" />
            <div className="mt-skeleton h-9 w-24 rounded-full" />
            <div className="mt-skeleton h-9 w-28 rounded-full" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-[18px] border border-[#DCE9E1] bg-white overflow-hidden flex flex-col"
            >
              <div className="mt-skeleton aspect-[16/10] w-full" />
              <div className="p-5 space-y-3">
                <div className="mt-skeleton h-3 w-24 rounded-full" />
                <div className="mt-skeleton h-5 w-11/12 rounded-lg" />
                <div className="mt-skeleton h-3.5 w-full rounded-full" />
                <div className="mt-skeleton h-3.5 w-4/5 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
