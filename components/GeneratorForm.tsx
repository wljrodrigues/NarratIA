import React, { useState } from 'react';
import type { GenerationConfig } from '../types';
import { GENRES, MAX_CHAPTERS, LANGUAGES } from '../constants';

interface GeneratorFormProps {
  onGenerate: (config: GenerationConfig) => void;
  isLoading: boolean;
}

export default function GeneratorForm({ onGenerate, isLoading }: GeneratorFormProps) {
  const [title, setTitle] = useState('');
  const [storyDescription, setStoryDescription] = useState('');
  const [genre, setGenre] = useState(GENRES[0]);
  const [language, setLanguage] = useState(LANGUAGES[0].name);
  const [chapters, setChapters] = useState(5);
  const [generateImages, setGenerateImages] = useState(true);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim() === '') {
        alert('Por favor, insira um título para o livro.');
        return;
    }
    onGenerate({ title, genre, chapters, generateImages, storyDescription, language });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 flex-grow flex flex-col">
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-300">
          Título do Livro
        </label>
        <input
          type="text"
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          placeholder="Ex: As Crônicas de Nebulosa"
          disabled={isLoading}
        />
      </div>
      
      <div>
        <label htmlFor="storyDescription" className="block text-sm font-medium text-gray-300">
          Descreva sua história
        </label>
        <textarea
          id="storyDescription"
          value={storyDescription}
          onChange={(e) => setStoryDescription(e.target.value)}
          rows={3}
          className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 resize-y"
          placeholder="Ex: Uma breve sinopse ou ideia principal para a história..."
          disabled={isLoading}
        />
      </div>

      <div>
        <label htmlFor="genre" className="block text-sm font-medium text-gray-300">
          Gênero
        </label>
        <select
          id="genre"
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
          className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          disabled={isLoading}
        >
          {GENRES.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </div>
      
      <div>
        <label htmlFor="language" className="block text-sm font-medium text-gray-300">
          Idioma
        </label>
        <select
          id="language"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          disabled={isLoading}
        >
          {LANGUAGES.map((lang) => (
            <option key={lang.key} value={lang.name}>
              {lang.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="chapters" className="block text-sm font-medium text-gray-300">
          Número de Capítulos ({chapters})
        </label>
        <input
          type="range"
          id="chapters"
          min="1"
          max={MAX_CHAPTERS}
          value={chapters}
          onChange={(e) => setChapters(parseInt(e.target.value, 10))}
          className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          disabled={isLoading}
        />
      </div>
      
      <div className="flex items-center">
        <input
          id="generate-images"
          type="checkbox"
          checked={generateImages}
          onChange={(e) => setGenerateImages(e.target.checked)}
          className="h-4 w-4 text-indigo-600 bg-gray-700 border-gray-600 rounded focus:ring-indigo-500"
          disabled={isLoading}
        />
        <label htmlFor="generate-images" className="ml-2 block text-sm text-gray-300">
          Gerar imagens para os capítulos?
        </label>
      </div>

      <div className="pt-4 flex-grow flex items-end">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? 'Gerando...' : 'Criar Livro'}
        </button>
      </div>
    </form>
  );
}