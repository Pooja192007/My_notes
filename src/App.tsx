/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react';
import {
  AlertCircle,
  NotebookPen,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { NoteCard } from './components/NoteCard';
import { NoteDetailModal } from './components/NoteDetailModal';
import { NoteFormModal } from './components/NoteFormModal';
import { Note } from './types/note';
import {
  createNoteId,
  loadNotesFromStorage,
  saveNotesToStorage,
} from './utils/storage';

export default function App() {
  const [initialLoad] = useState(() => loadNotesFromStorage());
  const [notes, setNotes] = useState<Note[]>(initialLoad.notes);
  const [storageError, setStorageError] = useState<string | null>(
    initialLoad.error
  );
  const [searchQuery, setSearchQuery] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [viewingNote, setViewingNote] = useState<Note | null>(null);
  const [deletingNote, setDeletingNote] = useState<Note | null>(null);

  const sortedAndFilteredNotes = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const sorted = [...notes].sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    if (!normalizedQuery) return sorted;
    return sorted.filter(
      (note) =>
        note.title.toLowerCase().includes(normalizedQuery) ||
        note.description.toLowerCase().includes(normalizedQuery)
    );
  }, [notes, searchQuery]);

  const persistNotes = (nextNotes: Note[]) => {
    setNotes(nextNotes);
    const error = saveNotesToStorage(nextNotes);
    setStorageError(error);
  };

  const handleOpenCreate = () => {
    setEditingNote(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (note: Note) => {
    setViewingNote(null);
    setEditingNote(note);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingNote(null);
  };

  const handleSaveNote = (title: string, description: string) => {
    const now = new Date().toISOString();

    if (editingNote) {
      const updatedNotes = notes.map((item) =>
        item.id === editingNote.id
          ? {
              ...item,
              title,
              description,
              updatedAt: now,
            }
          : item
      );
      persistNotes(updatedNotes);
    } else {
      const newNote: Note = {
        id: createNoteId(),
        title,
        description,
        createdAt: now,
        updatedAt: now,
      };
      persistNotes([newNote, ...notes]);
    }

    handleCloseForm();
  };

  const handleRequestDelete = (note: Note) => {
    setViewingNote(null);
    setDeletingNote(note);
  };

  const handleConfirmDelete = () => {
    if (!deletingNote) return;
    const remainingNotes = notes.filter((item) => item.id !== deletingNote.id);
    persistNotes(remainingNotes);
    setDeletingNote(null);
  };

  const totalNotesCount = notes.length;
  const hasSearchQuery = searchQuery.trim().length > 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <NotebookPen className="h-5 w-5 text-blue-600" aria-hidden="true" />
            <span className="font-display text-lg font-bold tracking-tight text-slate-900">
              My Notes
            </span>
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Note</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {storageError && (
          <div
            role="alert"
            className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                aria-hidden="true"
              />
              <span>{storageError}</span>
            </div>
            <button
              type="button"
              onClick={() => setStorageError(null)}
              className="rounded-md p-1 text-red-600 transition-colors duration-150 hover:bg-red-100"
              aria-label="Dismiss error"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        <section
          aria-labelledby="dashboard-welcome-heading"
          className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-6 sm:flex-row sm:items-end"
        >
          <div>
            <h1
              id="dashboard-welcome-heading"
              className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance"
            >
              Welcome to My Notes
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
              Keep your ideas, reminders, and everyday notes organized in one place.
            </p>
          </div>

          <div className="flex items-baseline gap-2.5 shrink-0">
            <span className="font-display text-2xl font-bold text-slate-900 tabular-nums sm:text-3xl">
              {totalNotesCount}
            </span>
            <span className="text-sm font-medium text-slate-600">
              {totalNotesCount === 1 ? 'Total Note' : 'Total Notes'}
            </span>
          </div>
        </section>

        <section aria-label="Notes search and list" className="mt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-md">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes by title or description..."
                aria-label="Search notes by title or description"
                className="block min-h-[42px] w-full rounded-lg border border-slate-300 bg-white pl-10 pr-10 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
              {hasSearchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {hasSearchQuery && (
              <p className="text-sm text-slate-600 tabular-nums">
                Showing {sortedAndFilteredNotes.length} of {totalNotesCount}{' '}
                {totalNotesCount === 1 ? 'note' : 'notes'}
              </p>
            )}
          </div>

          <div className="mt-6">
            {totalNotesCount === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                  <NotebookPen className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="mt-4 font-display text-lg font-semibold text-slate-900">
                  No notes yet
                </h2>
                <p className="mt-1.5 max-w-sm text-sm text-slate-600">
                  Your saved notes will appear here. Click Add Note to create your first note.
                </p>
                <button
                  type="button"
                  onClick={handleOpenCreate}
                  className="mt-6 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Note</span>
                </button>
              </div>
            ) : sortedAndFilteredNotes.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                  <Search className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-4 font-display text-lg font-semibold text-slate-900">
                  No matching notes found
                </h2>
                <p className="mt-1.5 max-w-sm text-sm text-slate-600">
                  No notes matched &ldquo;{searchQuery.trim()}&rdquo;. Try a different keyword or clear your search.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-5 inline-flex min-h-[40px] items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap"
                >
                  Clear Search
                </button>
              </div>
            ) : (
              <div>
                <h2 className="sr-only">Saved Notes</h2>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {sortedAndFilteredNotes.map((note) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      onView={setViewingNote}
                      onEdit={handleOpenEdit}
                      onDelete={handleRequestDelete}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      <NoteFormModal
        isOpen={isFormOpen}
        editingNote={editingNote}
        onClose={handleCloseForm}
        onSave={handleSaveNote}
      />

      <NoteDetailModal
        note={viewingNote}
        onClose={() => setViewingNote(null)}
        onEdit={handleOpenEdit}
        onDelete={handleRequestDelete}
      />

      <DeleteConfirmModal
        note={deletingNote}
        onCancel={() => setDeletingNote(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
