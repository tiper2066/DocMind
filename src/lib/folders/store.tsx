"use client";

// 문서함(폴더) 스토어 — 데모 저장소(src/demo/store) 위에 얹은 얇은 훅.
// 문서↔문서함 매핑이 없는 문서는 첫 시드 문서함(WAPPLES)에 귀속된다.

import { useCallback, useMemo } from "react";

import { getDemoState, setDemoState, useDemoState } from "@/demo/store";
import { nid } from "@/demo/transforms";
import type { Folder } from "@/demo/types";

export type { Folder };

export const SEED_FOLDERS: Folder[] = [
  { id: "seed-wapples", name: "WAPPLES 제품소개서", seeded: true },
  { id: "seed-damo", name: "D.AMO 제품소개서", seeded: true },
];

export const DEFAULT_FOLDER_ID = SEED_FOLDERS[0].id;

type FolderStore = {
  folders: Folder[];
  docFolder: Record<string, string>;
  addFolder: (name: string) => Folder;
  assignDoc: (documentId: string, folderId: string) => void;
  folderOfDoc: (documentId: string) => string;
};

const EMPTY: Record<string, string> = {};

export function useFolders(): FolderStore {
  const state = useDemoState();
  const folders = state?.folders ?? SEED_FOLDERS;
  const docFolder = state?.docFolder ?? EMPTY;

  const addFolder = useCallback((name: string): Folder => {
    const trimmed = name.trim();
    const existing = getDemoState().folders.find((f) => f.name === trimmed);
    if (existing) return existing;
    const folder: Folder = { id: nid("folder"), name: trimmed, seeded: false };
    setDemoState((s) => ({ ...s, folders: [...s.folders, folder] }));
    return folder;
  }, []);

  const assignDoc = useCallback((documentId: string, folderId: string) => {
    if (getDemoState().docFolder[documentId] === folderId) return;
    setDemoState((s) => ({ ...s, docFolder: { ...s.docFolder, [documentId]: folderId } }));
  }, []);

  const folderOfDoc = useCallback(
    (documentId: string) => docFolder[documentId] ?? DEFAULT_FOLDER_ID,
    [docFolder],
  );

  return useMemo(
    () => ({ folders, docFolder, addFolder, assignDoc, folderOfDoc }),
    [folders, docFolder, addFolder, assignDoc, folderOfDoc],
  );
}
