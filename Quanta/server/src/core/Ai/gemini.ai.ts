/**
 * gemini.ai.ts
 *
 * The Google Gemini client plus the settings and helpers every module shares,
 * so chat and embeddings use the same models everywhere.
 *
 * Environment variables:
 *   GEMINI_API_KEY          (required) from https://aistudio.google.com/apikey
 *   GEMINI_MODEL            (optional) chat model, default gemini-3.5-flash-lite
 *   GEMINI_EMBEDDING_MODEL  (optional) embedding model, default gemini-embedding-2
 */

import { GoogleGenAI } from '@google/genai';

export const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const GEMINI_MODEL = process.env.GEMINI_MODEL ?? 'gemini-3.5-flash-lite';
export const GEMINI_EMBEDDING_MODEL =
  process.env.GEMINI_EMBEDDING_MODEL ?? 'gemini-embedding-2';

// Must match the size of the `embedding` vector column in the database.
// 1536 = the size OpenAI's text-embedding-3-small produced, so the column stays as it is.
export const EMBEDDING_DIMENSIONS = 1536;

// Embeds a search question. gemini-embedding-2 takes the task as a text prefix.
export async function embedQuery(question: string): Promise<number[]> {
  const [vector] = await embed([`task: search result | query: ${question}`]);
  return vector;
}

// Embeds document chunks for storage. Same model and size as embedQuery,
// so stored chunks and questions can be compared.
export async function embedDocuments(
  chunks: string[],
  title?: string,
): Promise<number[][]> {
  return await embed(
    chunks.map((chunk) => `title: ${title ?? 'none'} | text: ${chunk}`),
  );
}

// One request for the whole list; falls back to one request per text if the
// response doesn't contain exactly one vector per text.
async function embed(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) return [];

  const response = await ai.models.embedContent({
    model: GEMINI_EMBEDDING_MODEL,
    contents: texts,
    config: { outputDimensionality: EMBEDDING_DIMENSIONS },
  });

  const vectors = (response.embeddings ?? []).map((e) => e.values ?? []);
  if (vectors.length === texts.length && vectors.every((v) => v.length > 0)) {
    return vectors;
  }

  // Fallback: one text per request
  const single: number[][] = [];
  for (const text of texts) {
    const one = await ai.models.embedContent({
      model: GEMINI_EMBEDDING_MODEL,
      contents: text,
      config: { outputDimensionality: EMBEDDING_DIMENSIONS },
    });
    const values = one.embeddings?.[0]?.values;
    if (!values?.length) throw new Error('Gemini returned no embedding');
    single.push(values);
  }
  return single;
}