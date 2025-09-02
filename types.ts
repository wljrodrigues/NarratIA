export interface Chapter {
  title: string;
  content: string;
  imagePrompt: string;
  imageUrl: string;
  isGeneratingImage?: boolean;
}

export interface Book {
  title: string;
  genre: string;
  language: string;
  chapters: Chapter[];
}

export interface GenerationConfig {
    title: string;
    genre: string;
    chapters: number;
    generateImages: boolean;
    storyDescription: string;
    language: string;
}

export interface ChapterOutline {
    chapterTitle: string;
    imagePrompt: string;
}