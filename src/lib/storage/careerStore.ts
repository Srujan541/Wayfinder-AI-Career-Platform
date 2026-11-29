import { createInitialCareerState } from "@/data/demoProfile";
import type { CareerState } from "@/types/career";

const STORAGE_KEY = "wayfinder_state_v1";

export const SERVER_CAREER_SNAPSHOT: CareerState = createInitialCareerState(null);

let cachedClientSnapshot: CareerState | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

export function subscribeCareerStore(listener: () => void): () => void {
  listeners.add(listener);

  if (typeof window === "undefined") {
    return () => {
      listeners.delete(listener);
    };
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cachedClientSnapshot = null;
      notifyListeners();
    }
  };

  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

export function getCareerSnapshot(): CareerState {
  if (typeof window === "undefined") {
    return SERVER_CAREER_SNAPSHOT;
  }

  if (cachedClientSnapshot) {
    return cachedClientSnapshot;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      cachedClientSnapshot = SERVER_CAREER_SNAPSHOT;
      return cachedClientSnapshot;
    }

    const parsed = JSON.parse(raw) as Partial<CareerState>;
    if (parsed && parsed.version === 1) {
      cachedClientSnapshot = {
        ...createInitialCareerState(null),
        ...parsed,
      };
      return cachedClientSnapshot;
    }
  } catch {
    // Ignore corrupted storage and reset cleanly
  }

  cachedClientSnapshot = SERVER_CAREER_SNAPSHOT;
  return cachedClientSnapshot;
}

export function getCareerServerSnapshot(): CareerState {
  return SERVER_CAREER_SNAPSHOT;
}

export function writeCareerState(nextState: CareerState): void {
  cachedClientSnapshot = nextState;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch {
      // Ignore quota errors in private browsing
    }
  }
  notifyListeners();
}

export function resetCareerStore(): void {
  cachedClientSnapshot = SERVER_CAREER_SNAPSHOT;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  notifyListeners();
}
