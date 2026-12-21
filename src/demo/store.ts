import { useSyncExternalStore } from "react";

import { buildSeed, STATE_VERSION } from "./seed";
import { settleTransient } from "./transforms";
import type { DemoState } from "./types";

// 브라우저 탭 단위 데모 저장소. DB 대신 sessionStorage 에 상태를 보관해 탭을 닫거나
// "데모 초기화" 를 누르면 시드 데이터로 돌아간다. 서버 렌더에서는 null 을 돌려주므로
// 데이터 화면은 하이드레이션 후에만 그려진다(시각·저장값 불일치 방지).

const STORAGE_KEY = "mind5-demo-state";

let state: DemoState | null = null;
const listeners = new Set<() => void>();

function load(): DemoState {
  const now = Date.now();
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState;
      if (parsed?.v === STATE_VERSION) return settleTransient(parsed, now);
    }
  } catch {
    /* 손상·접근 불가 시 시드로 */
  }
  return buildSeed(now);
}

function persist() {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* 저장 실패는 무시(메모리 상태는 유지) */
  }
}

function emit() {
  for (const l of listeners) l();
}

export function getDemoState(): DemoState {
  if (!state) state = load();
  return state;
}

export function setDemoState(update: (s: DemoState) => DemoState): void {
  state = update(getDemoState());
  persist();
  emit();
}

export function resetDemoState(): void {
  state = buildSeed(Date.now());
  persist();
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useDemoState(): DemoState | null {
  return useSyncExternalStore(subscribe, getDemoState, () => null);
}
