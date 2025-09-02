import { GoogleGenAI, Type } from "@google/genai";
import type { ChapterOutline } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const outlineSchema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        chapterTitle: {
          type: Type.STRING,
          description: 'O título criativo e envolvente para este capítulo, no idioma solicitado.',
        },
        imagePrompt: {
          type: Type.STRING,
          description: 'Uma descrição detalhada em inglês para gerar uma imagem que capture a essência deste capítulo. Ex: "epic fantasy landscape, a lone knight overlooking a glowing castle, cinematic lighting, detailed, high resolution".',
        },
      },
      required: ["chapterTitle", "imagePrompt"],
    },
};


export async function generateBookOutline(title: string, genre: string, chapters: number, storyDescription: string, language: string): Promise<ChapterOutline[]> {
  const prompt = `Você é um escritor mestre. Crie um esboço para um livro de ${chapters} capítulos no idioma ${language}.
Título do Livro: "${title}"
Gênero: ${genre}
Premissa da História: "${storyDescription || 'Não especificada. Crie uma história original com base no título e gênero.'}"

Para cada capítulo, forneça um título de capítulo atraente no idioma ${language} e uma descrição detalhada em INGLÊS para uma imagem que represente a cena ou o conceito principal do capítulo. A descrição da imagem deve ser vívida e adequada para um modelo de IA de geração de imagem.
`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
        responseMimeType: 'application/json',
        responseSchema: outlineSchema,
    }
  });
  
  try {
    const jsonText = response.text.trim();
    const parsedJson = JSON.parse(jsonText);
    return parsedJson as ChapterOutline[];
  } catch (e) {
      console.error("Failed to parse book outline JSON:", response.text);
      throw new Error("A IA retornou um formato de esboço inesperado. Por favor, tente novamente.");
  }
}

export async function generateChapterText(title: string, genre: string, chapterTitle: string, previousChaptersContent: string, storyDescription: string, language: string): Promise<string> {
    const prompt = `Você é um autor de best-sellers. Continue escrevendo o livro no idioma ${language}, com base nas informações a seguir.
Título do Livro: "${title}"
Gênero: ${genre}
Premissa da História: "${storyDescription || 'Não especificada.'}"
Título deste Capítulo: "${chapterTitle}"
${previousChaptersContent ? `Resumo dos Capítulos Anteriores:\n${previousChaptersContent}\n\n` : ''}
Agora, escreva o conteúdo completo para o capítulo "${chapterTitle}". O capítulo deve ter entre 400 e 600 palavras. Deve ser envolvente, bem escrito e continuar a história de forma coerente. 
Formate sua resposta em HTML simples, usando tags <p> para parágrafos, <strong> para negrito, e <em> para itálico quando apropriado. 
Não inclua o título do capítulo no corpo do texto. Escreva apenas no idioma ${language}.
`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    return response.text;
}


export async function generateChapterImage(prompt: string): Promise<string> {
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: `${prompt}, digital art, high detail, cinematic`,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '3:4',
        },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
        const base64ImageBytes = response.generatedImages[0].image.imageBytes;
        return `data:image/jpeg;base64,${base64ImageBytes}`;
    }
    
    throw new Error("Nenhuma imagem foi gerada.");
}