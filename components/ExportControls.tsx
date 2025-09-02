import React, { useState } from 'react';
import type { Book } from '../types';
import { exportAsHtml, exportAsPdf } from '../services/exportService';
import { DownloadIcon } from './icons/DownloadIcon';

interface ExportControlsProps {
  book: Book | null;
}

export default function ExportControls({ book }: ExportControlsProps) {
  const [isExporting, setIsExporting] = useState<string | null>(null);

  const handleExport = async (type: 'pdf' | 'html') => {
    if (!book || isExporting) return;

    setIsExporting(type);
    try {
      if (type === 'pdf') {
        await exportAsPdf(book);
      } else {
        exportAsHtml(book);
      }
    } catch (error) {
      console.error(`Failed to export as ${type}:`, error);
      alert(`Ocorreu um erro ao exportar para ${type.toUpperCase()}. Verifique o console para mais detalhes.`);
    } finally {
      setIsExporting(null);
    }
  };

  if (!book) return null;

  const baseButtonClasses = "w-full flex justify-center items-center gap-2 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white transition-colors duration-200 disabled:bg-gray-500 disabled:cursor-wait";

  return (
    <div className="flex flex-col sm:flex-row gap-2">
      <button 
        onClick={() => handleExport('pdf')} 
        disabled={!!isExporting}
        className={`${baseButtonClasses} bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500`}
      >
        <DownloadIcon className="w-4 h-4" />
        {isExporting === 'pdf' ? 'Exportando...' : 'Exportar PDF'}
      </button>
      <button 
        onClick={() => handleExport('html')} 
        disabled={!!isExporting}
        className={`${baseButtonClasses} bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500`}
      >
        <DownloadIcon className="w-4 h-4" />
        {isExporting === 'html' ? 'Exportando...' : 'Exportar HTML'}
      </button>
    </div>
  );
}