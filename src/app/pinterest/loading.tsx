export default function Loading() {
  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="h-10 w-72 bg-gray-200 rounded animate-pulse mx-auto mb-4" />
        <div className="h-5 w-96 bg-gray-100 rounded animate-pulse mx-auto mb-10" />
        <div className="columns-2 sm:columns-3 lg:columns-4 gap-4 space-y-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="break-inside-avoid rounded-2xl bg-gray-100 animate-pulse" style={{ height: 160 + (i % 4) * 60 }} />
          ))}
        </div>
      </div>
    </div>
  );
}
