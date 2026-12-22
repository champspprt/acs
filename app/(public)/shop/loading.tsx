export default function ShopLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 w-full space-y-8">
      {/* Title skeleton */}
      <div className="flex items-center justify-between border-b border-border/25 pb-6">
        <div className="space-y-2.5">
          <div className="h-9 w-40 rounded-lg shimmer-bg" />
          <div className="h-3 w-28 rounded shimmer-bg" />
        </div>
        <div className="h-9 w-32 rounded-lg shimmer-bg" />
      </div>

      {/* Content layout */}
      <div className="flex flex-col md:flex-row gap-8">
        <div className="hidden md:block w-64 space-y-6 shrink-0">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="h-3 w-20 rounded shimmer-bg" />
              <div className="space-y-2">
                {Array.from({ length: 3 }).map((_, j) => (
                  <div key={j} className="h-3.5 w-full rounded shimmer-bg" />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Product grid skeleton */}
        <div className="flex-grow grid grid-cols-2 lg:grid-cols-3 gap-x-3 sm:gap-x-6 gap-y-8 sm:gap-y-10">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="aspect-[4/4.85] w-full rounded-xl shimmer-bg" />
              <div className="h-3.5 w-3/4 rounded shimmer-bg" />
              <div className="h-3 w-1/2 rounded shimmer-bg" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
