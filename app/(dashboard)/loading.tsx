<<<<<<< HEAD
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
=======
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-10 w-40" />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {[...Array(3)].map((_, index) => (
          <Skeleton key={index} className="h-28 rounded-xl shadow-sm" />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Skeleton className="h-64 rounded-xl shadow-sm" />
          <Skeleton className="h-[400px] rounded-xl shadow-sm" />
        </div>
        <div className="space-y-6">
          <Skeleton className="h-[350px] rounded-xl shadow-sm" />
          <Skeleton className="h-[300px] rounded-xl shadow-sm" />
        </div>
>>>>>>> b2992dd8b315afbbd4b2dbb0fe3fdca50da8586b
      </div>
    </div>
  );
}
