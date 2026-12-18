export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="space-y-8 pt-6">
      <div className="space-y-3">
        <div className="skeleton h-5 w-36" />
        <div className="skeleton h-12 w-72 max-w-full" />
        <div className="skeleton h-5 w-96 max-w-full" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="card space-y-4">
            <div className="flex gap-2">
              <div className="skeleton h-6 w-16 rounded-full" />
              <div className="skeleton h-6 w-20 rounded-full" />
            </div>
            <div className="skeleton h-7 w-3/4" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-2/3" />
          </div>
        ))}
      </div>
    </div>
  );
}
