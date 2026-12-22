export default function ProductLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 w-full space-y-10">
      <div className="h-4 w-32 rounded shimmer-bg" />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
        <div className="md:col-span-7 space-y-4">
          <div className="aspect-[4/5] w-full rounded-2xl shimmer-bg" />
          <div className="grid grid-cols-5 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-[3/4] rounded-lg shimmer-bg" />
            ))}
          </div>
        </div>

        <div className="md:col-span-5 space-y-7">
          <div className="space-y-3 border-b border-border/20 pb-6">
            <div className="h-3 w-20 rounded shimmer-bg" />
            <div className="h-9 w-4/5 rounded-lg shimmer-bg" />
            <div className="h-6 w-28 rounded shimmer-bg" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="h-3 w-12 rounded shimmer-bg" />
                <div className="h-4 w-20 rounded shimmer-bg" />
              </div>
            ))}
          </div>
          <div className="h-12 w-full rounded-xl shimmer-bg" />
        </div>
      </div>
    </div>
  )
}
