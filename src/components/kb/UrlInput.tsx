"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addUrlSource } from "@/demo/actions";

export function UrlInput() {
  const [url, setUrl] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = url.trim();
    if (trimmed.length === 0) return;
    if (addUrlSource(trimmed)) setUrl("");
  };

  return (
    <form onSubmit={submit} className="flex gap-2">
      <Input
        type="url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="URL을 등록하세요"
        autoComplete="off"
        className="bg-canvas"
      />
      <Button type="submit" disabled={url.trim().length === 0}>
        URL 등록
      </Button>
      {/* 표시 전용 — 동작 없음(데모) */}
      <Button type="button" variant="outline">
        관리
      </Button>
    </form>
  );
}
