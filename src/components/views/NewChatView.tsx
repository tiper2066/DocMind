"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

import { createDraftDocument } from "@/demo/actions";
import { useFolders } from "@/lib/folders/store";

// 새 인터뷰 문서를 데모 저장소에 만들고 인터뷰 화면으로 이동한다.
export function NewChatView({ type, folder }: { type?: string; folder?: string }) {
  const router = useRouter();
  const { assignDoc } = useFolders();
  const created = useRef(false);

  useEffect(() => {
    if (created.current) return;
    created.current = true;
    const id = createDraftDocument(type ?? "sales");
    if (folder) assignDoc(id, folder);
    router.replace(`/chat/${id}`);
  }, [type, folder, assignDoc, router]);

  return (
    <main className="mx-auto max-w-6xl px-6 py-16 text-center text-sm text-muted-foreground">
      인터뷰를 준비하는 중…
    </main>
  );
}
