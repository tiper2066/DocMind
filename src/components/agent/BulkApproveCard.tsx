"use client";

import { Button } from "@/components/ui/button";
import { approveAll } from "@/demo/actions";
import type { PendingItem } from "@/demo/selectors";

export type BulkPendingItem = PendingItem;

export function BulkApproveCard({ items }: { items: BulkPendingItem[] }) {
  if (items.length === 0) return null;

  const first = items[0];
  const rest = items.length - 1;
  const label = `${first.title}${first.version ? ` v${first.version}` : ""} 드래프트${
    rest > 0 ? ` 외 ${rest}건` : ""
  }`;

  return (
    <div className="rounded-xl bg-link-blue p-5 text-on-primary shadow-elevation-1">
      <p className="text-body-sm font-medium leading-relaxed">{label}</p>
      <Button
        size="sm"
        onClick={() => approveAll(items.map((it) => it.id))}
        className="mt-4 w-full bg-white text-link-blue hover:bg-white/90 disabled:opacity-70"
      >
        전체 발행 승인
      </Button>
    </div>
  );
}
