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
  FileText,
  Clock3,
  CalendarDays,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';

import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { NoteCard } from './components/NoteCard';
import { NoteDetailModal } from './components/NoteDetailModal';
import { NoteFormModal } from './components/NoteFormModal';

import type { Note } from './types/note';

import {
  createNoteId,
  loadNotesFromStorage,
  saveNotesToStorage,
} from './utils/storage';

type NoteFilter = 'all' | 'recent';

export default function App() {
  const [initialLoad] = useState(() => loadNotesFromStorage());

  const [notes, setNotes] = useState<Note[]>(initialLoad.notes);

  const [storageError, setStorageError] = useState<string | null>(
    initialLoad.error
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<NoteFilter>('all');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [viewingNote, setViewingNote] = useState<Note | null>(null);
  const [deletingNote, setDeletingNote] = useState<Note | null>(null);

  const now = Date.now();
  const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;

  // Recently updated notes
  const recentNotesCount = notes.filter(
    (note) => new Date(note.updatedAt).getTime() >= sevenDaysAgo
  ).length;

  // Sort and filter notes
  const sortedAndFilteredNotes = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    let filtered = [...notes];

    // Recently updated filter
    if (activeFilter === 'recent') {
      filtered = filtered.filter(
        (note) =>
          new Date(note.updatedAt).getTime() >=
          Date.now() - 7 * 24 * 60 * 60 * 1000
      );
    }

    // Search filter
    if (normalizedQuery) {
      filtered = filtered.filter(
        (note) =>
          note.title.toLowerCase().includes(normalizedQuery) ||
          note.description.toLowerCase().includes(normalizedQuery)
      );
    }

    // Latest updated notes first
    return filtered.sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() -
        new Date(a.updatedAt).getTime()
    );
  }, [notes, searchQuery, activeFilter]);

  // Save notes to Local Storage
  const persistNotes = (nextNotes: Note[]) => {
    setNotes(nextNotes);

    const error = saveNotesToStorage(nextNotes);

    setStorageError(error);
  };

  // Open create note form
  const handleOpenCreate = () => {
    setEditingNote(null);
    setIsFormOpen(true);
  };

  // Open edit note form
  const handleOpenEdit = (note: Note) => {
    setViewingNote(null);
    setEditingNote(note);
    setIsFormOpen(true);
  };

  // Close note form
  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingNote(null);
  };

  // Create or update a note
  const handleSaveNote = (title: string, description: string) => {
    const currentTime = new Date().toISOString();

    if (editingNote) {
      const updatedNotes = notes.map((item) =>
        item.id === editingNote.id
          ? {
            ...item,
            title,
            description,
            updatedAt: currentTime,
          }
          : item
      );

      persistNotes(updatedNotes);
    } else {
      const newNote: Note = {
        id: createNoteId(),
        title,
        description,
        createdAt: currentTime,
        updatedAt: currentTime,
      };

      persistNotes([newNote, ...notes]);
    }

    handleCloseForm();
  };

  // Request note deletion
  const handleRequestDelete = (note: Note) => {
    setViewingNote(null);
    setDeletingNote(note);
  };

  // Confirm note deletion
  const handleConfirmDelete = () => {
    if (!deletingNote) return;

    const remainingNotes = notes.filter(
      (item) => item.id !== deletingNote.id
    );

    persistNotes(remainingNotes);
    setDeletingNote(null);
  };

  const totalNotesCount = notes.length;
  const hasSearchQuery = searchQuery.trim().length > 0;

  const latestNote = [...notes].sort(
    (a, b) =>
      new Date(b.updatedAt).getTime() -
      new Date(a.updatedAt).getTime()
  )[0];

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
              <NotebookPen className="h-5 w-5" />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                My Notes
              </h1>
              <p className="text-xs text-slate-500">
                Your personal workspace
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <Plus className="h-4 w-4" />
            <span>New Note</span>
          </button>

        </div>
      </header>

      {/* Main Dashboard */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* Storage Error */}
        {storageError && (
          <div
            role="alert"
            className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{storageError}</span>
            </div>

            <button
              type="button"
              onClick={() => setStorageError(null)}
              aria-label="Dismiss error"
              className="rounded-md p-1 hover:bg-red-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Welcome Section */}
        <section className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <Sparkles className="h-3.5 w-3.5" />
              YOUR PERSONAL SPACE
            </div>

            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Welcome back!
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
              Keep your thoughts organized, capture new ideas, and
              stay on top of everything that matters.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-slate-500">
            <CalendarDays className="h-4 w-4" />
            {formattedDate}
          </div>

        </section>

        {/* Dashboard Statistics */}
        <section
          aria-label="Notes statistics"
          className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >

          {/* Total Notes */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <FileText className="h-5 w-5" />
              </div>

              <span className="text-xs font-medium text-slate-400">
                ALL NOTES
              </span>
            </div>

            <div className="mt-5">
              <p className="text-3xl font-bold text-slate-900">
                {totalNotesCount}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Total Notes
              </p>
            </div>
          </div>

          {/* Recently Updated */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Clock3 className="h-5 w-5" />
              </div>

              <span className="text-xs font-medium text-slate-400">
                LAST 7 DAYS
              </span>
            </div>

            <div className="mt-5">
              <p className="text-3xl font-bold text-slate-900">
                {recentNotesCount}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Recently Updated
              </p>
            </div>
          </div>

          {/* Latest Activity */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md sm:col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <ArrowUpRight className="h-5 w-5" />
              </div>

              <span className="text-xs font-medium text-slate-400">
                LATEST ACTIVITY
              </span>
            </div>

            <div className="mt-5">
              <p className="truncate text-lg font-bold text-slate-900">
                {latestNote ? latestNote.title : 'No activity yet'}
              </p>

              <p className="mt-1 text-sm text-slate-500">
                {latestNote
                  ? `Updated ${new Date(latestNote.updatedAt).toLocaleDateString()}`
                  : 'Create your first note to get started'}
              </p>
            </div>
          </div>

        </section>

        {/* Notes Section */}
        <section aria-label="Notes collection">

          {/* Section Heading */}
          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Your Notes
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Manage and organize your ideas in one place.
              </p>
            </div>

            {/* Search */}
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search your notes..."
                aria-label="Search notes"
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-10 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />

              {hasSearchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

          </div>

          {/* Filters */}
          <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4">

            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${activeFilter === 'all'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 hover:bg-slate-100'
                }`}
            >
              All Notes
              <span className="ml-2 opacity-75">
                {totalNotesCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveFilter('recent')}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${activeFilter === 'recent'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 hover:bg-slate-100'
                }`}
            >
              Recently Updated
              <span className="ml-2 opacity-75">
                {recentNotesCount}
              </span>
            </button>

          </div>

          {/* Search Result Count */}
          {hasSearchQuery && (
            <p className="mb-4 text-sm text-slate-500">
              Showing {sortedAndFilteredNotes.length} matching notes
            </p>
          )}

          {/* Empty State */}
          {totalNotesCount === 0 ? (

            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center">

              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <NotebookPen className="h-8 w-8" />
              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-900">
                Your workspace is empty
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                Start collecting your thoughts and ideas.
                Create your first note and keep everything organized.
              </p>

              <button
                type="button"
                onClick={handleOpenCreate}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                <Plus className="h-4 w-4" />
                Create Your First Note
              </button>

            </div>

          ) : sortedAndFilteredNotes.length === 0 ? (

            /* No Results */
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">

              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                <Search className="h-6 w-6" />
              </div>

              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                No notes found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Try another search term or change your filter.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveFilter('all');
                }}
                className="mt-5 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Clear Filters
              </button>

            </div>

          ) : (

            /* Notes Grid */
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

          )}

        </section>

        {/* Footer */}
        <footer className="mt-12 border-t border-slate-200 py-6 text-center">
          <p className="text-xs text-slate-400">
            My Notes · Keep your thoughts organized, one note at a time.
          </p>
        </footer>

      </main>

      {/* Create / Edit Modal */}
      <NoteFormModal
        isOpen={isFormOpen}
        editingNote={editingNote}
        onClose={handleCloseForm}
        onSave={handleSaveNote}
      />

      {/* View Note Modal */}
      <NoteDetailModal
        note={viewingNote}
        onClose={() => setViewingNote(null)}
        onEdit={handleOpenEdit}
        onDelete={handleRequestDelete}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        note={deletingNote}
        onCancel={() => setDeletingNote(null)}
        onConfirm={handleConfirmDelete}
      />

    </div>
  );
}