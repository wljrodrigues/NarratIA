import type { Book } from '../types';

// Declara a função global `html2pdf` que é carregada via CDN.
declare const html2pdf: any;

/**
 * Gera uma string HTML completa para o livro, incluindo estilos.
 * @param book O objeto do livro a ser convertido.
 * @returns Uma string contendo o documento HTML.
 */
function getBookHtml(book: Book): string {
  const styles = `
    <style>
      body {
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        line-height: 1.6;
        background-color: #111827;
        color: #d1d5db;
        margin: 0;
        padding: 2rem;
      }
      .page-break {
        page-break-before: always;
      }
      .cover {
        text-align: center;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        min-height: 80vh;
      }
      .toc-title, .chapter-title {
        color: #c4b5fd;
        border-bottom: 1px solid #4f46e5;
        padding-bottom: 0.5rem;
      }
      .toc ul {
        list-style-type: none;
        padding: 0;
      }
      .toc li {
        margin: 0.5rem 0;
      }
      .toc a {
        text-decoration: none;
        color: #a5b4fc;
        font-size: 1.1rem;
      }
      .toc a:hover {
        text-decoration: underline;
      }
      .chapter-content {
        text-align: justify;
      }
      .chapter-content p, .chapter-content ol, .chapter-content ul { margin-bottom: 1em; }
      .chapter-content ol, .chapter-content ul { padding-left: 1.5em; }
      .chapter-content li { margin-bottom: 0.5em; }
      .chapter-content strong { color: #e5e7eb; }
      .chapter-content em { font-style: italic; }
      .chapter-content .ql-align-center { text-align: center; }
      .chapter-content .ql-align-right { text-align: right; }
      .chapter-content .ql-align-justify { text-align: justify; }

      .chapter-image {
        max-width: 100%;
        height: auto;
        display: block;
        margin: 2rem auto;
        border-radius: 0.5rem;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.4), 0 4px 6px -2px rgba(0, 0, 0, 0.2);
      }
      h1, h2 { color: #e5e7eb; }
      h1 { font-size: 3rem; margin-bottom: 0.5rem; }
      h2 { font-size: 2rem; }
      p.genre-lang { font-style: italic; color: #9ca3af; }
    </style>
  `;

  const cover = `
    <div class="cover">
      <h1>${book.title}</h1>
      <p class="genre-lang">${book.genre} &bull; ${book.language}</p>
    </div>
  `;

  const toc = `
    <div class="toc page-break">
      <h2 class="toc-title">Sumário</h2>
      <ul>
        ${book.chapters.map((chapter, index) => `
          <li>
            <a href="#chapter-${index + 1}">Capítulo ${index + 1}: ${chapter.title}</a>
          </li>
        `).join('')}
      </ul>
    </div>
  `;

  const chaptersHtml = book.chapters.map((chapter, index) => `
    <div class="page-break" id="chapter-${index + 1}">
      <h2 class="chapter-title">Capítulo ${index + 1}: ${chapter.title}</h2>
      ${chapter.imageUrl ? `<img src="${chapter.imageUrl}" alt="${chapter.title}" class="chapter-image">` : ''}
      <div class="chapter-content">${chapter.content}</div>
    </div>
  `).join('');

  return `
    <!DOCTYPE html>
    <html lang="pt-br">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${book.title}</title>
        ${styles}
      </head>
      <body>
        ${cover}
        ${toc}
        ${chaptersHtml}
      </body>
    </html>
  `;
}

/**
 * Gera e baixa o livro como um arquivo HTML.
 * @param book O objeto do livro.
 */
export const exportAsHtml = (book: Book): void => {
  const htmlContent = getBookHtml(book);
  const blob = new Blob([htmlContent], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${book.title.replace(/\s+/g, '_')}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

/**
 * Gera e baixa o livro como um arquivo PDF.
 * @param book O objeto do livro.
 * @returns Uma promessa que resolve quando a exportação é concluída.
 */
export const exportAsPdf = (book: Book): Promise<void> => {
    return new Promise((resolve, reject) => {
        try {
            const element = getBookHtml(book);
            const filename = `${book.title.replace(/\s+/g, '_')}.pdf`;
    
            const opt = {
              margin: [0.5, 0.5, 0.5, 0.5],
              filename: filename,
              image: { type: 'jpeg', quality: 0.95 },
              html2canvas: { 
                scale: 2, 
                useCORS: true,
                backgroundColor: '#111827',
                logging: false,
              },
              jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' },
              pagebreak: { mode: ['css', 'legacy'] }
            };
            
            html2pdf().set(opt).from(element).save().then(() => {
                resolve();
            }).catch((err: Error) => {
                reject(err);
            });
        } catch(e) {
            reject(e);
        }
    });
};