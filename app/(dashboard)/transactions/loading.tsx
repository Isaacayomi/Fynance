import { Skeleton } from "@/components/ui/skeleton";

export default function TransactionsLoading() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <Skeleton className="mb-8 h-10 w-56" />

      <div className="rounded-xl bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <Skeleton className="h-10 w-full sm:max-w-xs" />
          <div className="flex w-full gap-4 sm:w-auto">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-44" />
          </div>
        </div>

        <div className="space-y-4">
          {[...Array(10)].map((_, index) => (
            <Skeleton key={index} className="h-16 w-full rounded-lg" />
          ))}
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-(--color-border-light) pt-4">
          <Skeleton className="h-10 w-24" />
          <div className="hidden gap-2 sm:flex">
            {[...Array(4)].map((_, index) => (
              <Skeleton key={index} className="h-10 w-10" />
            ))}
          </div>
          <Skeleton className="h-10 w-24" />
        </div>
      </div>
    </div>
  );
}
