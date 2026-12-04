'use client';

import { useEffect, useMemo, useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { Bookmark, LayoutGrid, Lock, Globe, Pencil, Trash2, X, Plus, ArrowRight } from 'lucide-react';
import {
  getSavedPins, getBoards, unsavePin, createBoard, renameBoard, deleteBoard,
  setBoardPrivacy, removePinFromBoard, type SavedPin, type PinBoard,
} from '@/lib/pins';
import AppImage from '@/components/AppImage';

export default function SavedPinsPage() {
  const [pins, setPins] = useState<SavedPin[]>([]);
  const [boards, setBoards] = useState<PinBoard[]>([]);
  const [activeBoard, setActiveBoard] = useState<string>('all');
  const [editingBoard, setEditingBoard] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [newBoard, setNewBoard] = useState('');
  const [loaded, setLoaded] = useState(false);

  const refresh = () => {
    setPins(getSavedPins());
    setBoards(getBoards());
    setLoaded(true);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
    const onChange = () => refresh();
    window.addEventListener('pins-change', onChange);
    window.addEventListener('storage', onChange);
    return () => {
      window.removeEventListener('pins-change', onChange);
      window.removeEventListener('storage', onChange);
    };
  }, []);

  const visiblePins = useMemo(() => {
    if (activeBoard === 'all') return pins;
    const board = boards.find((b) => b.id === activeBoard);
    if (!board) return pins;
    const ids = new Set(board.pinIds);
    return pins.filter((p) => ids.has(p.id));
  }, [pins, boards, activeBoard]);

  const handleUnsave = (id: string) => {
    unsavePin(id);
    refresh();
  };

  const handleCreateBoard = () => {
    const name = newBoard.trim();
    if (!name) return;
    createBoard(name);
    setNewBoard('');
    refresh();
  };

  const handleRename = (id: string) => {
    const name = editName.trim();
    if (name) renameBoard(id, name);
    setEditingBoard(null);
    refresh();
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center gap-3 mb-2">
          <Bookmark className="w-7 h-7 text-[#E60023]" />
          <h1 className="text-3xl font-bold font-serif text-[#252525]">Saved Pins</h1>
        </div>
        <p className="text-gray-500 mb-8">Your personal inspiration library. Saved on this device.</p>

        {/* Boards */}
        <div className="flex gap-3 overflow-x-auto pb-4 mb-8 [scrollbar-width:none]">
          <button
            onClick={() => setActiveBoard('all')}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              activeBoard === 'all' ? 'bg-[#252525] text-white' : 'bg-white border border-[#E9DED2] text-[#252525] hover:border-[#E60023]'
            }`}
          >
            All Pins ({pins.length})
          </button>
          {boards.map((b) => (
            <div key={b.id} className="flex-shrink-0 flex items-center">
              {editingBoard === b.id ? (
                <div className="flex items-center gap-1">
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleRename(b.id)}
                    autoFocus
                    className="px-3 py-1.5 text-sm border border-[#E60023] rounded-full focus:outline-none w-32"
                  />
                  <button onClick={() => handleRename(b.id)} className="p-1.5 text-green-600" aria-label="Save name"><ArrowRight className="w-4 h-4" /></button>
                  <button onClick={() => setEditingBoard(null)} className="p-1.5 text-gray-500" aria-label="Cancel"><X className="w-4 h-4" /></button>
                </div>
              ) : (
                <button
                  onClick={() => setActiveBoard(b.id)}
                  className={`group flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    activeBoard === b.id ? 'bg-[#E60023] text-white' : 'bg-white border border-[#E9DED2] text-[#252525] hover:border-[#E60023]'
                  }`}
                >
                  {b.isPrivate ? <Lock className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5" />}
                  {b.name}
                  <span className="text-xs opacity-70">{b.pinIds.length}</span>
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingBoard(b.id);
                      setEditName(b.name);
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && (e.stopPropagation(), setEditingBoard(b.id), setEditName(b.name))}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label={`Rename board ${b.name}`}
                  >
                    <Pencil className="w-3 h-3" />
                  </span>
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Delete board "${b.name}"? Pins stay in All Pins.`)) {
                        deleteBoard(b.id);
                        if (activeBoard === b.id) setActiveBoard('all');
                        refresh();
                      }
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && e.stopPropagation()}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label={`Delete board ${b.name}`}
                  >
                    <Trash2 className="w-3 h-3" />
                  </span>
                </button>
              )}
            </div>
          ))}
          <div className="flex-shrink-0 flex items-center gap-1">
            <input
              value={newBoard}
              onChange={(e) => setNewBoard(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreateBoard()}
              placeholder="New board…"
              className="px-3 py-2 text-sm border border-dashed border-[#C5A88D] rounded-full focus:outline-none focus:border-[#E60023] bg-white w-32"
            />
            <button onClick={handleCreateBoard} disabled={!newBoard.trim()} className="p-2 bg-[#252525] text-white rounded-full hover:bg-[#1C1C1C] disabled:opacity-50" aria-label="Create board">
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Active board controls */}
        {activeBoard !== 'all' && (() => {
          const board = boards.find((b) => b.id === activeBoard);
          if (!board) return null;
          return (
            <div className="flex items-center gap-3 mb-6 text-sm">
              <button
                onClick={() => {
                  setBoardPrivacy(board.id, !board.isPrivate);
                  refresh();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E9DED2] text-[#252525] hover:border-[#E60023] transition-colors"
              >
                {board.isPrivate ? <><Lock className="w-3.5 h-3.5" /> Private</> : <><Globe className="w-3.5 h-3.5" /> Public</>}
              </button>
              <span className="text-gray-500 text-xs">{board.isPrivate ? 'Only you can see this board on this device.' : 'Anyone with this device can see this board.'}</span>
            </div>
          );
        })()}

        {/* Pins grid */}
        {!loaded ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[3/4] bg-[#E9DED2]/40 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : visiblePins.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-[#E9DED2]/60">
            <LayoutGrid className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-2">
              {activeBoard === 'all' ? 'No saved pins yet' : 'This board is empty'}
            </p>
            <Link href="/pinterest" className="text-[#E60023] font-medium hover:underline">
              Discover pins to save →
            </Link>
          </div>
        ) : (
          <div className="columns-2 sm:columns-3 lg:columns-4 gap-4 space-y-4">
            {visiblePins.map((pin) => {
              const board = activeBoard !== 'all' ? boards.find((b) => b.id === activeBoard) : null;
              return (
                <div key={pin.id} className="break-inside-avoid group relative rounded-2xl overflow-hidden bg-white border border-[#E9DED2]/60 hover:shadow-lg transition-all">
                  <Link href={`/pinterest/${pin.slug}`} className="block">
                    <div className="aspect-[3/4] bg-[#E9DED2]/40">
                      {pin.image ? (
                        <AppImage src={pin.image} alt={pin.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy"  fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Bookmark className="w-10 h-10 text-gray-300" />
                        </div>
                      )}
                    </div>
                    <div className="p-3">
                      <h3 className="font-semibold text-sm text-[#252525] line-clamp-2">{pin.title}</h3>
                      {pin.pinCategory && <p className="text-xs text-[#8A6F52] mt-1">{pin.pinCategory}</p>}
                    </div>
                  </Link>
                  <div className="absolute top-2 right-2 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {board && (
                      <button
                        onClick={() => {
                          removePinFromBoard(board.id, pin.id);
                          refresh();
                        }}
                        className="p-2 bg-white/90 backdrop-blur rounded-full shadow hover:bg-[#E60023] hover:text-white transition-colors"
                        aria-label={`Remove from ${board.name}`}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => handleUnsave(pin.id)}
                      className="p-2 bg-white/90 backdrop-blur rounded-full shadow hover:bg-[#252525] hover:text-white transition-colors"
                      aria-label={`Unsave ${pin.title}`}
                    >
                      <Bookmark className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
