import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, BookOpen, ExternalLink } from 'lucide-react';
import { ResourceItem } from '../types/database';
import { getResourceLink, toDirectImageUrl } from '../services/resourceService';
import { useDialog } from '../lib/useDialog';

/**
 * Convert a direct PDF or Google Drive link into a URL the page can show inline.
 * Returns null when the link can only open in its own tab.
 */
const toEmbedViewerUrl = (rawUrl: string): string | null => {
  const url = rawUrl.trim();

  // Google refuses to show Drive folders inside another page
  if (/drive\.google\.com\/.*\/folders\//i.test(url)) return null;

  const driveMatch =
    url.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i) ||
    url.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([^&#]+)/i);
  if (driveMatch) return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;

  const docsMatch = url.match(/docs\.google\.com\/(document|presentation|spreadsheets)\/d\/([^/?#]+)/i);
  if (docsMatch) return `https://docs.google.com/${docsMatch[1]}/d/${docsMatch[2]}/preview`;

  // Direct PDF link: fit the page to the window's width
  if (/\.pdf(\?.*)?$/i.test(url.split('#')[0])) return `${url.split('#')[0]}#navpanes=0&view=FitH`;

  return url;
};

interface ResourceReaderProps {
  resource: ResourceItem;
  onBack: () => void;
}

/** One resource as a full page: a slim bar on top, and the notes from edge to edge below it. */
export const ResourceReader: React.FC<ResourceReaderProps> = ({ resource, onBack }) => {
  const [loaded, setLoaded] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);
  const dialog = useDialog(true, onBack, resource.title);
  const link = getResourceLink(resource);
  const embedUrl = link ? toEmbedViewerUrl(link) : null;
  // Google's Drive viewer has its own new-tab button on the page, so the bar adds one only for other files.
  const showNewTab = link !== null && !embedUrl?.startsWith('https://drive.google.com/');
  const cover = toDirectImageUrl(resource.cover_image_url);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${resource.title} | Ctrl + Data + Grow`;
    return () => {
      document.title = previousTitle;
    };
  }, [resource.title]);

  return createPortal(
    <div {...dialog} className="fixed inset-0 z-50 flex flex-col bg-white text-[#021D41] font-sans outline-none">
      <header className="shrink-0 h-11 px-1 sm:px-3 flex sm:grid sm:grid-cols-[1fr_auto_1fr] items-center gap-1 sm:gap-4 border-b border-[#C6E0E2]">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to resources"
          className="shrink-0 justify-self-start h-11 px-3 inline-flex items-center gap-1.5 text-[13px] font-bold text-[#026258] hover:text-[#021D41] transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#027B6F]"
        >
          <ArrowLeft className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="hidden sm:inline">Back to resources</span>
        </button>

        <h1 className="flex-1 min-w-0 pr-2 sm:pr-0 text-sm sm:text-[15px] font-extrabold leading-tight line-clamp-1">
          {resource.title}
        </h1>

        {showNewTab && (
          <a
            href={link!}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${resource.title} in a new tab`}
            className="shrink-0 justify-self-end h-11 px-3 inline-flex items-center gap-1.5 text-[13px] font-bold text-[#026258] hover:text-[#021D41] whitespace-nowrap transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#027B6F]"
          >
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
            <span className="sm:hidden">New tab</span>
            <span className="hidden sm:inline">Open in new tab</span>
          </a>
        )}
      </header>

      {embedUrl ? (
        <div className="relative flex-1 min-h-0">
          {!loaded && (
            <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
              <BookOpen className="w-8 h-8 text-[#027B6F] motion-safe:animate-pulse" aria-hidden="true" />
              <p className="text-base font-semibold">Opening {resource.title}…</p>
            </div>
          )}
          {/* tabIndex lets the keyboard reach the notes themselves */}
          <iframe
            src={embedUrl}
            title={resource.title}
            tabIndex={0}
            onLoad={() => setLoaded(true)}
            allow="fullscreen"
            referrerPolicy="no-referrer"
            className={`absolute inset-0 w-full h-full border-0 ${loaded ? '' : 'opacity-0'}`}
          />
        </div>
      ) : (
        <div className="flex-1 min-h-0 overflow-y-auto">
          <article className="max-w-[680px] mx-auto px-5 py-10 sm:py-16">
            {cover && !coverFailed && (
              <img
                src={cover}
                alt=""
                onError={() => setCoverFailed(true)}
                className="w-full aspect-[16/9] object-cover rounded-lg mb-8"
              />
            )}
            {resource.author && <p className="text-sm font-semibold text-[#026258] mb-3">By {resource.author}</p>}
            <p className="text-xl sm:text-2xl font-semibold leading-snug">{resource.description}</p>
            {resource.content_preview && (
              <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#1E3E66]">{resource.content_preview}</p>
            )}
            <p className="mt-8 pt-6 border-t border-[#C6E0E2] text-base font-semibold text-[#026258]">
              {link
                ? 'These notes are a folder of files. Use “Open in new tab” to see them.'
                : 'The notes for this one are not ready to read yet.'}
            </p>
          </article>
        </div>
      )}
    </div>,
    document.body
  );
};
