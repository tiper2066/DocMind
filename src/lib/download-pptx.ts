import { getDemoState } from "@/demo/store";

// 데모 저장소의 덱으로 브라우저에서 .pptx 를 만들어 저장한다(서버·Storage 미사용).
// 파일명: "<문서 제목> v<버전>.pptx"
export async function triggerPptxDownload(versionId: string): Promise<void> {
  const state = getDemoState();
  const version = state.versions.find((v) => v.id === versionId);
  if (!version) throw new Error("버전을 찾을 수 없습니다.");
  const doc = state.documents.find((d) => d.id === version.documentId);

  const { renderPptx } = await import("@/lib/ppt/pptx");
  const blob = await renderPptx(version.deck);

  const safeTitle = (doc?.title || version.deck.meta.title || "document")
    .replace(/[\\/:*?"<>|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${safeTitle} v${version.version}.pptx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
