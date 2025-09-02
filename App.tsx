import React, { useState, useEffect, useCallback } from 'react';
import { Book, Chapter, GenerationConfig } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import GeneratorForm from './components/GeneratorForm';
import BookView from './components/BookView';
import ExportControls from './components/ExportControls';
import { generateBookOutline, generateChapterText, generateChapterImage } from './services/geminiService';
import { BookOpenIcon } from './components/icons/BookOpenIcon';
import { SparklesIcon } from './components/icons/SparklesIcon';

export default function App() {
  const [book, setBook] = useLocalStorage<Book | null>('narratia-book', null);
  const [isLoading, setIsLoading] = useState(false);
  const [generationProgress, setGenerationProgress] = useState('');
  const [currentChapterIndex, setCurrentChapterIndex] = useState(0);

  const handleGenerateBook = async (config: GenerationConfig) => {
    setIsLoading(true);
    setCurrentChapterIndex(0);
    setGenerationProgress('Iniciando a criação do seu livro...');
    
    try {
      setGenerationProgress('Criando o esboço da história...');
      const outline = await generateBookOutline(
        config.title, 
        config.genre, 
        config.chapters,
        config.storyDescription,
        config.language
      );

      const initialBook: Book = {
        title: config.title,
        genre: config.genre,
        language: config.language,
        chapters: outline.map(item => ({
          title: item.chapterTitle,
          content: '',
          imagePrompt: item.imagePrompt,
          imageUrl: '',
          isGeneratingImage: false,
        })),
      };
      setBook(initialBook);

      for (let i = 0; i < outline.length; i++) {
        setGenerationProgress(`Escrevendo o Capítulo ${i + 1}: ${outline[i].chapterTitle}...`);
        
        const previousChaptersContent = initialBook.chapters.slice(0, i).map((ch, index) => `Capítulo ${index+1}: ${ch.title}\n${ch.content}`).join('\n\n');
        
        const chapterText = await generateChapterText(
          config.title, 
          config.genre, 
          outline[i].chapterTitle,
          previousChaptersContent,
          config.storyDescription,
          config.language
        );

        initialBook.chapters[i].content = chapterText;

        if (config.generateImages) {
            setGenerationProgress(`Gerando imagem para o Capítulo ${i + 1}...`);
            initialBook.chapters[i].isGeneratingImage = true;
            setBook({ ...initialBook }); // Update state to show image loading
            
            const imageUrl = await generateChapterImage(initialBook.chapters[i].imagePrompt);
            initialBook.chapters[i].imageUrl = imageUrl;
            initialBook.chapters[i].isGeneratingImage = false;
        }
        
        setBook({ ...initialBook });
      }

    } catch (error) {
      console.error("Failed to generate book:", error);
      alert(`Ocorreu um erro ao gerar o livro: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setIsLoading(false);
      setGenerationProgress('');
    }
  };

  const updateChapter = (index: number, updatedChapter: Chapter) => {
    if (book) {
      const newChapters = [...book.chapters];
      newChapters[index] = updatedChapter;
      setBook({ ...book, chapters: newChapters });
    }
  };

  const regenerateImage = async (chapterIndex: number) => {
    if (!book || !book.chapters[chapterIndex]) return;

    const chapterToUpdate = { ...book.chapters[chapterIndex], isGeneratingImage: true };
    updateChapter(chapterIndex, chapterToUpdate);
    
    try {
        const newImageUrl = await generateChapterImage(chapterToUpdate.imagePrompt);
        const finalChapter = { ...chapterToUpdate, imageUrl: newImageUrl, isGeneratingImage: false };
        updateChapter(chapterIndex, finalChapter);
    } catch (error) {
        console.error("Failed to regenerate image:", error);
        alert('Falha ao gerar nova imagem.');
        const finalChapter = { ...chapterToUpdate, isGeneratingImage: false }; // Reset loading state on error
        updateChapter(chapterIndex, finalChapter);
    }
  };
  
  const clearBook = () => {
    if (window.confirm("Você tem certeza que quer começar um novo livro? Todo o progresso atual será perdido.")) {
      setBook(null);
      setCurrentChapterIndex(0);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col md:flex-row font-sans">
      <aside className="w-full md:w-1/3 lg:w-1/4 p-6 bg-gray-800 border-r border-gray-700 flex flex-col">
        <header className="mb-8 text-center">
            <div className="flex items-center justify-center gap-2">
                <SparklesIcon className="h-8 w-8 text-indigo-400" />
                <h1 className="text-3xl font-bold text-white">Narrat<span className="text-indigo-400">IA</span></h1>
            </div>
            <p className="text-sm text-gray-400 mt-1">Seu Gerador de Livros com IA</p>
        </header>
        <GeneratorForm onGenerate={handleGenerateBook} isLoading={isLoading} />
        {book && (
          <div className="mt-auto pt-6 space-y-3">
            <ExportControls book={book} />
            <button
              onClick={clearBook}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded transition-colors duration-200"
            >
              Começar Novo Livro
            </button>
          </div>
        )}
      </aside>
      
      <main className="w-full md:w-2/3 lg:w-3/4 p-6 md:p-10 flex-grow">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full">
            <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-indigo-400"></div>
            <p className="mt-4 text-lg text-gray-300">{generationProgress}</p>
          </div>
        ) : book ? (
          <BookView 
            book={book} 
            currentChapterIndex={currentChapterIndex}
            setCurrentChapterIndex={setCurrentChapterIndex}
            updateChapter={updateChapter}
            regenerateImage={regenerateImage}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
            <BookOpenIcon className="h-24 w-24 mb-4" />
            <h2 className="text-2xl font-semibold text-gray-300">Sua aventura literária começa aqui.</h2>
            <p className="mt-2 max-w-md">Use o painel à esquerda para definir o título, gênero e capítulos do seu livro, e deixe a IA tecer sua história.</p>
          </div>
        )}
      </main>
    </div>
  );
}