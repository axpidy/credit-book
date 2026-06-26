import { CardSkeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div className="space-y-3">
          <div className="h-8 w-56 bg-gray-200 rounded-lg animate-pulse" />
          <div className="h-4 w-96 bg-gray-100 rounded-lg animate-pulse hidden md:block" />
        </div>
        <div className="h-12 w-36 bg-gray-200 rounded-xl animate-pulse" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
        {[1,2,3,4].map(i => <CardSkeleton key={i} />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-card p-8 animate-pulse space-y-6">
          <div className="flex justify-between items-center">
            <div className="h-6 w-40 bg-gray-200 rounded-lg" />
            <div className="h-4 w-24 bg-gray-100 rounded-lg" />
          </div>
          {[1,2,3].map(i => (
            <div key={i} className="flex items-center justify-between p-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-gray-200" />
                <div className="space-y-2">
                  <div className="h-4 w-36 bg-gray-200 rounded" />
                  <div className="h-3 w-48 bg-gray-100 rounded" />
                </div>
              </div>
              <div className="space-y-1 text-right">
                <div className="h-4 w-24 bg-gray-200 rounded" />
                <div className="h-3 w-16 bg-gray-100 rounded ml-auto" />
              </div>
            </div>
          ))}
        </div>
        <div className="glass-card p-8 animate-pulse space-y-6">
          <div className="h-6 w-40 bg-gray-200 rounded-lg" />
          <div className="h-64 bg-gray-100 rounded-xl" />
          <div className="space-y-3">
            {[1,2,3].map(i => (
              <div key={i} className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-gray-200" />
                  <div className="h-4 w-28 bg-gray-200 rounded" />
                </div>
                <div className="h-4 w-12 bg-gray-100 rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="glass-card p-8 animate-pulse space-y-6">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-gray-200" />
          <div className="h-6 w-40 bg-gray-200 rounded-lg" />
        </div>
        <div className="h-72 bg-gray-100 rounded-xl" />
      </div>
    </div>
  );
}
