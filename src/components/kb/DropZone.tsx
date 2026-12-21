"use client";

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { UploadCloud } from "lucide-react";

import { addFileSource } from "@/demo/actions";

const ACCEPT = {
  "application/pdf": [".pdf"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
    ".docx",
  ],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
    ".xlsx",
  ],
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": [
    ".pptx",
  ],
};

const MAX_BYTES = 25 * 1024 * 1024;

// 데모: 파일은 브라우저 밖으로 전송하지 않고 이름만 소스로 등록한다.
export function DropZone() {
  const onDrop = useCallback((files: File[]) => {
    for (const file of files) {
      if (file.size > MAX_BYTES) {
        toast.error(`${file.name}: 25MB 초과`);
        continue;
      }
      addFileSource(file.name);
      toast.success(`업로드 완료: ${file.name}`);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPT,
    maxSize: MAX_BYTES,
  });

  return (
    <div
      {...getRootProps()}
      className={`flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-10 text-center transition ${
        isDragActive
          ? "border-foreground/40 bg-muted/40"
          : "border-border hover:border-foreground/30"
      } cursor-pointer`}
    >
      <input {...getInputProps()} />
      <UploadCloud className="h-6 w-6 text-muted-foreground" aria-hidden />
      <p className="text-sm">
        {isDragActive
          ? "여기에 놓으세요"
          : "PDF · DOCX · XLSX · PPTX 파일을 드롭하거나 클릭해 선택"}
      </p>
      <p className="text-xs text-muted-foreground">최대 25MB</p>
    </div>
  );
}
