"use client";

import { Info, RotateCcw } from "lucide-react";
import { toast } from "sonner";

import { resetDemoState } from "@/demo/store";

// 데모 안내 배너(상시). 데이터는 예시이며 이 브라우저 탭에만 임시 저장된다.
export function DemoBanner() {
  const reset = () => {
    resetDemoState();
    toast.success("데모 데이터를 처음 상태로 되돌렸습니다.");
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-amber-100 px-4 py-2 text-center text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">
      <span className="inline-flex items-center gap-2">
        <Info className="size-4 shrink-0" aria-hidden />
        [안내] UI 데모 버전입니다. 모든 데이터는 예시이며 이 탭에만 임시 저장됩니다. (AI·외부
        서비스 미연결)
      </span>
      <button
        type="button"
        onClick={reset}
        className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-medium underline-offset-2 hover:underline"
      >
        <RotateCcw className="size-3.5" aria-hidden />
        데모 초기화
      </button>
    </div>
  );
}
