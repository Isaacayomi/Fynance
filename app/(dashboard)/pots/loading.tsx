import { Skeleton } from "@/components/ui/skeleton";

export default function PotsLoading() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-24 md:pb-6">
      <div className="mb-8 flex items-center justify-between">
        <Skeleton className="h-10 w-24" />
        <Skeleton className="h-12 w-40 rounded-xl" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {[...Array(4)].map((_, index) => (
          <Skeleton key={index} className="h-72 rounded-[20px]" />
        ))}
      </div>
    </div>
  );
}
