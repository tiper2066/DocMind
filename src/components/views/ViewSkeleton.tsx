// 데모 저장소가 브라우저에서 준비되기 전(서버 렌더·하이드레이션) 자리표시자.
export function ViewSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <main className="mx-auto max-w-6xl px-6 py-8" aria-busy>
      <div className="mb-8 h-9 w-48 animate-pulse rounded-md bg-muted" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: rows * 3 }, (_, i) => (
          <div key={i} className="h-36 animate-pulse rounded-xl bg-muted/70" />
        ))}
      </div>
    </main>
  );
}

export function NotFoundNotice({ message }: { message: string }) {
  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <p className="rounded-lg border border-dashed p-12 text-center text-sm text-muted-foreground">
        {message}
      </p>
    </main>
  );
}
