import { Skeleton } from "@/components/ui/skeleton";

export default function RecurringBillsLoading() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-20 md:pb-6">
      <Skeleton className="mb-8 h-10 w-64" />

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="w-full space-y-6 lg:w-1/3">
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-48 rounded-xl" />
        </div>

        <div className="w-full lg:w-2/3">
          <Skeleton className="h-[600px] rounded-xl" />
        </div>
      </div>
    </div>
  );
}
