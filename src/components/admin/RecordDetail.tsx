import React, { useEffect, useState } from 'react';
import { Loader2, MessageSquare, X } from 'lucide-react';
import { ApplicationStatus } from '../../types/database';
import { useDialog } from '../../lib/useDialog';

export interface DetailField {
  label: string;
  value?: string | null;
  href?: string;
}

interface RecordDetailProps {
  title: string;
  subtitle: string;
  photoUrl?: string | null;
  fields: DetailField[];
  status: ApplicationStatus;
  statusBadge: React.ReactNode;
  internalNotes?: string | null;
  reviewedAt?: string | null;
  approveLabel?: string;
  onStatusChange: (status: ApplicationStatus) => Promise<void>;
  onSaveNotes: (notes: string) => Promise<boolean>;
  onWhatsApp: () => void;
  onClose: () => void;
}

const isWebLink = (value?: string) => Boolean(value && /^https?:\/\//i.test(value));

/** One submission in full: what was sent, the decision, and the team's private notes. */
export const RecordDetail: React.FC<RecordDetailProps> = ({
  title,
  subtitle,
  photoUrl,
  fields,
  status,
  statusBadge,
  internalNotes,
  reviewedAt,
  approveLabel = 'Approve',
  onStatusChange,
  onSaveNotes,
  onWhatsApp,
  onClose,
}) => {
  const [notes, setNotes] = useState(internalNotes ?? '');
  const [busy, setBusy] = useState(false);
  const [notesSaved, setNotesSaved] = useState(false);
  const notesChanged = notes.trim() !== (internalNotes ?? '').trim();

  const requestClose = () => {
    if (notesChanged && !confirm('Close without saving your notes?')) return;
    onClose();
  };
  const dialog = useDialog(true, requestClose, title);

  useEffect(() => {
    setNotes(internalNotes ?? '');
  }, [internalNotes]);

  const changeStatus = async (next: ApplicationStatus) => {
    setBusy(true);
    await onStatusChange(next);
    setBusy(false);
  };

  const saveNotes = async () => {
    setBusy(true);
    setNotesSaved(await onSaveNotes(notes));
    setBusy(false);
  };

  const decisions: { status: ApplicationStatus; label: string; className: string }[] = [
    { status: 'under_review', label: 'Mark under review', className: 'bg-sky-700 hover:bg-sky-600' },
    { status: 'approved', label: approveLabel, className: 'bg-emerald-700 hover:bg-emerald-600' },
    { status: 'rejected', label: 'Reject', className: 'bg-rose-700 hover:bg-rose-600' },
  ];

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-black/70">
      <div
        {...dialog}
        className="bg-[#06264E] rounded-2xl max-w-xl w-full p-5 sm:p-6 border border-[#0364ED]/40 text-white relative max-h-[90vh] overflow-y-auto outline-none"
      >
        <button
          type="button"
          onClick={requestClose}
          aria-label="Close details"
          className="absolute top-4 right-4 p-2 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3.5 pr-10">
          {photoUrl && (
            <img src={photoUrl} alt="" className="w-14 h-14 rounded-xl object-cover border border-[#027B6F] shrink-0" />
          )}
          <div className="min-w-0">
            <h3 className="text-lg font-bold break-words">{title}</h3>
            <p className="text-xs text-[#7FD1C8] break-words">{subtitle}</p>
          </div>
        </div>

        <dl className="my-4 grid grid-cols-1 sm:grid-cols-[9rem_1fr] gap-x-4 gap-y-1 sm:gap-y-2 text-xs bg-[#011229] p-4 rounded-xl border border-white/5">
          {fields
            .filter((field) => field.value)
            .map((field) => (
              <React.Fragment key={field.label}>
                <dt className="text-slate-400">{field.label}</dt>
                <dd className="text-slate-100 font-medium break-words whitespace-pre-line mb-1.5 sm:mb-0 min-w-0">
                  {field.href && (isWebLink(field.href) || /^(mailto|tel):/.test(field.href)) ? (
                    <a href={field.href} target="_blank" rel="noopener noreferrer" className="text-sky-300 underline">
                      {field.value}
                    </a>
                  ) : (
                    field.value
                  )}
                </dd>
              </React.Fragment>
            ))}
          <dt className="text-slate-400">Status</dt>
          <dd className="flex flex-wrap items-center gap-2">
            {statusBadge}
            {reviewedAt && <span className="text-slate-400">on {new Date(reviewedAt).toLocaleDateString()}</span>}
          </dd>
        </dl>

        <label htmlFor="record-notes" className="block text-xs font-semibold text-slate-200 mb-1">
          Private notes for the team
        </label>
        <textarea
          id="record-notes"
          rows={3}
          value={notes}
          onChange={(e) => {
            setNotes(e.target.value);
            setNotesSaved(false);
          }}
          className="w-full bg-[#011229] border border-[#0364ED]/40 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#027B6F]"
        />
        <div className="flex items-center gap-3 mt-1.5 min-h-[32px]">
          <button
            type="button"
            onClick={saveNotes}
            disabled={busy || !notesChanged}
            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40 text-xs font-semibold"
          >
            Save notes
          </button>
          {notesSaved && !notesChanged && (
            <span role="status" className="text-xs text-emerald-300">
              Notes saved
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-4 mt-3 border-t border-white/10">
          {decisions
            .filter((decision) => decision.status !== status)
            .map((decision) => (
              <button
                key={decision.status}
                type="button"
                disabled={busy}
                onClick={() => changeStatus(decision.status)}
                className={`px-3 py-2 rounded-xl text-xs font-bold disabled:opacity-60 ${decision.className}`}
              >
                {decision.label}
              </button>
            ))}
          {busy && <Loader2 className="w-4 h-4 animate-spin text-slate-300" />}
          <button
            type="button"
            onClick={onWhatsApp}
            className="sm:ml-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-500/50 text-emerald-200 text-xs font-bold hover:bg-emerald-600/20"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{status === 'approved' ? 'Open approval message' : 'Open status message'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
