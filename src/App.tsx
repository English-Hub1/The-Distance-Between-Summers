import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import {
  NOVEL_MANUSCRIPT,
  countChapterWords,
  exportFullManuscriptText,
  getManuscriptStats,
  type Chapter,
} from './manuscript';

type ViewMode = 'reader' | 'contents' | 'wordcount' | 'design';
type FontSize = 'sm' | 'md' | 'lg';

interface FlatChapterEntry {
  key: string;
  partId: string;
  partRoman: string;
  partTitle: string;
  chapter: Chapter;
  wordCount: number;
}

function renderFormattedParagraph(text: string): React.ReactNode {
  const parts = text.split(/(\*[^*\n]+\*)/g);
  return parts.map((segment, idx) => {
    if (segment.startsWith('*') && segment.endsWith('*') && segment.length > 2) {
      return (
        <em key={idx} className="italic">
          {segment.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{segment}</React.Fragment>;
  });
}

export default function App() {
  const [view, setView] = useState<ViewMode>('reader');
  const [activeKey, setActiveKey] = useState<string>('ch-1');
  const [fontSize, setFontSize] = useState<FontSize>('md');
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [mobileTocOpen, setMobileTocOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [scrollProgress, setScrollProgress] = useState<number>(0);

  const stats = useMemo(() => getManuscriptStats(NOVEL_MANUSCRIPT), []);

  const allEntries: FlatChapterEntry[] = useMemo(() => {
    const entries: FlatChapterEntry[] = [];
    for (const part of NOVEL_MANUSCRIPT.parts) {
      for (const ch of part.chapters) {
        entries.push({
          key: `ch-${ch.number}`,
          partId: part.id,
          partRoman: part.roman,
          partTitle: part.title,
          chapter: ch,
          wordCount: countChapterWords(ch),
        });
      }
    }
    entries.push({
      key: 'epilogue',
      partId: 'epilogue',
      partRoman: 'Epilogue',
      partTitle: NOVEL_MANUSCRIPT.epilogue.title,
      chapter: NOVEL_MANUSCRIPT.epilogue,
      wordCount: countChapterWords(NOVEL_MANUSCRIPT.epilogue),
    });
    return entries;
  }, []);

  const activeIndex = useMemo(() => {
    const idx = allEntries.findIndex((e) => e.key === activeKey);
    return idx >= 0 ? idx : 0;
  }, [allEntries, activeKey]);

  const activeEntry = allEntries[activeIndex];
  const prevEntry = activeIndex > 0 ? allEntries[activeIndex - 1] : null;
  const nextEntry = activeIndex < allEntries.length - 1 ? allEntries[activeIndex + 1] : null;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const hits: { entry: FlatChapterEntry; snippet: string }[] = [];
    for (const entry of allEntries) {
      const titleMatch = entry.chapter.title.toLowerCase().includes(q);
      const paraMatch = entry.chapter.paragraphs.find((p) => p.toLowerCase().includes(q));
      if (titleMatch || paraMatch) {
        hits.push({
          entry,
          snippet: paraMatch ?? entry.chapter.paragraphs[0] ?? '',
        });
      }
    }
    return hits;
  }, [allEntries, searchQuery]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    const handleScroll = () => {
      const doc = document.documentElement;
      const scrollTop = doc.scrollTop || document.body.scrollTop;
      const maxScroll = doc.scrollHeight - doc.clientHeight;
      if (maxScroll <= 0) {
        setScrollProgress(0);
      } else {
        setScrollProgress(Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100)));
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activeKey, view]);

  const selectChapter = (key: string) => {
    setActiveKey(key);
    setView('reader');
    setMobileTocOpen(false);
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadTxt = () => {
    const text = exportFullManuscriptText(NOVEL_MANUSCRIPT);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'The_Distance_Between_Summers_Expanded.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const proseSizeClass =
    fontSize === 'sm'
      ? 'text-[16px] leading-[1.75]'
      : fontSize === 'lg'
        ? 'text-[20px] leading-[1.85]'
        : 'text-[18px] leading-[1.8]';

  const readMinutes = Math.max(1, Math.round(activeEntry.wordCount / 240));

  return (
    <div className="min-h-screen bg-[#FBF9F5] dark:bg-[#161412] text-[#1C1917] dark:text-[#E7E5E4] font-sans transition-colors duration-200">
      {/* Subtle reading progress hairline */}
      {view === 'reader' && (
        <div
          aria-hidden="true"
          className="fixed top-0 left-0 right-0 h-[2px] z-50 bg-transparent pointer-events-none"
        >
          <div
            className="h-full bg-[#14532D] dark:bg-[#6EE7B7] transition-[width] duration-150"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      )}

      {/* Strict 3-zone Top Bar */}
      <header className="sticky top-0 z-40 border-b border-stone-200 dark:border-stone-800 bg-[#FBF9F5]/95 dark:bg-[#161412]/95 backdrop-blur-sm">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => {
              setView('reader');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100 whitespace-nowrap shrink-0 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
          >
            The Distance Between Summers
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600 dark:text-stone-400">
            <button
              type="button"
              onClick={() => setView('reader')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                view === 'reader'
                  ? 'text-stone-900 dark:text-stone-100 border-b border-stone-900 dark:border-stone-100'
                  : 'hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              Read Novel
            </button>
            <button
              type="button"
              onClick={() => setView('contents')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                view === 'contents'
                  ? 'text-stone-900 dark:text-stone-100 border-b border-stone-900 dark:border-stone-100'
                  : 'hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              Contents
            </button>
            <button
              type="button"
              onClick={() => setView('wordcount')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                view === 'wordcount'
                  ? 'text-stone-900 dark:text-stone-100 border-b border-stone-900 dark:border-stone-100'
                  : 'hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              Word Count
            </button>
            <button
              type="button"
              onClick={() => setView('design')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                view === 'design'
                  ? 'text-stone-900 dark:text-stone-100 border-b border-stone-900 dark:border-stone-100'
                  : 'hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              Story Design
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#FBF9F5] bg-[#14532D] hover:bg-[#166534] dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download Manuscript</span>
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Utility Strip below header */}
      <div className="border-b border-stone-200 dark:border-stone-800 bg-[#F3EFE6]/70 dark:bg-[#1E1B18]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3 text-stone-600 dark:text-stone-400">
            {view === 'reader' && (
              <button
                type="button"
                onClick={() => setMobileTocOpen((v) => !v)}
                className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-200/60 dark:hover:bg-stone-800 cursor-pointer"
                aria-label="Toggle chapters"
              >
                {mobileTocOpen ? <X className="w-3.5 h-3.5" /> : <Menu className="w-3.5 h-3.5" />}
                <span>Chapters</span>
              </button>
            )}
            <span className="font-medium text-stone-800 dark:text-stone-200">
              By Walusimbi Leon
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {stats.totalWords.toLocaleString()} words
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {stats.totalParts} parts, {stats.totalChapters} chapters + Epilogue
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Mobile view switcher */}
            <div className="flex md:hidden items-center gap-1 bg-stone-200/70 dark:bg-stone-800 p-0.5 rounded">
              {(['reader', 'contents', 'wordcount', 'design'] as ViewMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setView(mode)}
                  className={`px-2 py-1 rounded text-[11px] font-medium capitalize cursor-pointer ${
                    view === mode
                      ? 'bg-[#FBF9F5] dark:bg-stone-900 text-stone-900 dark:text-stone-100'
                      : 'text-stone-600 dark:text-stone-400'
                  }`}
                >
                  {mode === 'wordcount' ? 'Words' : mode === 'design' ? 'Design' : mode}
                </button>
              ))}
            </div>

            {/* Search bar */}
            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search manuscript..."
                aria-label="Search manuscript"
                className="pl-8 pr-3 py-1.5 w-44 sm:w-56 text-xs bg-[#FBF9F5] dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded text-stone-800 dark:text-stone-200 placeholder:text-stone-400 focus:outline-none focus:border-[#14532D] dark:focus:border-stone-400"
              />
            </div>

            {/* Font size selector */}
            <div
              className="inline-flex items-center gap-0.5 p-0.5 rounded border border-stone-300 dark:border-stone-700 bg-[#FBF9F5] dark:bg-stone-900"
              role="group"
              aria-label="Reading text size"
            >
              {(['sm', 'md', 'lg'] as FontSize[]).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setFontSize(sz)}
                  className={`px-2 py-1 rounded text-[11px] font-medium uppercase cursor-pointer transition-colors ${
                    fontSize === sz
                      ? 'bg-stone-900 text-[#FBF9F5] dark:bg-stone-100 dark:text-stone-900'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>

            {/* Paper / Evening ink theme toggle */}
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-stone-300 dark:border-stone-700 bg-[#FBF9F5] dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100 cursor-pointer whitespace-nowrap"
              aria-label={darkMode ? 'Switch to archival paper mode' : 'Switch to evening reading mode'}
            >
              {darkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Paper</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Evening</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Search overlay panel when user types a query */}
      {searchQuery.trim().length > 0 && (
        <div className="max-w-[1400px] mx-auto px-4 sm:px-8 pt-6">
          <div className="border border-stone-200 dark:border-stone-800 bg-[#F3EFE6]/80 dark:bg-[#1E1B18] rounded-lg p-5">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-stone-200 dark:border-stone-800">
              <p className="text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
                Search Results for “{searchQuery.trim()}” ·{' '}
                <span className="font-mono tabular-nums">{searchResults.length} chapters matched</span>
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 cursor-pointer"
              >
                Clear
              </button>
            </div>
            {searchResults.length === 0 ? (
              <p className="py-4 text-sm text-stone-600 dark:text-stone-400">
                No matching passages found in the manuscript.
              </p>
            ) : (
              <div className="divide-y divide-stone-200 dark:divide-stone-800 max-h-80 overflow-y-auto">
                {searchResults.map(({ entry, snippet }) => (
                  <button
                    key={entry.key}
                    type="button"
                    onClick={() => selectChapter(entry.key)}
                    className="w-full text-left py-3 px-2 hover:bg-stone-200/50 dark:hover:bg-stone-800/50 transition-colors cursor-pointer"
                  >
                    <div className="text-xs text-stone-500 dark:text-stone-400 mb-1">
                      {entry.partRoman} ·{' '}
                      {entry.chapter.number !== null
                        ? `Chapter ${entry.chapter.number}`
                        : 'Epilogue'}{' '}
                      · <span className="font-medium text-stone-800 dark:text-stone-200">{entry.chapter.title}</span>
                    </div>
                    <p className="font-serif text-sm text-stone-700 dark:text-stone-300 line-clamp-2">
                      {snippet}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      {view === 'reader' && (
        <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-[290px_1fr] gap-10 lg:gap-16 items-start">
          {/* Table of Contents Rail */}
          <aside
            className={`${
              mobileTocOpen ? 'block' : 'hidden'
            } lg:block lg:sticky lg:top-24 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto pr-2 border-b lg:border-b-0 lg:border-r border-stone-200 dark:border-stone-800 pb-6 lg:pb-0`}
          >
            <div className="mb-5">
              <p className="text-[11px] uppercase tracking-widest text-stone-500 dark:text-stone-400 font-medium">
                Table of Contents
              </p>
            </div>

            <div className="space-y-6">
              {NOVEL_MANUSCRIPT.parts.map((part) => (
                <div key={part.id}>
                  <p className="text-xs font-semibold text-stone-800 dark:text-stone-200 mb-2">
                    {part.roman} — {part.title}
                  </p>
                  <ul className="space-y-1">
                    {part.chapters.map((ch) => {
                      const key = `ch-${ch.number}`;
                      const active = key === activeKey;
                      const words = countChapterWords(ch);
                      return (
                        <li key={key}>
                          <button
                            type="button"
                            onClick={() => selectChapter(key)}
                            className={`w-full text-left px-2.5 py-1.5 rounded text-xs transition-colors flex items-baseline justify-between gap-2 cursor-pointer ${
                              active
                                ? 'bg-[#14532D] text-[#FBF9F5] dark:bg-stone-100 dark:text-stone-900 font-medium'
                                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-200/50 dark:hover:bg-stone-800/50'
                            }`}
                          >
                            <span className="truncate">
                              {ch.number}. {ch.title}
                            </span>
                            <span
                              className={`font-mono tabular-nums text-[10px] shrink-0 ${
                                active ? 'opacity-85' : 'text-stone-400 dark:text-stone-500'
                              }`}
                            >
                              {words.toLocaleString()}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}

              <div className="pt-2 border-t border-stone-200 dark:border-stone-800">
                <button
                  type="button"
                  onClick={() => selectChapter('epilogue')}
                  className={`w-full text-left px-2.5 py-1.5 rounded text-xs transition-colors flex items-baseline justify-between gap-2 cursor-pointer ${
                    activeKey === 'epilogue'
                      ? 'bg-[#14532D] text-[#FBF9F5] dark:bg-stone-100 dark:text-stone-900 font-medium'
                      : 'text-stone-700 dark:text-stone-300 hover:bg-stone-200/50 dark:hover:bg-stone-800/50 font-medium'
                  }`}
                >
                  <span className="truncate">Epilogue — {NOVEL_MANUSCRIPT.epilogue.title}</span>
                  <span className="font-mono tabular-nums text-[10px] shrink-0 opacity-80">
                    {stats.epilogueWords.toLocaleString()}
                  </span>
                </button>
              </div>
            </div>
          </aside>

          {/* Editorial Reading Column */}
          <main className="min-w-0">
            <article className="max-w-2xl mx-auto">
              <div className="mb-8 pb-6 border-b border-stone-200 dark:border-stone-800">
                <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400 mb-3">
                  <span>{activeEntry.partRoman}</span>
                  {activeEntry.chapter.number !== null && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{activeEntry.partTitle}</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {activeEntry.wordCount.toLocaleString()} words
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{readMinutes} min read</span>
                </div>

                {activeEntry.chapter.number !== null ? (
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#14532D] dark:text-[#6EE7B7] mb-2">
                    Chapter {activeEntry.chapter.number}
                  </p>
                ) : (
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#14532D] dark:text-[#6EE7B7] mb-2">
                    Epilogue
                  </p>
                )}

                <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-tight text-stone-900 dark:text-stone-100 [text-wrap:balance]">
                  {activeEntry.chapter.title}
                </h1>
              </div>

              <div className={`font-serif space-y-6 text-stone-800 dark:text-stone-200 ${proseSizeClass}`}>
                {activeEntry.chapter.paragraphs.map((paragraph, idx) => (
                  <p key={idx} className={idx === 0 ? 'prose-dropcap' : undefined}>
                    {renderFormattedParagraph(paragraph)}
                  </p>
                ))}
              </div>

              {/* Chapter Footer Navigation */}
              <nav
                aria-label="Chapter navigation"
                className="mt-14 pt-8 border-t border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4"
              >
                {prevEntry ? (
                  <button
                    type="button"
                    onClick={() => selectChapter(prevEntry.key)}
                    className="group flex items-center gap-3 text-left p-3 rounded border border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4 text-stone-500 shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <span className="block text-[11px] uppercase tracking-wider text-stone-500 dark:text-stone-400">
                        Previous
                      </span>
                      <span className="block text-sm font-medium text-stone-900 dark:text-stone-100 truncate">
                        {prevEntry.chapter.number !== null
                          ? `${prevEntry.chapter.number}. ${prevEntry.chapter.title}`
                          : prevEntry.chapter.title}
                      </span>
                    </div>
                  </button>
                ) : (
                  <div />
                )}

                {nextEntry ? (
                  <button
                    type="button"
                    onClick={() => selectChapter(nextEntry.key)}
                    className="group flex items-center justify-end gap-3 text-right p-3 rounded border border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <span className="block text-[11px] uppercase tracking-wider text-stone-500 dark:text-stone-400">
                        Next
                      </span>
                      <span className="block text-sm font-medium text-stone-900 dark:text-stone-100 truncate">
                        {nextEntry.chapter.number !== null
                          ? `${nextEntry.chapter.number}. ${nextEntry.chapter.title}`
                          : `Epilogue: ${nextEntry.chapter.title}`}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-stone-500 shrink-0" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleDownloadTxt}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-medium text-[#FBF9F5] bg-[#14532D] hover:bg-[#166534] dark:bg-stone-100 dark:text-stone-900 rounded cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Export Full Expanded Manuscript</span>
                  </button>
                )}
              </nav>
            </article>
          </main>
        </div>
      )}

      {view === 'contents' && (
        <main className="max-w-5xl mx-auto px-4 sm:px-8 py-12">
          <div className="mb-10 pb-6 border-b border-stone-200 dark:border-stone-800">
            <p className="text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400 mb-2">
              Complete Expanded Edition · {stats.totalParts} Parts · {stats.totalChapters} Chapters + Epilogue
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-medium text-stone-900 dark:text-stone-100">
              Table of Contents
            </h1>
          </div>

          <div className="space-y-12">
            {NOVEL_MANUSCRIPT.parts.map((part) => (
              <section key={part.id} className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-stone-200 dark:border-stone-800">
                  <h2 className="font-display text-2xl sm:text-3xl font-medium text-stone-900 dark:text-stone-100">
                    {part.roman} — {part.title}
                  </h2>
                  <span className="font-mono text-xs tabular-nums text-stone-500 dark:text-stone-400">
                    {part.chapters.length} chapters ·{' '}
                    {part.chapters
                      .reduce((s, c) => s + countChapterWords(c), 0)
                      .toLocaleString()}{' '}
                    words
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {part.chapters.map((ch) => {
                    const words = countChapterWords(ch);
                    return (
                      <button
                        key={ch.number}
                        type="button"
                        onClick={() => selectChapter(`ch-${ch.number}`)}
                        className="text-left p-4 rounded border border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600 bg-[#F3EFE6]/45 dark:bg-[#1E1B18] transition-colors cursor-pointer"
                      >
                        <div className="flex items-baseline justify-between gap-2 mb-1.5">
                          <span className="font-mono text-xs text-[#14532D] dark:text-[#6EE7B7]">
                            Chapter {ch.number}
                          </span>
                          <span className="font-mono text-xs tabular-nums text-stone-500 dark:text-stone-400">
                            {words.toLocaleString()} words
                          </span>
                        </div>
                        <h3 className="font-display text-xl font-medium text-stone-900 dark:text-stone-100 mb-2">
                          {ch.title}
                        </h3>
                        <p className="font-serif text-xs text-stone-600 dark:text-stone-400 line-clamp-2 leading-relaxed">
                          {ch.paragraphs[0]}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}

            <section className="pt-4">
              <button
                type="button"
                onClick={() => selectChapter('epilogue')}
                className="w-full text-left p-5 rounded border border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600 bg-[#F3EFE6]/60 dark:bg-[#1E1B18] transition-colors cursor-pointer"
              >
                <div className="flex items-baseline justify-between gap-2 mb-1.5">
                  <span className="font-mono text-xs text-[#14532D] dark:text-[#6EE7B7]">
                    Epilogue
                  </span>
                  <span className="font-mono text-xs tabular-nums text-stone-500 dark:text-stone-400">
                    {stats.epilogueWords.toLocaleString()} words
                  </span>
                </div>
                <h3 className="font-display text-2xl font-medium text-stone-900 dark:text-stone-100 mb-2">
                  {NOVEL_MANUSCRIPT.epilogue.title}
                </h3>
                <p className="font-serif text-sm text-stone-600 dark:text-stone-400 line-clamp-2 leading-relaxed">
                  {NOVEL_MANUSCRIPT.epilogue.paragraphs[0]}
                </p>
              </button>
            </section>
          </div>
        </main>
      )}

      {view === 'wordcount' && (
        <main className="max-w-4xl mx-auto px-4 sm:px-8 py-12">
          <div className="mb-10 pb-6 border-b border-stone-200 dark:border-stone-800">
            <p className="text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400 mb-2">
              Manuscript Audit · Full-Length Novel Edition
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-medium text-stone-900 dark:text-stone-100">
              Word Count Breakdown
            </h1>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
            <div className="p-4 rounded border border-stone-200 dark:border-stone-800 bg-[#F3EFE6]/50 dark:bg-[#1E1B18]">
              <p className="text-xs text-stone-500 dark:text-stone-400 mb-1">Total Words</p>
              <p className="font-mono text-2xl font-medium tabular-nums text-[#14532D] dark:text-[#6EE7B7]">
                {stats.totalWords.toLocaleString()}
              </p>
            </div>
            <div className="p-4 rounded border border-stone-200 dark:border-stone-800 bg-[#F3EFE6]/50 dark:bg-[#1E1B18]">
              <p className="text-xs text-stone-500 dark:text-stone-400 mb-1">Parts</p>
              <p className="font-mono text-2xl font-medium tabular-nums text-stone-900 dark:text-stone-100">
                {stats.totalParts}
              </p>
            </div>
            <div className="p-4 rounded border border-stone-200 dark:border-stone-800 bg-[#F3EFE6]/50 dark:bg-[#1E1B18]">
              <p className="text-xs text-stone-500 dark:text-stone-400 mb-1">Chapters</p>
              <p className="font-mono text-2xl font-medium tabular-nums text-stone-900 dark:text-stone-100">
                {stats.totalChapters} + 1
              </p>
            </div>
            <div className="p-4 rounded border border-stone-200 dark:border-stone-800 bg-[#F3EFE6]/50 dark:bg-[#1E1B18]">
              <p className="text-xs text-stone-500 dark:text-stone-400 mb-1">Est. Reading Time</p>
              <p className="font-mono text-2xl font-medium tabular-nums text-stone-900 dark:text-stone-100">
                {Math.round(stats.totalWords / 14400)} hrs
              </p>
            </div>
          </div>

          <div className="border border-stone-200 dark:border-stone-800 rounded overflow-hidden">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-[#F3EFE6] dark:bg-[#1E1B18] border-b border-stone-200 dark:border-stone-800 text-xs uppercase tracking-wider text-stone-500 dark:text-stone-400">
                <tr>
                  <th className="py-3 px-4 font-medium">Section</th>
                  <th className="py-3 px-4 font-medium">Title</th>
                  <th className="py-3 px-4 font-medium text-right">Chapters</th>
                  <th className="py-3 px-4 font-medium text-right">Words</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
                <tr>
                  <td className="py-3 px-4 text-stone-500 dark:text-stone-400">Front Matter</td>
                  <td className="py-3 px-4 font-medium">Title, Author&apos;s Note &amp; Story Design</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">—</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">
                    {stats.frontMatterWords.toLocaleString()}
                  </td>
                </tr>
                {stats.partStats.map((part) => (
                  <tr key={part.id} className="hover:bg-stone-200/30 dark:hover:bg-stone-800/30">
                    <td className="py-3 px-4 font-medium text-[#14532D] dark:text-[#6EE7B7]">
                      {part.roman}
                    </td>
                    <td className="py-3 px-4 font-medium">{part.title}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      {part.chapterCount}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      {part.wordCount.toLocaleString()}
                    </td>
                  </tr>
                ))}
                <tr>
                  <td className="py-3 px-4 font-medium text-[#14532D] dark:text-[#6EE7B7]">
                    Epilogue
                  </td>
                  <td className="py-3 px-4 font-medium">{NOVEL_MANUSCRIPT.epilogue.title}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">1</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">
                    {stats.epilogueWords.toLocaleString()}
                  </td>
                </tr>
              </tbody>
              <tfoot className="bg-[#F3EFE6] dark:bg-[#1E1B18] border-t border-stone-300 dark:border-stone-700 font-semibold">
                <tr>
                  <td className="py-3.5 px-4" colSpan={2}>
                    Complete Novel Total
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                    {stats.totalChapters} + 1
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#14532D] dark:text-[#6EE7B7]">
                    {stats.totalWords.toLocaleString()}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </main>
      )}

      {view === 'design' && (
        <main className="max-w-2xl mx-auto px-4 sm:px-8 py-12">
          <div className="mb-8 pb-6 border-b border-stone-200 dark:border-stone-800">
            <p className="text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400 mb-2">
              Walusimbi Leon · Novel Architecture
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-medium text-stone-900 dark:text-stone-100">
              Setting &amp; Story Design
            </h1>
          </div>

          <div className="space-y-8 font-serif text-stone-800 dark:text-stone-200 leading-[1.8] text-[17px]">
            <section>
              <h2 className="font-sans text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400 mb-2">
                Author&apos;s Note
              </h2>
              <p>{NOVEL_MANUSCRIPT.authorsNote}</p>
            </section>

            <section className="pt-6 border-t border-stone-200 dark:border-stone-800">
              <h2 className="font-sans text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400 mb-2">
                Setting and Story Design
              </h2>
              <p>{NOVEL_MANUSCRIPT.settingAndDesign}</p>
            </section>

            <div className="pt-6 border-t border-stone-200 dark:border-stone-800 flex items-center gap-4">
              <button
                type="button"
                onClick={() => selectChapter('ch-1')}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-sans font-medium text-[#FBF9F5] bg-[#14532D] hover:bg-[#166534] dark:bg-stone-100 dark:text-stone-900 rounded cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Begin Chapter 1</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadTxt}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-sans font-medium border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-200/50 dark:hover:bg-stone-800 rounded cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Download Full .txt</span>
              </button>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
