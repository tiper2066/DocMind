"use client";

import { ChatView } from "@/components/chat/ChatView";
import { questionFor } from "@/demo/actions";
import { useDemoState } from "@/demo/store";
import { isAnswerable } from "@/lib/interview/machine";
import type { InitialChatState } from "@/lib/interview/store";
import { NotFoundNotice } from "./ViewSkeleton";

export function ChatPageView({ documentId }: { documentId: string }) {
  const state = useDemoState();
  if (!state) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-16 text-center text-sm text-muted-foreground">
        인터뷰를 불러오는 중…
      </main>
    );
  }
  const doc = state.documents.find((d) => d.id === documentId);
  const session = state.interviews[documentId];
  if (!doc || !session) {
    return <NotFoundNotice message="인터뷰를 찾을 수 없습니다. 홈에서 문서 유형을 선택해 새로 시작하세요." />;
  }

  const step = session.currentStep;
  const initial: InitialChatState = {
    documentId: doc.id,
    documentType: doc.type,
    currentStep: step,
    answers: session.answers,
    initialQuestion: isAnswerable(step) ? questionFor(state, step) : null,
  };

  return <ChatView key={doc.id} initial={initial} />;
}
