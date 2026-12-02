import { part1ChaptersA } from './part1_a';
import { part1ChaptersB } from './part1_b';
import { part2ChaptersA } from './part2_a';
import { part2ChaptersB } from './part2_b';
import { part3ChaptersA } from './part3_a';
import { part3ChaptersB } from './part3_b';
import { part4ChaptersA } from './part4_a';
import { part4ChaptersB } from './part4_b';
import { part5ChaptersA } from './part5_a';
import { part5ChaptersB } from './part5_b';
import { part6ChaptersA } from './part6_a';
import { part6ChaptersB } from './part6_b';
import { AUTHORS_NOTE, SETTING_AND_DESIGN, epilogueChapter } from './epilogue';
import type { Chapter, NovelManuscript } from './types';

export type { BookPart, Chapter, NovelManuscript } from './types';

export const NOVEL_MANUSCRIPT: NovelManuscript = {
  title: 'THE DISTANCE BETWEEN SUMMERS',
  subtitle: 'A Novel',
  author: 'By Walusimbi Leon',
  authorsNote: AUTHORS_NOTE,
  settingAndDesign: SETTING_AND_DESIGN,
  parts: [
    {
      id: 'part-1',
      roman: 'Part I',
      title: 'The City of Almosts',
      chapters: [...part1ChaptersA, ...part1ChaptersB],
    },
    {
      id: 'part-2',
      roman: 'Part II',
      title: "Things We Don't Say",
      chapters: [...part2ChaptersA, ...part2ChaptersB],
    },
    {
      id: 'part-3',
      roman: 'Part III',
      title: 'The Architecture of Water',
      chapters: [...part3ChaptersA, ...part3ChaptersB],
    },
    {
      id: 'part-4',
      roman: 'Part IV',
      title: 'The Shape of a Secret',
      chapters: [...part4ChaptersA, ...part4ChaptersB],
    },
    {
      id: 'part-5',
      roman: 'Part V',
      title: 'After the Storm',
      chapters: [...part5ChaptersA, ...part5ChaptersB],
    },
    {
      id: 'part-6',
      roman: 'Part VI',
      title: 'What Love Asks',
      chapters: [...part6ChaptersA, ...part6ChaptersB],
    },
  ],
  epilogue: epilogueChapter,
};

export function countWordsInText(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function countChapterWords(chapter: Chapter): number {
  const heading = chapter.number !== null ? `CHAPTER ${chapter.number} ${chapter.title}` : `${chapter.subtitle ?? ''} ${chapter.title}`;
  return countWordsInText(heading) + chapter.paragraphs.reduce((sum, p) => sum + countWordsInText(p), 0);
}

export function getManuscriptStats(manuscript: NovelManuscript = NOVEL_MANUSCRIPT) {
  const partStats = manuscript.parts.map((part) => {
    const chapterWords = part.chapters.reduce((sum, ch) => sum + countChapterWords(ch), 0);
    const headerWords = countWordsInText(`${part.roman} — ${part.title}`);
    return {
      id: part.id,
      roman: part.roman,
      title: part.title,
      chapterCount: part.chapters.length,
      wordCount: chapterWords + headerWords,
    };
  });

  const frontMatterWords =
    countWordsInText(manuscript.title) +
    countWordsInText(manuscript.subtitle) +
    countWordsInText(manuscript.author) +
    countWordsInText(manuscript.authorsNote) +
    countWordsInText(manuscript.settingAndDesign);

  const epilogueWords = countChapterWords(manuscript.epilogue);
  const totalChapters = manuscript.parts.reduce((sum, p) => sum + p.chapters.length, 0);
  const totalWords =
    frontMatterWords +
    partStats.reduce((sum, p) => sum + p.wordCount, 0) +
    epilogueWords;

  return {
    totalParts: manuscript.parts.length,
    totalChapters,
    frontMatterWords,
    epilogueWords,
    totalWords,
    partStats,
  };
}

export function exportFullManuscriptText(manuscript: NovelManuscript = NOVEL_MANUSCRIPT): string {
  const lines: string[] = [];

  lines.push(manuscript.title);
  lines.push(manuscript.subtitle);
  lines.push('');
  lines.push(manuscript.author);
  lines.push('');
  lines.push('');
  lines.push("AUTHOR'S NOTE");
  lines.push(manuscript.authorsNote);
  lines.push('');
  lines.push('');
  lines.push('CONTENTS');
  lines.push('');

  for (const part of manuscript.parts) {
    lines.push(`${part.roman} — ${part.title}`);
    for (const ch of part.chapters) {
      lines.push(`${ch.number}. ${ch.title}`);
    }
    lines.push('');
  }
  lines.push(`Epilogue — ${manuscript.epilogue.title}`);
  lines.push('');
  lines.push('');
  lines.push('SETTING AND STORY DESIGN');
  lines.push('');
  lines.push(manuscript.settingAndDesign);
  lines.push('');

  for (const part of manuscript.parts) {
    lines.push('');
    lines.push(`${part.roman.toUpperCase()} — ${part.title.toUpperCase()}`);
    lines.push('');
    for (const ch of part.chapters) {
      lines.push('');
      lines.push(`CHAPTER ${ch.number}`);
      lines.push(ch.title);
      lines.push('');
      for (const p of ch.paragraphs) {
        lines.push(p);
        lines.push('');
      }
    }
  }

  lines.push('');
  lines.push('EPILOGUE');
  lines.push(manuscript.epilogue.title);
  lines.push('');
  for (const p of manuscript.epilogue.paragraphs) {
    lines.push(p);
    lines.push('');
  }

  lines.push('');
  lines.push('END OF MANUSCRIPT');

  return lines.join('\n');
}
