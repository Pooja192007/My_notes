import { Pencil, Trash2 } from 'lucide-react';
import { Note } from '../types/note';
import { formatNoteDate } from '../utils/storage';

interface NoteCardProps {
  note: Note;
  onView: (note: Note) => void;
  onEdit: (note: Note) => void;
  onDelete: (note: Note) => void;
}

export function NoteCard({ note, onView, onEdit, onDelete }: NoteCardProps) {
  const isUpdated = note.updatedAt !== note.createdAt;
  const dateLabel = isUpdated
    ? `Updated ${formatNoteDate(note.updatedAt)}`
    : `Created ${formatNoteDate(note.createdAt)}`;

  return (
    <article
      className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors duration-150 hover:border-slate-300"
    >
      <div
        onClick={() => onView(note)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onView(note);
          }
        }}
        aria-label={`View note ${note.title}`}
        className="cursor-pointer rounded-md text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
      >
        <h3 className="font-display text-base font-semibold leading-snug text-slate-900 line-clamp-2 break-words">
          {note.title}
        </h3>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 line-clamp-4 whitespace-pre-line break-words">
          {note.description}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
        <time
          dateTime={isUpdated ? note.updatedAt : note.createdAt}
          className="text-xs font-medium text-slate-500 tabular-nums truncate"
        >
          {dateLabel}
        </time>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(note)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap"
            aria-label={`Edit ${note.title}`}
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Edit</span>
          </button>

          <button
            type="button"
            onClick={() => onDelete(note)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 transition-colors duration-150 hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 whitespace-nowrap"
            aria-label={`Delete ${note.title}`}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </article>
  );
}
