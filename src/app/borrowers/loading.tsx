import { CardSkeleton, TableRowSkeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-48 bg-gray-200 rounded-lg animate-pulse" />
      <div className="glass-card p-3 animate-pulse">
        <div className="h-12 bg-gray-100 rounded-xl" />
      </div>
      <div className="hidden lg:block glass-card overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {[1,2,3,4,5].map(i => (
                <th key={i} className="px-6 py-5">
                  <div className="h-3 bg-gray-200 rounded w-20" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[1,2,3,4,5].map(i => <TableRowSkeleton key={i} cols={5} />)}
          </tbody>
        </table>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:hidden">
        {[1,2,3].map(i => <CardSkeleton key={i} />)}
      </div>
    </div>
  );
}
