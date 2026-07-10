import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-10 w-40" delay={0} />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {[...Array(3)].map((_, index) => (
          <Skeleton key={index} className="h-28 rounded-xl shadow-sm" delay={index * 0.15} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Skeleton className="h-64 rounded-xl shadow-sm" delay={0.2} />
          <Skeleton className="h-[400px] rounded-xl shadow-sm" delay={0.35} />
        </div>
        <div className="space-y-6">
          <Skeleton className="h-[350px] rounded-xl shadow-sm" delay={0.3} />
          <Skeleton className="h-[300px] rounded-xl shadow-sm" delay={0.45} />
        </div>
      </div>
    </div>
  );
}
