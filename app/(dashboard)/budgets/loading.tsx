import { Skeleton } from "@/components/ui/skeleton";

export default function BudgetsLoading() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-24 md:pb-6">
      <div className="mb-8 flex items-center justify-between">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-12 w-44 rounded-xl" />
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="w-full lg:w-[40%]">
          <Skeleton className="h-[500px] rounded-[20px]" />
        </div>

        <div className="w-full space-y-6 lg:w-[60%]">
          {[...Array(3)].map((_, index) => (
            <Skeleton key={index} className="h-64 rounded-[20px]" />
          ))}
        </div>
      </div>
    </div>
  );
}
