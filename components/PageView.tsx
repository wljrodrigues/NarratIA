import React, { useState, useEffect, useRef } from 'react';
import type { Chapter } from '../types';
import { PencilIcon } from './icons/PencilIcon';
import { ImageIcon } from './icons/ImageIcon';
import Loader from './Loader';
import { SparklesIcon } from './icons/SparklesIcon';

// Declara a variável global Quill para o TypeScript
declare const Quill: any;

interface PageViewProps {
  chapter: Chapter;
  chapterIndex: number;
  updateChapterContent: (content: string) => void;
  regenerateImage: () => void;
}

export default function PageView({ chapter, chapterIndex, updateChapterContent, regenerateImage }: PageViewProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(chapter.content);
  
  const editorRef = useRef<HTMLDivElement>(null);
  const quillInstanceRef = useRef<any>(null);

  useEffect(() => {
    // Sincroniza o conteúdo do editor se o capítulo mudar
    setEditedContent(chapter.content);
    if (isEditing && quillInstanceRef.current) {
        // Usa a API do Quill para definir o conteúdo, evitando a perda do cursor
        quillInstanceRef.current.clipboard.dangerouslyPasteHTML(0, chapter.content);
    }
  }, [chapter.content]);

  useEffect(() => {
    if (isEditing && editorRef.current) {
      if (!quillInstanceRef.current) {
          const quill = new Quill(editorRef.current, {
            theme: 'snow',
            modules: {
              toolbar: [
                ['bold', 'italic'],
                [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                [{ 'align': [] }]
              ]
            }
          });
          quill.clipboard.dangerouslyPasteHTML(0, editedContent);
          quillInstanceRef.current = quill;
      }
    } else {
        quillInstanceRef.current = null; // Destroi a referência ao sair do modo de edição
    }
    
    // Cleanup
    return () => {
        quillInstanceRef.current = null;
    }
  }, [isEditing, editedContent]);


  const handleSave = () => {
    if (quillInstanceRef.current) {
        updateChapterContent(quillInstanceRef.current.root.innerHTML);
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedContent(chapter.content);
    setIsEditing(false);
  };

  return (
    <div className="p-6 md:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
      <div className="flex flex-col space-y-4">
        <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold text-indigo-300">Capítulo {chapterIndex + 1}: {chapter.title}</h3>
            {!isEditing && (
                <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 text-sm text-indigo-300 hover:text-white bg-gray-700/80 hover:bg-indigo-600/80 px-3 py-1.5 rounded-md transition-colors"
                title="Editar texto"
                >
                    <PencilIcon className="w-4 h-4" />
                    <span>Editar</span>
                </button>
            )}
        </div>
        
        {isEditing ? (
          <div className="flex flex-col space-y-4">
            <div ref={editorRef} />
            <div className="flex items-center justify-end space-x-3">
              <button onClick={handleCancel} className="bg-gray-600 hover:bg-gray-500 text-white font-semibold px-4 py-2 rounded-md text-sm transition-colors">Cancelar</button>
              <button onClick={handleSave} className="bg-green-600 hover:bg-green-500 text-white font-semibold px-4 py-2 rounded-md text-sm transition-colors">Salvar Alterações</button>
            </div>
          </div>
        ) : (
          <div 
            className="prose-view chapter-content" 
            dangerouslySetInnerHTML={{ __html: chapter.content || '<p>Conteúdo do capítulo aparece aqui...</p>' }} 
          />
        )}
      </div>
      
      <div className="relative aspect-[3/4] bg-gray-700 rounded-lg overflow-hidden flex items-center justify-center">
        {chapter.isGeneratingImage ? (
          <div className="flex flex-col items-center text-gray-400">
            <Loader />
            <span className="mt-2 text-sm">Gerando imagem...</span>
          </div>
        ) : chapter.imageUrl ? (
          <>
            <img src={chapter.imageUrl} alt={chapter.title} className="w-full h-full object-cover" />
            <button 
                onClick={regenerateImage}
                className="absolute bottom-2 right-2 bg-black/50 backdrop-blur-sm text-white p-2 rounded-full hover:bg-indigo-600/80 transition-all duration-200"
                title="Gerar nova imagem"
            >
                <ImageIcon className="w-5 h-5"/>
            </button>
          </>
        ) : (
          <div className="text-center text-gray-500 p-4 flex flex-col items-center gap-4">
            <ImageIcon className="w-16 h-16 mx-auto" />
            <p>Nenhuma imagem gerada para este capítulo.</p>
            <button
                onClick={regenerateImage}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-md transition-colors"
            >
                <SparklesIcon className="w-5 h-5" />
                Gerar Imagem
            </button>
          </div>
        )}
      </div>
    </div>
  );
}