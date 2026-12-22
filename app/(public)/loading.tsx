export default function PublicLoading() {
  return (
    <div className="w-full space-y-8 pb-16">
      {/* Hero Skeleton */}
      <div className="w-full min-h-[clamp(430px,38vw,620px)] shimmer-bg relative flex items-center">
        <div className="store-width space-y-5 py-12">
          <div className="h-3.5 w-32 rounded-full bg-foreground/10" />
          <div className="h-14 sm:h-20 w-72 sm:w-96 rounded-xl bg-foreground/10" />
          <div className="h-5 w-48 rounded-lg bg-foreground/10" />
          <div className="h-12 w-36 rounded-lg bg-[#cdf950]/30" />
        </div>
      </div>

      {/* Benefits Strip Skeleton */}
      <div className="h-11 w-full bg-secondary/70 shimmer-bg" />

      {/* Collections Skeleton */}
      <div className="store-width space-y-5 pt-4">
        <div className="flex items-center justify-between">
          <div className="h-8 w-44 rounded-lg shimmer-bg" />
          <div className="h-5 w-20 rounded-md shimmer-bg" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-[120px] sm:h-[145px] rounded-xl shimmer-bg" />
          ))}
        </div>
      </div>

      {/* Arrivals Grid Skeleton */}
      <div className="store-width space-y-5 pt-4">
        <div className="h-8 w-48 rounded-lg shimmer-bg" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 md:gap-x-5 gap-y-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="aspect-[4/4.85] rounded-xl shimmer-bg" />
              <div className="h-3.5 w-3/4 rounded shimmer-bg" />
              <div className="h-3 w-1/2 rounded shimmer-bg" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
