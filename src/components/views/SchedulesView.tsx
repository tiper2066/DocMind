"use client";

import { DOC_TYPE_LABELS } from "@/lib/interview/machine";
import { Badge } from "@/components/ui/badge";
import { ScheduleForm } from "@/components/schedules/ScheduleForm";
import { ScheduleActions } from "@/components/schedules/ScheduleActions";
import { useDemoState } from "@/demo/store";
import { ViewSkeleton } from "./ViewSkeleton";

export function SchedulesView() {
  const state = useDemoState();
  if (!state) return <ViewSkeleton rows={1} />;
  const rows = [...state.schedules].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <h1 className="font-heading text-heading-3 text-ink">스케줄</h1>
      <p className="mt-1 mb-8 text-body-sm text-steel">
        cron 주기로 문서를 자동 생성합니다 (Mode C). 데모 버전에서는 등록·관리 화면만 동작합니다.
      </p>

      <div className="mb-8">
        <ScheduleForm />
      </div>

      <h2 className="mb-3 text-sm font-medium text-muted-foreground">
        등록된 스케줄
      </h2>
      {rows.length === 0 ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          등록된 스케줄이 없습니다.
        </p>
      ) : (
        <ul className="space-y-3">
          {rows.map((s) => {
            const t = s.template;
            return (
              <li
                key={s.id}
                className="flex items-center justify-between gap-3 rounded-lg border p-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
                      {s.cron}
                    </code>
                    <Badge variant={s.enabled ? "secondary" : "outline"}>
                      {s.enabled ? "활성" : "중지"}
                    </Badge>
                  </div>
                  <div className="mt-1 truncate text-sm font-medium">
                    {t.title ?? "(제목 없음)"}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {[
                      t.type && (DOC_TYPE_LABELS[t.type] ?? t.type),
                      t.reader && `독자: ${t.reader}`,
                      t.length,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </div>
                </div>
                <ScheduleActions scheduleId={s.id} enabled={s.enabled} />
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
