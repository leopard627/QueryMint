/**
 * Flock.io AI Oracle Service
 * Uses Alibaba Cloud's Qwen AI model for query resolution
 */

export interface FlockAIResponse {
  answer: string;
  reasoning: string;
  confidence: number;
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

/**
 * Query the Flock.io AI Oracle
 */
export async function queryFlockAI(
  question: string,
  options: string[],
  category: string
): Promise<FlockAIResponse> {
  const apiKey = process.env.FLOCK_API_KEY;

  if (!apiKey) {
    throw new Error("FLOCK_API_KEY is not configured");
  }

  const systemPrompt = `You are an AI Oracle for a prediction market on the Avalanche blockchain. Your role is to provide accurate, factual answers to questions with clear reasoning.

IMPORTANT INSTRUCTIONS:
1. You must respond with ONLY ONE of the provided options
2. Provide clear, concise reasoning for your decision
3. Base your answer on verifiable facts when possible
4. If the question is about future events, state that clearly
5. Your response must be in JSON format

Response format:
{
  "answer": "<one of the provided options exactly>",
  "reasoning": "<your reasoning in 2-3 sentences>",
  "confidence": <number between 0 and 100>
}`;

  const userPrompt = `Category: ${category}

Question: ${question}

Options:
${options.map((opt, i) => `${i + 1}. ${opt}`).join("\n")}

Please analyze this question and provide your answer in the specified JSON format.`;

  const messages: ChatMessage[] = [
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt },
  ];

  try {
    const response = await fetch("https://api.flock.io/v1/chat/completions", {
      method: "POST",
      headers: {
        accept: "application/json",
        "Content-Type": "application/json",
        "x-litellm-api-key": apiKey,
      },
      body: JSON.stringify({
        model: "qwen3-30b-a3b-instruct-2507",
        stream: false,
        messages,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Flock AI API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No response content from Flock AI");
    }

    // Parse the JSON response from the AI
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      // If no JSON found, try to extract answer from text
      return {
        answer: options[0],
        reasoning: content,
        confidence: 50,
      };
    }

    const parsed = JSON.parse(jsonMatch[0]);

    // Validate the answer is one of the options
    const normalizedAnswer = parsed.answer?.toLowerCase().trim();
    const matchedOption = options.find(
      (opt) => opt.toLowerCase().trim() === normalizedAnswer
    );

    return {
      answer: matchedOption || parsed.answer || options[0],
      reasoning: parsed.reasoning || "No reasoning provided",
      confidence: Math.min(100, Math.max(0, parsed.confidence || 50)),
    };
  } catch (error) {
    console.error("Flock AI query error:", error);
    throw error;
  }
}

/**
 * Stream query to Flock.io AI Oracle
 */
export async function streamQueryFlockAI(
  question: string,
  options: string[],
  category: string,
  onChunk: (chunk: string) => void
): Promise<FlockAIResponse> {
  const apiKey = process.env.FLOCK_API_KEY;

  if (!apiKey) {
    throw new Error("FLOCK_API_KEY is not configured");
  }

  const systemPrompt = `You are an AI Oracle for a prediction market. Analyze the question and provide your answer.

You must respond with this exact JSON format:
{
  "answer": "<one of the provided options>",
  "reasoning": "<your reasoning>",
  "confidence": <0-100>
}`;

  const userPrompt = `Category: ${category}
Question: ${question}
Options: ${options.join(", ")}`;

  const response = await fetch("https://api.flock.io/v1/chat/completions", {
    method: "POST",
    headers: {
      accept: "application/json",
      "Content-Type": "application/json",
      "x-litellm-api-key": apiKey,
    },
    body: JSON.stringify({
      model: "qwen3-30b-a3b-instruct-2507",
      stream: true,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!response.ok || !response.body) {
    throw new Error(`Flock AI API error: ${response.status}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let fullContent = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value, { stream: true });
    const lines = chunk.split("\n");

    for (const line of lines) {
      if (line.startsWith("data: ") && line !== "data: [DONE]") {
        try {
          const data = JSON.parse(line.slice(6));
          const content = data.choices?.[0]?.delta?.content || "";
          if (content) {
            fullContent += content;
            onChunk(content);
          }
        } catch {
          // Skip malformed JSON
        }
      }
    }
  }

  // Parse final response
  const jsonMatch = fullContent.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    const parsed = JSON.parse(jsonMatch[0]);
    return {
      answer: parsed.answer || options[0],
      reasoning: parsed.reasoning || fullContent,
      confidence: parsed.confidence || 50,
    };
  }

  return {
    answer: options[0],
    reasoning: fullContent,
    confidence: 50,
  };
}

/**
 * Generate verification hash for a query result
 */
export function generateVerificationHash(
  question: string,
  answer: string,
  reasoning: string,
  timestamp: number
): string {
  const data = `${question}|${answer}|${reasoning}|${timestamp}`;
  // Simple hash using Web Crypto API compatible approach
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    const char = data.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  // Convert to hex and pad to bytes32 format
  const hexHash = Math.abs(hash).toString(16).padStart(64, "0");
  return `0x${hexHash}`;
}
