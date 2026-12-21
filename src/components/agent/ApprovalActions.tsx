"use client";

import { Button } from "@/components/ui/button";
import { decideApproval } from "@/demo/actions";

export function ApprovalActions({ approvalId }: { approvalId: string }) {
  return (
    <div className="flex gap-2">
      <Button size="sm" onClick={() => decideApproval(approvalId, "approve")}>
        발행 승인
      </Button>
      <Button
        size="sm"
        variant="outline"
        className="text-destructive hover:text-destructive"
        onClick={() => decideApproval(approvalId, "reject")}
      >
        승인 거부
      </Button>
    </div>
  );
}
