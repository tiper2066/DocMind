import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-surface px-6">
      <div className="flex w-full max-w-sm flex-col items-center gap-8 rounded-xl bg-canvas p-8 shadow-elevation-2 ring-1 ring-hairline">
        <div className="flex flex-col items-center gap-3 text-center">
          <h1 className="font-heading text-heading-2 text-ink">Mind5</h1>
          <p className="text-body-sm leading-relaxed text-steel">
            안녕하세요. 문서 작성, 이제 Mind5 에 맡겨보세요.
            <br />
            <span className="text-stone">
              UI 데모 버전 — 로그인 없이 예시 데이터로 둘러볼 수 있습니다.
            </span>
          </p>
        </div>
        <Button render={<Link href="/" />} className="h-11 w-full" size="lg">
          데모 둘러보기
        </Button>
      </div>
    </main>
  );
}
