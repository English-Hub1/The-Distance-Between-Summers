export interface Chapter {
  number: number | null;
  title: string;
  subtitle?: string;
  paragraphs: string[];
}

export interface BookPart {
  id: string;
  roman: string;
  title: string;
  epigraph?: string;
  chapters: Chapter[];
}

export interface NovelManuscript {
  title: string;
  subtitle: string;
  author: string;
  authorsNote: string;
  settingAndDesign: string;
  parts: BookPart[];
  epilogue: Chapter;
}
