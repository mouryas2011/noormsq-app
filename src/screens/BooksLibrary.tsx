import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, ZoomIn, ZoomOut, ChevronLeft, ChevronRight, Award, ExternalLink } from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';
import { BottomBannerAd } from '../components/BottomBannerAd';
import { useApp } from '../context/AppContext';
import { getTodayKey } from '../constants/theme';
import { getAssetObjectUrl } from '../services/mediaCache';
import { BookItem, BookShelf } from '../types';

const SHELVES: ('All' | BookShelf)[] = [
  'All',
  'Quran Shareef',
  'Hadees Shareef',
  'Fazail-e-Amaal',
  'Fazail-e-Sadaqat',
  'Bahishti Zewar',
  'Manzil',
];

interface BooksLibraryProps {
  onBack: () => void;
}

export const BooksLibrary: React.FC<BooksLibraryProps> = ({ onBack }) => {
  const { state, toggleTheme, getEngagement, completeBookRead, openExternalLink } = useApp();
  const [shelf, setShelf] = useState<'All' | BookShelf>('All');
  const [activeBook, setActiveBook] = useState<BookItem | null>(null);
  const [pageIdx, setPageIdx] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [readMode, setReadMode] = useState<'pages' | 'pdf'>('pages');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [resolvedPdfUrl, setResolvedPdfUrl] = useState<string | null>(null);
  const [resolvedPageImg, setResolvedPageImg] = useState<string | null>(null);

  const minSec = state.settings.pointRules.readingMinSeconds;
  const todayEng = getEngagement(getTodayKey());

  const publishedBooks = useMemo(
    () => state.books.filter((b) => (b.status || 'published') === 'published'),
    [state.books]
  );

  const filteredBooks = useMemo(
    () => (shelf === 'All' ? publishedBooks : publishedBooks.filter((b) => b.shelf === shelf)),
    [publishedBooks, shelf]
  );

  // Uniform anti-abuse timer across ALL books (D-06 fix)
  useEffect(() => {
    if (!activeBook) return;
    setElapsedSec(0);
    const id = window.setInterval(() => {
      setElapsedSec((s) => (s < minSec ? s + 1 : s));
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeBook?.id, pageIdx, minSec]);

  // On-demand PDF loader (releases memory on exit)
  useEffect(() => {
    let active = true;
    let revoke: string | null = null;
    if (!activeBook) {
      setResolvedPdfUrl(null);
      return;
    }
    if (activeBook.pdfAssetKey) {
      getAssetObjectUrl(activeBook.pdfAssetKey).then((url) => {
        if (!active) { if (url) URL.revokeObjectURL(url); return; }
        revoke = url;
        setResolvedPdfUrl(url);
      });
    } else {
      setResolvedPdfUrl(activeBook.pdfUrl || null);
    }
    return () => {
      active = false;
      if (revoke) URL.revokeObjectURL(revoke);
    };
  }, [activeBook?.id, activeBook?.pdfAssetKey, activeBook?.pdfUrl]);

  // Page-by-page JPEG loader (loads ONLY active page into RAM!)
  useEffect(() => {
    let active = true;
    let revoke: string | null = null;
    if (!activeBook) {
      setResolvedPageImg(null);
      return;
    }
    const key = activeBook.jpegAssetKeys?.[pageIdx];
    const url = activeBook.jpegPages?.[pageIdx];
    if (key) {
      getAssetObjectUrl(key).then((objUrl) => {
        if (!active) { if (objUrl) URL.revokeObjectURL(objUrl); return; }
        revoke = objUrl;
        setResolvedPageImg(objUrl);
      });
    } else {
      setResolvedPageImg(url || null);
    }
    return () => {
      active = false;
      if (revoke) URL.revokeObjectURL(revoke);
    };
  }, [activeBook?.id, pageIdx, activeBook?.jpegAssetKeys, activeBook?.jpegPages]);

  const getActualPageCount = (b: BookItem): number => {
    const uploadedCount = b.jpegAssetKeys?.length || 0;
    const urlCount = b.jpegPages?.length || 0;
    const sampleCount = b.samplePages?.length || 0;
    return Math.max(uploadedCount, urlCount, sampleCount, 1);
  };

  const openBook = (book: BookItem) => {
    setActiveBook(book);
    setPageIdx(0);
    setZoom(1);
    setReadMode(book.format === 'PDF' && (book.pdfUrl || book.pdfAssetKey) ? 'pdf' : 'pages');
  };

  if (activeBook) {
    const totalPages = getActualPageCount(activeBook);
    const currentPageObj = activeBook.samplePages?.[pageIdx] || activeBook.samplePages?.[0];
    const pageNumber = pageIdx + 1;
    const readKey = `${activeBook.id}:${pageNumber}`;
    const alreadyClaimed = todayEng.completedReads.includes(readKey);
    const timerReady = elapsedSec >= minSec;

    return (
      <div className="app-shell">
        <ScreenHeader
          title={activeBook.title}
          subtitle={`${activeBook.shelf} • Page ${pageNumber} of ${totalPages}`}
          theme={state.theme}
          onBack={() => setActiveBook(null)}
          onToggleTheme={toggleTheme}
        />

        <div className="screen-body">
          {/* Reader Toolbar */}
          <div className="card row-between" style={{ padding: '10px 12px', flexWrap: 'wrap' }}>
            <div className="row">
              <button className="btn btn-outline btn-sm" onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.1).toFixed(1))))} aria-label="Zoom out">
                <ZoomOut size={15} />
              </button>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, minWidth: 44, textAlign: 'center' }}>
                {Math.round(zoom * 100)}%
              </span>
              <button className="btn btn-outline btn-sm" onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.1).toFixed(1))))} aria-label="Zoom in">
                <ZoomIn size={15} />
              </button>
            </div>
            <div className="row">
              {resolvedPdfUrl && (
                <button
                  className={`tab-btn ${readMode === 'pdf' ? 'active' : ''}`}
                  onClick={() => setReadMode(readMode === 'pdf' ? 'pages' : 'pdf')}
                >
                  {readMode === 'pdf' ? 'Show Pages' : 'Open PDF'}
                </button>
              )}
              <span className="badge badge-gold">Page {pageNumber}/{totalPages}</span>
            </div>
          </div>

          {readMode === 'pdf' && resolvedPdfUrl ? (
            <div className="card stack">
              <iframe
                title={activeBook.title}
                src={resolvedPdfUrl}
                style={{ width: '100%', height: 420, border: '1px solid var(--border)', borderRadius: 10 }}
              />
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => openExternalLink({ url: resolvedPdfUrl, label: activeBook.title, kind: 'external' })}
              >
                <ExternalLink size={14} /> Open Full PDF in Viewer
              </button>
            </div>
          ) : (
            <div className="card stack" style={{ overflowX: 'auto' }}>
              <div style={{ fontSize: `${zoom}em`, transition: 'font-size 0.15s ease' }}>
                {resolvedPageImg ? (
                  <img
                    src={resolvedPageImg}
                    alt={`${activeBook.title} page ${pageNumber}`}
                    loading="lazy"
                    style={{ width: `${Math.round(zoom * 100)}%`, maxWidth: 'none', borderRadius: 10, border: '1px solid var(--border)' }}
                  />
                ) : currentPageObj ? (
                  <div className="stack" style={{ gap: 12 }}>
                    <div className="row-between">
                      <h3 style={{ margin: 0, color: 'var(--forest)', fontSize: '1.02em' }}>
                        {currentPageObj.title}
                      </h3>
                      <span className="badge">{activeBook.format}</span>
                    </div>
                    {currentPageObj.arabic && (
                      <div
                        className="arabic-text"
                        style={{
                          background: 'var(--surface-alt)',
                          padding: 12,
                          borderRadius: 10,
                          borderRight: '3px solid var(--gold)',
                        }}
                      >
                        {currentPageObj.arabic}
                      </div>
                    )}
                    {currentPageObj.urdu && (
                      <div>
                        <div className="muted" style={{ fontSize: '0.72em', fontWeight: 700 }}>Urdu</div>
                        <div className="urdu-text">{currentPageObj.urdu}</div>
                      </div>
                    )}
                    {currentPageObj.hindi && (
                      <div>
                        <div className="muted" style={{ fontSize: '0.72em', fontWeight: 700 }}>Hindi</div>
                        <div className="hindi-text" style={{ fontSize: '0.92em' }}>{currentPageObj.hindi}</div>
                      </div>
                    )}
                    <div>
                      <div className="muted" style={{ fontSize: '0.72em', fontWeight: 700 }}>English</div>
                      <div style={{ fontSize: '0.92em' }}>{currentPageObj.english}</div>
                    </div>
                  </div>
                ) : (
                  <div className="empty-state">Owner can upload full PDF or JPEG pages directly from Admin CMS.</div>
                )}
              </div>
            </div>
          )}

          {/* Pagination */}
          <div className="row-between">
            <button
              className="btn btn-outline btn-sm"
              disabled={pageIdx <= 0}
              onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
            >
              <ChevronLeft size={16} /> Previous Page
            </button>
            <button
              className="btn btn-outline btn-sm"
              disabled={pageIdx >= totalPages - 1}
              onClick={() => setPageIdx((p) => Math.min(totalPages - 1, p + 1))}
            >
              Next Page <ChevronRight size={16} />
            </button>
          </div>

          {/* Uniform Reading Timer Card (D-06 fix) */}
          <div className="card card-gold stack" style={{ gap: 8 }}>
            <div className="row-between">
              <div className="row">
                <Award size={18} color="#C89B3C" />
                <strong style={{ fontSize: '0.86rem' }}>Reading Duration Reward</strong>
              </div>
              <span className="badge badge-gold">+{state.settings.pointRules.readingPerRukuOrHadees} pts</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${Math.min(100, Math.round((elapsedSec / minSec) * 100))}%` }} />
            </div>
            <div className="row-between">
              <span className="muted" style={{ fontSize: '0.74rem' }}>
                {alreadyClaimed
                  ? 'Already claimed for this page today.'
                  : timerReady
                  ? `Duration verified (${minSec}s)! Claim your points.`
                  : `Read ${minSec - elapsedSec}s more (uniform ${minSec}s rule)`}
              </span>
              <button
                className="btn btn-primary btn-sm"
                disabled={alreadyClaimed || !timerReady}
                onClick={() => completeBookRead(activeBook, pageNumber)}
              >
                {alreadyClaimed ? 'Claimed ✓' : 'Claim Reading Pts'}
              </button>
            </div>
          </div>
        </div>

        <BottomBannerAd ads={state.settings.ads} unitKey="bannerUnitIdLibrary" />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <ScreenHeader
        title="Digital Books Library"
        subtitle="On-demand PDF & JPEG reader • Low-RAM mode"
        theme={state.theme}
        onBack={onBack}
        onToggleTheme={toggleTheme}
      />

      <div className="screen-body">
        {/* Full Non-Clipped Shelf Tabs (D-05 fix) */}
        <div className="tabs">
          {SHELVES.map((s) => (
            <button
              key={s}
              className={`tab-btn ${shelf === s ? 'active' : ''}`}
              onClick={() => setShelf(s)}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="home-grid">
          {filteredBooks.map((book) => {
            const actualPages = getActualPageCount(book);
            return (
              <button
                key={book.id}
                type="button"
                className="nav-card"
                onClick={() => openBook(book)}
              >
                <div className="row-between" style={{ width: '100%', flexWrap: 'wrap', gap: 4 }}>
                  <div className="nav-card-icon">
                    <BookOpen size={20} />
                  </div>
                  <span className="badge badge-gold">{book.format}</span>
                </div>
                <div className="nav-card-title">{book.title}</div>
                <div className="muted" style={{ fontSize: '0.72rem', fontWeight: 600 }}>
                  {book.shelf} • {actualPages} {actualPages === 1 ? 'page' : 'pages'}
                </div>
                <div className="nav-card-desc">{book.description}</div>
                <span className="badge" style={{ marginTop: 'auto' }}>+{state.settings.pointRules.readingPerRukuOrHadees} pts / read</span>
              </button>
            );
          })}
        </div>

        {filteredBooks.length === 0 && (
          <div className="card empty-state">No books in this shelf yet. Upload PDF or JPEG pages from Admin CMS.</div>
        )}
      </div>

      <BottomBannerAd ads={state.settings.ads} unitKey="bannerUnitIdLibrary" />
    </div>
  );
};
