'use client';

import { useEffect, useRef, useState } from 'react';
import { Bookmark, Share2, Check, FolderPlus } from 'lucide-react';
import { isPinSaved, savePin, unsavePin, getBoards, addPinToBoard, createBoard } from '@/lib/pins';
import { trackEvent } from '@/lib/analytics';

interface PinActionsProps {
  pin: {
    id: string;
    title: string;
    slug: string;
    image?: string | null;
    pinCategory?: string | null;
    collectionName?: string | null;
  };
}

export default function PinActions({ pin }: PinActionsProps) {
  const [saved, setSaved] = useState(false);
  const [boardsOpen, setBoardsOpen] = useState(false);
  const [boards, setBoards] = useState<ReturnType<typeof getBoards>>([]);
  const [newBoardName, setNewBoardName] = useState('');
  const [copied, setCopied] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const pinUrl = () => `${window.location.origin}/pinterest/${pin.slug}`;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSaved(isPinSaved(pin.id));
    const refresh = () => {
      setSaved(isPinSaved(pin.id));
      setBoards(getBoards());
    };
    window.addEventListener('pins-change', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('pins-change', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, [pin.id]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setBoardsOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  useEffect(() => {
    trackEvent({ type: 'pin_view', pinId: pin.id });
     
  }, [pin.id]);

  const toggleSave = () => {
    trackEvent({ type: 'pin_save', pinId: pin.id });
    if (saved) {
      unsavePin(pin.id);
      setSaved(false);
    } else {
      savePin({
        id: pin.id,
        title: pin.title,
        slug: pin.slug,
        image: pin.image ?? null,
        pinCategory: pin.pinCategory ?? null,
        collectionName: pin.collectionName ?? null,
      });
      setSaved(true);
    }
  };

  const share = async () => {
    trackEvent({ type: 'pin_share', pinId: pin.id });
    const url = pinUrl();
    const data = { title: pin.title, text: pin.title, url };
    if (navigator.share) {
      try {
        await navigator.share(data);
        return;
      } catch {
        /* fall through to copy */
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  const pinterestShare = () => {
    const url = pinUrl();
    const params = new URLSearchParams({ url, description: pin.title });
    if (pin.image) params.set('media', pin.image);
    window.open(`https://www.pinterest.com/pin/create/button/?${params.toString()}`, '_blank', 'noopener,noreferrer');
  };

  const addToBoard = (boardId: string) => {
    addPinToBoard(boardId, pin.id);
    if (!saved) {
      savePin({
        id: pin.id,
        title: pin.title,
        slug: pin.slug,
        image: pin.image ?? null,
        pinCategory: pin.pinCategory ?? null,
        collectionName: pin.collectionName ?? null,
      });
      setSaved(true);
    }
    setBoardsOpen(false);
  };

  const createAndAdd = () => {
    const name = newBoardName.trim();
    if (!name) return;
    const board = createBoard(name);
    addToBoard(board.id);
    setNewBoardName('');
  };

  return (
    <div ref={wrapRef} className="relative flex flex-wrap items-center gap-2">
      <button
        onClick={toggleSave}
        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
          saved ? 'bg-[#E60023] text-white' : 'bg-[#252525] text-white hover:bg-[#1C1C1C]'
        }`}
        aria-pressed={saved}
      >
        <Bookmark className="w-4 h-4" />
        {saved ? 'Saved' : 'Save Pin'}
      </button>

      <button
        onClick={() => {
          setBoards(getBoards());
          setBoardsOpen((o) => !o);
        }}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-white border border-[#E9DED2] text-[#252525] hover:border-[#E60023] transition-colors"
        aria-expanded={boardsOpen}
      >
        <FolderPlus className="w-4 h-4" />
        Board
      </button>

      <button
        onClick={share}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-white border border-[#E9DED2] text-[#252525] hover:border-[#252525] transition-colors"
        aria-label="Share pin"
      >
        {copied ? <Check className="w-4 h-4 text-green-600" /> : <Share2 className="w-4 h-4" />}
        {copied ? 'Copied' : 'Share'}
      </button>

      <button
        onClick={pinterestShare}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-[#E60023] text-white hover:bg-[#ad081b] transition-colors"
        aria-label="Share to Pinterest"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M12 2C6.48 2 2 6.48 2 12c0 4.08 2.45 7.6 5.96 9.14-.08-.78-.16-1.98.03-2.83.17-.73 1.12-4.65 1.12-4.65s-.29-.58-.29-1.43c0-1.34.78-2.34 1.75-2.34.82 0 1.22.62 1.22 1.36 0 .83-.53 2.07-.8 3.22-.23.97.48 1.76 1.43 1.76 1.72 0 3.04-1.81 3.04-4.43 0-2.32-1.67-3.94-4.05-3.94-2.76 0-4.38 2.07-4.38 4.21 0 .83.32 1.73.72 2.22.08.1.09.18.07.28-.08.32-.25 1.03-.29 1.17-.05.2-.16.24-.37.15-1.38-.64-2.24-2.66-2.24-4.28 0-3.49 2.54-6.7 7.32-6.7 3.84 0 6.83 2.74 6.83 6.4 0 3.82-2.41 6.89-5.75 6.89-1.12 0-2.18-.58-2.54-1.27l-.69 2.63c-.25.96-.92 2.17-1.37 2.91.96.3 1.98.46 3.04.46 5.52 0 10-4.48 10-10S17.52 2 12 2z" />
        </svg>
        Pin it
      </button>

      {boardsOpen && (
        <div className="absolute z-30 mt-2 w-64 bg-white rounded-xl shadow-xl border border-[#E9DED2] p-3">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Save to board</p>
          <div className="max-h-48 overflow-y-auto space-y-1">
            {boards.length === 0 && <p className="text-sm text-gray-500 py-2">No boards yet</p>}
            {boards.map((b) => (
              <button
                key={b.id}
                onClick={() => addToBoard(b.id)}
                className="w-full text-left px-3 py-2 rounded-lg text-sm text-gray-800 hover:bg-[#FAF8F5] transition-colors"
              >
                {b.name}
                <span className="block text-xs text-gray-400">{b.pinIds.length} pins</span>
              </button>
            ))}
          </div>
          <div className="flex gap-2 mt-2 pt-2 border-t border-gray-100">
            <input
              value={newBoardName}
              onChange={(e) => setNewBoardName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && createAndAdd()}
              placeholder="New board name"
              className="flex-1 px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-[#E60023]"
            />
            <button
              onClick={createAndAdd}
              disabled={!newBoardName.trim()}
              className="px-3 py-1.5 bg-[#252525] text-white text-sm rounded-lg hover:bg-[#1C1C1C] disabled:opacity-50"
            >
              Create
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
