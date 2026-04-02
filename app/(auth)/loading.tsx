export default function AuthLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-white/80" />
        <div className="h-4 w-72 animate-pulse rounded-lg bg-white/60" />
      </div>

      <div className="space-y-4">
        {[...Array(3)].map((_, index) => (
          <div key={index} className="h-12 animate-pulse rounded-2xl bg-white/80" />
        ))}
      </div>

      <div className="h-11 w-full animate-pulse rounded-2xl bg-white/70" />
    </div>
  );
}
