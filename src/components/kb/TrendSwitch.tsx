"use client";

import { cn } from "@/lib/utils";
import { setTrendEnabled } from "@/demo/actions";

export function TrendSwitch({ enabled }: { enabled: boolean }) {
  return (
    <div className="flex min-w-0 flex-col items-end gap-1.5">
      {/* 모바일: 스위치 위·문구 아래 세로 스택(타이틀 줄바꿈 방지), sm 이상: 한 줄. */}
      <div className="flex shrink-0 flex-col items-end gap-1.5 sm:flex-row sm:items-center sm:gap-3">
      <span className="order-2 whitespace-nowrap text-sm font-medium text-ink sm:order-1">
        최신 지식 및 동향 검색
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label="최신 지식 및 동향 검색"
        onClick={() => setTrendEnabled(!enabled)}
        className={cn(
          "relative order-1 inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors disabled:opacity-60 sm:order-2",
          enabled
            ? "border-transparent bg-primary"
            : "border-hairline-strong bg-canvas",
        )}
      >
        <span
          className={cn(
            "inline-block size-4 rounded-full transition-transform",
            enabled ? "translate-x-6 bg-on-primary" : "translate-x-1 bg-steel",
          )}
        />
        </button>
      </div>
      <p className="max-w-55 text-right text-xs leading-snug break-keep text-destructive sm:max-w-none">
        최신 동향을 반영하지만, 일부 부정확한 정보가 포함될 수 있습니다.
      </p>
    </div>
  );
}
