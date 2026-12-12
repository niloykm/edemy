import React from 'react';

export default function Loading() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0D0F12] text-[#111318] dark:text-[#F4F5F7]">
      {/* Top Editorial Navigation Skeleton */}
      <div className="h-16 border-b border-[#E7E5E0] dark:border-[#242933] bg-[#FAF9F6] dark:bg-[#0D0F12] px-6 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="w-24 h-5 bg-[#E7E5E0] dark:bg-[#242933] rounded animate-pulse" />
          <div className="hidden md:flex gap-4">
            <div className="w-16 h-4 bg-[#E7E5E0] dark:bg-[#242933] rounded animate-pulse" />
            <div className="w-20 h-4 bg-[#E7E5E0] dark:bg-[#242933] rounded animate-pulse" />
            <div className="w-16 h-4 bg-[#E7E5E0] dark:bg-[#242933] rounded animate-pulse" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#E7E5E0] dark:bg-[#242933] rounded-md animate-pulse" />
          <div className="w-24 h-8 bg-[#E7E5E0] dark:bg-[#242933] rounded-md animate-pulse" />
        </div>
      </div>

      {/* Calm Editorial 3-Column Catalog Skeleton */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="space-y-3 pb-6 border-b border-[#E7E5E0] dark:border-[#242933]">
          <div className="w-36 h-3.5 bg-[#E7E5E0] dark:bg-[#242933] rounded animate-pulse" />
          <div className="w-72 h-7 bg-[#E7E5E0] dark:bg-[#242933] rounded animate-pulse" />
        </div>

        <div className="flex gap-8 items-start">
          <div className="hidden lg:block w-60 p-5 rounded-xl border border-[#E7E5E0] dark:border-[#242933] bg-white dark:bg-[#14171D] space-y-4">
            <div className="w-24 h-4 bg-[#E7E5E0] dark:bg-[#242933] rounded animate-pulse" />
            <div className="space-y-2.5">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="h-7 bg-[#F3F1EC] dark:bg-[#1D212B] rounded-md animate-pulse"
                />
              ))}
            </div>
          </div>

          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="bg-white dark:bg-[#14171D] border border-[#E7E5E0] dark:border-[#242933] rounded-xl overflow-hidden flex flex-col"
              >
                <div className="aspect-video w-full bg-[#F3F1EC] dark:bg-[#1D212B] animate-pulse" />
                <div className="p-6 space-y-3.5 flex-1">
                  <div className="w-24 h-3 bg-[#E7E5E0] dark:bg-[#242933] rounded animate-pulse" />
                  <div className="w-full h-5 bg-[#E7E5E0] dark:bg-[#242933] rounded animate-pulse" />
                  <div className="w-3/4 h-4 bg-[#F3F1EC] dark:bg-[#1D212B] rounded animate-pulse" />
                  <div className="pt-4 border-t border-[#E7E5E0] dark:border-[#242933] flex justify-between">
                    <div className="w-20 h-4 bg-[#E7E5E0] dark:bg-[#242933] rounded animate-pulse" />
                    <div className="w-20 h-4 bg-[#E7E5E0] dark:bg-[#242933] rounded animate-pulse" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
