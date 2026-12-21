"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { runDetection } from "@/demo/actions";

export function DetectButton() {
  const [pending, setPending] = useState(false);

  const trigger = () => {
    setPending(true);
    toast.info("지식 베이스 소스 변경을 확인하는 중…");
    window.setTimeout(() => {
      runDetection();
      setPending(false);
    }, 1500);
  };

  return (
    <Button onClick={trigger} disabled={pending}>
      {pending ? "감지 중..." : "지금 감지"}
    </Button>
  );
}
