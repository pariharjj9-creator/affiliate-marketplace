export interface SavedPin {
  id: string;
  title: string;
  slug: string;
  image?: string | null;
  pinCategory?: string | null;
  collectionName?: string | null;
  savedAt: number;
}

export interface PinBoard {
  id: string;
  name: string;
  isPrivate: boolean;
  createdAt: number;
  pinIds: string[];
}

const PINS_KEY = 'saved-pins';
const BOARDS_KEY = 'pin-boards';

function read<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event('pins-change'));
}

export function getSavedPins(): SavedPin[] {
  const list = read<SavedPin[]>(PINS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function isPinSaved(id: string): boolean {
  return getSavedPins().some((p) => p.id === id);
}

export function savePin(pin: Omit<SavedPin, 'savedAt'>) {
  const list = getSavedPins();
  if (list.some((p) => p.id === pin.id)) return list;
  const next = [{ ...pin, savedAt: Date.now() }, ...list];
  write(PINS_KEY, next);
  return next;
}

export function unsavePin(id: string) {
  const next = getSavedPins().filter((p) => p.id !== id);
  write(PINS_KEY, next);
  // also remove from all boards
  const boards = getBoards().map((b) => ({ ...b, pinIds: b.pinIds.filter((pid) => pid !== id) }));
  write(BOARDS_KEY, boards);
  return next;
}

export function toggleSavedPin(pin: Omit<SavedPin, 'savedAt'>): boolean {
  if (isPinSaved(pin.id)) {
    unsavePin(pin.id);
    return false;
  }
  savePin(pin);
  return true;
}

export function getBoards(): PinBoard[] {
  const list = read<PinBoard[]>(BOARDS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function createBoard(name: string, isPrivate = true): PinBoard {
  const board: PinBoard = { id: `board-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name, isPrivate, createdAt: Date.now(), pinIds: [] };
  write(BOARDS_KEY, [board, ...getBoards()]);
  return board;
}

export function renameBoard(id: string, name: string) {
  write(BOARDS_KEY, getBoards().map((b) => (b.id === id ? { ...b, name } : b)));
}

export function deleteBoard(id: string) {
  write(BOARDS_KEY, getBoards().filter((b) => b.id !== id));
}

export function setBoardPrivacy(id: string, isPrivate: boolean) {
  write(BOARDS_KEY, getBoards().map((b) => (b.id === id ? { ...b, isPrivate } : b)));
}

export function addPinToBoard(boardId: string, pinId: string) {
  write(BOARDS_KEY, getBoards().map((b) => (b.id === boardId && !b.pinIds.includes(pinId) ? { ...b, pinIds: [pinId, ...b.pinIds] } : b)));
}

export function removePinFromBoard(boardId: string, pinId: string) {
  write(BOARDS_KEY, getBoards().map((b) => (b.id === boardId ? { ...b, pinIds: b.pinIds.filter((pid) => pid !== pinId) } : b)));
}
