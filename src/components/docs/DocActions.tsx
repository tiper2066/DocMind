"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";

import { deleteDocument } from "@/demo/actions";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function DocActions({
  docId,
  title,
  redirectTo,
}: {
  docId: string;
  title: string;
  redirectTo?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const remove = () => {
    const res = deleteDocument(docId);
    if (!res.ok) {
      toast.error(`삭제 실패: ${res.error}`);
      return;
    }
    toast.success("문서를 삭제했습니다.");
    setOpen(false);
    if (redirectTo) router.push(redirectTo);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="문서 삭제"
            className="text-stone hover:bg-error/10 hover:text-error"
          />
        }
      >
        <Trash2 />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>문서를 삭제할까요?</DialogTitle>
          <DialogDescription>
            “{title}” 과(와) 모든 버전·인터뷰 기록이 영구 삭제됩니다. 되돌릴 수
            없습니다.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline">취소</Button>} />
          <Button variant="destructive" onClick={remove}>
            삭제
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
