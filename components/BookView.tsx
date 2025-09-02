import React from 'react';
import type { Book, Chapter } from '../types';
import PageView from './PageView';

interface BookViewProps {
  book: Book;
  currentChapterIndex: number;
  setCurrentChapterIndex: (index: number) => void;
  updateChapter: (index: number, updatedChapter: Chapter) => void;
  regenerateImage: (chapterIndex: number) => void;
}

export default function BookView({ book, currentChapterIndex, setCurrentChapterIndex, updateChapter, regenerateImage }: BookViewProps) {
  const goToPrevious = () => {
    setCurrentChapterIndex(Math.max(0, currentChapterIndex - 1));
  };

  const goToNext = () => {
    setCurrentChapterIndex(Math.min(book.chapters.length - 1, currentChapterIndex + 1));
  };
  
  const currentChapter = book.chapters[currentChapterIndex];

  return (
    <div className="h-full flex flex-col bg-gray-800 rounded-lg shadow-xl overflow-hidden">
      <header className="p-4 border-b border-gray-700">
        <h2 className="text-2xl font-bold text-center text-white">{book.title}</h2>
        <p className="text-center text-sm text-gray-400">{book.genre} • {book.language}</p>
      </header>
      
      <div className="flex-grow overflow-y-auto">
        {currentChapter && (
            <PageView
                chapter={currentChapter}
                chapterIndex={currentChapterIndex}
                updateChapterContent={(content) => {
                    const updatedChapter = { ...currentChapter, content };
                    updateChapter(currentChapterIndex, updatedChapter);
                }}
                regenerateImage={() => regenerateImage(currentChapterIndex)}
            />
        )}
      </div>

      <footer className="p-4 border-t border-gray-700 flex justify-between items-center bg-gray-900/50">
        <button
          onClick={goToPrevious}
          disabled={currentChapterIndex === 0}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-indigo-700 transition-colors"
        >
          Anterior
        </button>
        <span className="text-gray-300">
          Capítulo {currentChapterIndex + 1} de {book.chapters.length}
        </span>
        <button
          onClick={goToNext}
          disabled={currentChapterIndex === book.chapters.length - 1}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-indigo-700 transition-colors"
        >
          Próximo
        </button>
      </footer>
    </div>
  );
}