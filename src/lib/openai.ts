import OpenAI from "openai";
import { createReadStream } from "fs";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * 使用 OpenAI Whisper API 轉錄音訊檔案
 */
export async function transcribeAudio(filePath: string): Promise<string> {
  try {
    const response = await openai.audio.transcriptions.create({
      file: createReadStream(filePath),
      model: "whisper-1",
      language: "zh", // 指定為中文
      response_format: "text",
      prompt: "這是一段繁體中文的會議錄音。",
    });

    return response as unknown as string;
  } catch (error) {
    console.error("Transcription error:", error);
    throw new Error("音訊轉錄失敗");
  }
}

/**
 * 使用 OpenAI GPT 生成會議摘要
 */
export async function generateMeetingSummary(transcript: string) {
  try {
    const prompt = `請根據以下會議逐字稿，生成一份專業的會議摘要。請以 JSON 格式輸出，包含以下欄位：
- content: 會議的整體摘要（200-500字）
- topics: 討論的主要議題列表（陣列，3-5個項目）
- decisions: 會議中做出的決議事項（陣列，2-4個項目）
- actionItems: 明確的行動項目，格式為 [{action: "行動內容", assignee: "負責人（如果有提到）", deadline: "期限（如果有提到）"}]
- participants: 從對話中識別出的參與者名單（陣列，如果有明確提到的話）
- keyQuotes: 重要的引言或關鍵句子（陣列，2-3個最重要的發言）
- nextSteps: 後續步驟或待辦事項（陣列）

會議逐字稿：
${transcript}

請直接輸出 JSON，不要包含其他說明文字。如果某些欄位無法從逐字稿中提取（例如沒有明確提到參與者），請返回空陣列。`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "你是一位專業的會議記錄助理，擅長從逐字稿中提取關鍵資訊並整理成清晰的摘要。你能夠識別重要的決議、行動項目、關鍵引言和參與者。",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.7,
      response_format: { type: "json_object" },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("無法生成摘要");
    }

    const summary = JSON.parse(content);

    // 驗證必要欄位
    if (
      !summary.content ||
      !Array.isArray(summary.topics) ||
      !Array.isArray(summary.decisions)
    ) {
      throw new Error("摘要格式不正確");
    }

    return {
      content: summary.content,
      topics: summary.topics,
      decisions: summary.decisions,
      actionItems: summary.actionItems || [],
      participants: summary.participants || [],
      keyQuotes: summary.keyQuotes || [],
      nextSteps: summary.nextSteps || [],
    };
  } catch (error) {
    console.error("Summary generation error:", error);
    throw new Error("摘要生成失敗");
  }
}

/**
 * 從會議摘要中提取任務
 */
export async function extractTasksFromSummary(
  transcript: string,
  summary: string
): Promise<
  Array<{
    title: string;
    description: string;
    priority: "HIGH" | "MEDIUM" | "LOW";
    suggestedJobTitle?: string; // 建議的職位
  }>
> {
  try {
    const prompt = `請根據以下會議摘要和逐字稿，提取出需要執行的任務。請以 JSON 格式輸出任務列表。

每個任務應包含：
- title: 任務標題（簡短明確，10-20字）
- description: 任務描述（詳細說明，50-100字）
- priority: 優先級（HIGH/MEDIUM/LOW）
- suggestedJobTitle: 建議的職位（選填，例如：前端工程師、後端工程師、UI設計師、專案經理）

會議摘要：
${summary}

會議逐字稿（參考）：
${transcript.slice(0, 2000)}...

請直接輸出 JSON 格式的任務陣列，範例：
{ "tasks": [{ "title": "...", "description": "...", "priority": "HIGH", "suggestedJobTitle": "前端工程師" }] }`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "你是一位專業的專案管理助理，擅長從會議內容中識別並提取行動任務，並能根據任務性質判斷適合的執行者職位。",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.7,
      response_format: { type: "json_object" },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      return [];
    }

    const result = JSON.parse(content);
    return result.tasks || [];
  } catch (error) {
    console.error("Task extraction error:", error);
    return [];
  }
}
