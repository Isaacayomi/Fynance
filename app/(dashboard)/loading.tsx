export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      <div className="h-10 w-40 animate-pulse rounded-lg bg-white/70" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {[...Array(3)].map((_, index) => (
          <div
            key={index}
            className="h-32 animate-pulse rounded-2xl bg-white/80 shadow-sm"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {[...Array(2)].map((_, index) => (
          <div
            key={index}
            className="h-96 animate-pulse rounded-2xl bg-white/80 shadow-sm"
          />
        ))}
      </div>
    </div>
  );
}
