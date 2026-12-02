import { Note } from '../types/note';

const STORAGE_KEY = 'my_notes_app_notes';

export interface StorageLoadResult {
  notes: Note[];
  error: string | null;
}

function isValidNote(item: unknown): item is Note {
  if (typeof item !== 'object' || item === null) return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.description === 'string' &&
    typeof candidate.createdAt === 'string' &&
    typeof candidate.updatedAt === 'string'
  );
}

export function loadNotesFromStorage(): StorageLoadResult {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { notes: [], error: null };
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return {
        notes: [],
        error: 'Saved notes data was invalid and could not be loaded.',
      };
    }
    const validNotes = parsed.filter(isValidNote);
    return { notes: validNotes, error: null };
  } catch {
    return {
      notes: [],
      error: 'Unable to read notes from browser Local Storage.',
    };
  }
}

export function saveNotesToStorage(notes: Note[]): string | null {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    return null;
  } catch {
    return 'Unable to save changes to browser Local Storage. Please check your browser storage settings.';
  }
}

export function createNoteId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function formatNoteDate(isoString: string, includeTime = false): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return 'Unknown date';
  }
  const options: Intl.DateTimeFormatOptions = includeTime
    ? {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }
    : {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      };
  return new Intl.DateTimeFormat('en-US', options).format(date);
}
