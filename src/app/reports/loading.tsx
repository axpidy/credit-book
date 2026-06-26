export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-3">
          <div className="h-8 w-48 bg-gray-200 rounded-lg animate-pulse" />
          <div className="h-4 w-64 bg-gray-100 rounded-lg animate-pulse hidden md:block" />
        </div>
        <div className="flex gap-2">
          <div className="h-12 w-28 bg-gray-200 rounded-xl animate-pulse" />
          <div className="h-12 w-32 bg-gray-200 rounded-xl animate-pulse" />
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6">
        {[1,2,3].map(i => (
          <div key={i} className="glass-card p-4 md:p-6 animate-pulse space-y-4">
            <div className="w-12 h-12 rounded-xl bg-gray-200" />
            <div className="space-y-2">
              <div className="h-3 w-24 bg-gray-100 rounded" />
              <div className="h-6 w-36 bg-gray-200 rounded" />
              <div className="h-3 w-16 bg-gray-100 rounded" />
            </div>
          </div>
        ))}
      </div>
      <div className="glass-card p-4 animate-pulse">
        <div className="flex gap-3">
          <div className="flex-1 space-y-2">
            <div className="h-3 w-16 bg-gray-200 rounded" />
            <div className="h-10 bg-gray-100 rounded-xl" />
          </div>
          <div className="flex-1 space-y-2">
            <div className="h-3 w-20 bg-gray-200 rounded" />
            <div className="h-10 bg-gray-100 rounded-xl" />
          </div>
        </div>
      </div>
      <div className="glass-card overflow-hidden animate-pulse">
        <div className="px-5 py-4 border-b border-gray-100">
          <div className="h-5 w-36 bg-gray-200 rounded" />
        </div>
        <div className="hidden md:block">
          <div className="bg-gray-50 border-b border-gray-100 px-5 py-3.5 flex gap-8">
            {[1,2,3,4,5].map(i => (
              <div key={i} className="h-4 flex-1 bg-gray-200 rounded" />
            ))}
          </div>
          {[1,2,3,4].map(i => (
            <div key={i} className="flex gap-8 px-5 py-4 border-b border-gray-50">
              <div className="h-4 flex-[1.2] bg-gray-100 rounded" />
              <div className="h-4 flex-[2] bg-gray-100 rounded" />
              <div className="h-4 flex-[1.5] bg-gray-100 rounded" />
              <div className="h-4 flex-[1] bg-gray-100 rounded" />
              <div className="h-4 flex-[1] bg-gray-100 rounded" />
            </div>
          ))}
        </div>
        <div className="md:hidden divide-y divide-gray-100">
          {[1,2,3].map(i => (
            <div key={i} className="px-4 py-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-2xl bg-gray-200 shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-40 bg-gray-200 rounded" />
                <div className="h-3 w-24 bg-gray-100 rounded" />
              </div>
              <div className="h-8 w-24 bg-gray-100 rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
