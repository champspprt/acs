export default function Loading() {
  return (
    <div className="store-width py-10 space-y-6">
      <div className="h-8 w-44 rounded-lg shimmer-bg" />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <div className="aspect-[4/4.85] rounded-xl shimmer-bg" />
            <div className="h-3.5 w-3/4 rounded shimmer-bg" />
            <div className="h-3 w-1/2 rounded shimmer-bg" />
          </div>
        ))}
      </div>
    </div>
  )
}
