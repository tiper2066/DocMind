"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deleteSchedule, toggleSchedule } from "@/demo/actions";

export function ScheduleActions({
  scheduleId,
  enabled,
}: {
  scheduleId: string;
  enabled: boolean;
}) {
  return (
    <div className="flex gap-2">
      <Button
        size="sm"
        variant="outline"
        onClick={() => {
          toggleSchedule(scheduleId, !enabled);
          toast.success(enabled ? "비활성화됨" : "활성화됨");
        }}
      >
        {enabled ? "비활성화" : "활성화"}
      </Button>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => {
          deleteSchedule(scheduleId);
          toast.success("삭제됨");
        }}
      >
        삭제
      </Button>
    </div>
  );
}
