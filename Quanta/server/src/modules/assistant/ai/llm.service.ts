/**
 * llm.service.ts
 *
 * LLMService: the calls to the AI provider (Google Gemini). It fills in the system
 * prompt template (company, project and policy text), embeds a question as a vector,
 * and asks the chat model for a reply from the system prompt, the recent
 * history and the new message.
 */

import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ai } from '@/core/Ai/gemini.ai';
import * as fs from 'fs';
import * as path from 'path';

// Models are set by environment variables so they can change without a code change
const GEMINI_MODEL = process.env.GEMINI_MODEL ?? 'gemini-3.5-flash-lite';
const GEMINI_EMBEDDING_MODEL =
  process.env.GEMINI_EMBEDDING_MODEL ?? 'gemini-embedding-2';

// Must match the size of the vector column in the database.
// 1536 = the same size OpenAI's text-embedding-3-small produced.
const EMBEDDING_DIMENSIONS = 1536;

@Injectable()
export class LLMService {
  constructor() {}

  private readonly quantaAiPromptTemplate: string = fs.readFileSync(
    path.join(__dirname, 'systemPrompts/quantaAi.md'),
    'utf-8',
  );

  buildSystemPrompt(
    companyName: string,
    projectName: string | null,
    projectStage: string | null,
    projectType: string | null,
    stageName: string | null,
    policyChunks: string,
  ): string {
    return this.quantaAiPromptTemplate
      .replace('{companyName}', companyName)
      .replace('{projectName}', projectName ?? 'No project selected')
      .replace('{projectStage}', projectStage ?? '')
      .replace('{projectType}', projectType ?? '')
      .replace('{stageName}', stageName ?? 'Current Stage')
      .replace('{policyChunks}', policyChunks);
  }

  // Turns a question into a vector for searching the stored document chunks.
  // gemini-embedding-2 takes the task as a text prefix instead of a taskType setting.
  async embedQuestion(question: string): Promise<string> {
    try {
      const response = await ai.models.embedContent({
        model: GEMINI_EMBEDDING_MODEL,
        contents: `task: search result | query: ${question}`,
        config: { outputDimensionality: EMBEDDING_DIMENSIONS },
      });

      const values = response.embeddings?.[0]?.values;
      if (!values?.length) {
        throw new Error('Gemini returned no embedding');
      }

      return `[${values.toString()}]`;
    } catch (error) {
      throw new InternalServerErrorException('Cannot prepare the question for search');
    }
  }

  async generateResponse({
    message,
    chatHistory,
    systemPrompt,
  }: {
    message: { role: string; content: string };
    chatHistory: { role: string; content: string }[];
    systemPrompt: string;
  }): Promise<string> {
    // Gemini's format: the assistant is called 'model', and the text goes inside parts
    const turns = [...chatHistory, message].map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    // The conversation must start with a user turn, so skip any assistant
    // replies at the front (cutting history to the last N messages can leave one there)
    const firstUserTurn = turns.findIndex((turn) => turn.role === 'user');
    const contents = turns.slice(Math.max(firstUserTurn, 0));

    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents,
        config: { systemInstruction: systemPrompt },
      });

      return response.text ?? '';
    } catch (error) {
      throw new InternalServerErrorException('Cannot talk to the assistant');
    }
  }
}