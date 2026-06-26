export default function Loading() {
  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="space-y-3">
          <div className="h-8 w-48 bg-gray-200 rounded-lg animate-pulse" />
          <div className="h-4 w-72 bg-gray-100 rounded-lg animate-pulse hidden md:block" />
        </div>
        <div className="h-12 w-52 bg-gray-200 rounded-xl animate-pulse" />
      </div>
      <div className="glass-card p-4 md:p-6 animate-pulse">
        <div className="grid grid-cols-2 md:flex gap-3 md:gap-4">
          <div className="flex-1 space-y-2">
            <div className="h-3 w-24 bg-gray-200 rounded" />
            <div className="h-12 bg-gray-100 rounded-xl" />
          </div>
          <div className="flex-1 space-y-2">
            <div className="h-3 w-16 bg-gray-200 rounded" />
            <div className="h-12 bg-gray-100 rounded-xl" />
          </div>
          <div className="col-span-2 md:flex-none">
            <div className="h-12 w-28 bg-gray-200 rounded-xl mt-5" />
          </div>
        </div>
      </div>
      <div className="glass-card p-6 md:p-10">
        <div className="space-y-12">
          {[1,2,3,4].map(i => (
            <div key={i} className="relative flex gap-4 md:gap-8 animate-pulse">
              {i < 4 && (
                <div className="absolute left-6 md:left-7 top-14 bottom-[-3rem] w-px bg-gray-100" />
              )}
              <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-gray-200 shrink-0" />
              <div className="flex-1 glass-card p-5 md:p-6 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <div className="h-5 w-48 bg-gray-200 rounded" />
                    <div className="h-3 w-64 bg-gray-100 rounded" />
                  </div>
                  <div className="h-6 w-16 bg-gray-100 rounded-full" />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-4 bg-gray-100 rounded" />
                    <div className="h-3 w-28 bg-gray-200 rounded" />
                  </div>
                  <div className="h-3 w-20 bg-gray-100 rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
