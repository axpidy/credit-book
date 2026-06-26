export function CardSkeleton() {
  return (
    <div className="glass-card p-6 animate-pulse space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-gray-200" />
        <div className="space-y-2 flex-1">
          <div className="h-4 bg-gray-200 rounded w-1/3" />
          <div className="h-3 bg-gray-100 rounded w-1/4" />
        </div>
      </div>
      <div className="space-y-3">
        <div className="h-3 bg-gray-100 rounded w-full" />
        <div className="h-3 bg-gray-100 rounded w-5/6" />
        <div className="h-3 bg-gray-100 rounded w-2/3" />
      </div>
      <div className="flex gap-2 pt-2">
        <div className="h-8 bg-gray-100 rounded-lg w-20" />
        <div className="h-8 bg-gray-100 rounded-lg w-20" />
      </div>
    </div>
  );
}

export function TableRowSkeleton({ cols = 4 }: { cols?: number }) {
  return (
    <tr className="animate-pulse border-b border-gray-100">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-6 py-6">
          <div className="flex items-center gap-3">
            {i === 0 && <div className="w-10 h-10 rounded-xl bg-gray-200 shrink-0" />}
            <div className="space-y-2 flex-1">
              <div className="h-3 bg-gray-200 rounded w-3/4" />
              {i === 0 && <div className="h-2 bg-gray-100 rounded w-1/2" />}
            </div>
          </div>
        </td>
      ))}
    </tr>
  );
}

export function DetailSkeleton() {
  return (
    <div className="max-w-6xl mx-auto space-y-8 px-4 pb-20 animate-pulse">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-gray-200" />
        <div className="space-y-2">
          <div className="h-6 bg-gray-200 rounded w-48" />
          <div className="h-3 bg-gray-100 rounded w-72" />
        </div>
      </div>

      <div className="glass-card p-6 md:p-8 space-y-6">
        <div className="flex items-center gap-4 pb-6 border-b border-gray-200">
          <div className="w-14 h-14 rounded-2xl bg-gray-200" />
          <div className="space-y-2 flex-1">
            <div className="h-5 bg-gray-200 rounded w-48" />
            <div className="flex gap-4">
              <div className="h-3 bg-gray-100 rounded w-32" />
              <div className="h-3 bg-gray-100 rounded w-40" />
            </div>
          </div>
          <div className="w-24 h-8 rounded-full bg-gray-200" />
        </div>
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <div className="h-3 bg-gray-100 rounded w-24" />
            <div className="h-4 bg-gray-200 rounded w-36" />
          </div>
          <div className="space-y-2">
            <div className="h-3 bg-gray-100 rounded w-24" />
            <div className="h-4 bg-gray-200 rounded w-28" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="glass-card p-5 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-gray-200 mx-auto" />
            <div className="h-3 bg-gray-100 rounded w-16 mx-auto" />
            <div className="h-5 bg-gray-200 rounded w-24 mx-auto" />
          </div>
        ))}
      </div>

      <div className="glass-card p-6 md:p-8 space-y-6">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-gray-200" />
          <div className="h-5 bg-gray-200 rounded w-36" />
        </div>
        <div className="grid grid-cols-1 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="glass-card p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gray-200 shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="h-4 bg-gray-200 rounded w-40" />
                <div className="h-3 bg-gray-100 rounded w-56" />
              </div>
              <div className="text-right space-y-1">
                <div className="h-4 bg-gray-200 rounded w-24" />
                <div className="h-3 bg-gray-100 rounded w-16 ml-auto" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}
