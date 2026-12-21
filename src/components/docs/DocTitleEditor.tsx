"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, Pencil, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { renameDocument } from "@/demo/actions";

export function DocTitleEditor({
  docId,
  title,
}: {
  docId: string;
  title: string;
}) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(title);

  const cancel = () => {
    setValue(title);
    setEditing(false);
  };

  const save = () => {
    const next = value.trim();
    if (next.length === 0 || next === title) {
      cancel();
      return;
    }
    renameDocument(docId, next.slice(0, 200));
    toast.success("제목을 변경했습니다.");
    setEditing(false);
  };

  if (!editing) {
    return (
      <div className="group flex items-center gap-2">
        <h1 className="font-heading text-heading-3 text-ink">{title}</h1>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="제목 편집"
          className="text-stone opacity-0 transition-opacity group-hover:opacity-100"
          onClick={() => setEditing(true)}
        >
          <Pencil />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Input
        autoFocus
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing) {
            e.preventDefault();
            save();
          } else if (e.key === "Escape") {
            cancel();
          }
        }}
        className="font-heading text-heading-3 text-ink h-auto py-1"
        maxLength={200}
      />
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="저장"
        onClick={save}
      >
        <Check />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="취소"
        onClick={cancel}
      >
        <X />
      </Button>
    </div>
  );
}
