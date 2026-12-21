"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { Pencil, RefreshCw, Trash2 } from "lucide-react";

import { deleteSource, redetectSource, replaceFileSource } from "@/demo/actions";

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

export function SourceActions({
  sourceId,
  title,
  kind,
}: {
  sourceId: string;
  title: string;
  kind: string;
}) {
  const [open, setOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const remove = () => {
    deleteSource(sourceId);
    toast.success("소스를 삭제했습니다.");
    setOpen(false);
  };

  return (
    <div className="flex items-center gap-1">
      {kind === "file" ? (
        <>
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.docx,.xlsx,.pptx"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) replaceFileSource(sourceId, f.name);
              e.target.value = "";
            }}
          />
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="자료 교체 (수정)"
            className="bg-canvas text-stone hover:bg-brand/10 hover:text-brand"
            onClick={() => fileRef.current?.click()}
          >
            <Pencil />
          </Button>
        </>
      ) : (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="변경 재감지 (수정)"
          className="bg-canvas text-stone hover:bg-brand/10 hover:text-brand"
          onClick={() => redetectSource(sourceId)}
        >
          <RefreshCw />
        </Button>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="소스 삭제"
              className="bg-canvas text-stone hover:bg-error/10 hover:text-error"
            />
          }
        >
          <Trash2 />
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>소스를 삭제할까요?</DialogTitle>
            <DialogDescription>
              “{title}” 과(와) 학습된 청크가 삭제됩니다. (데모: ‘데모 초기화’로 되돌릴 수 있습니다)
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
    </div>
  );
}
