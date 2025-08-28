import { Agent } from "@mastra/core";
import { z } from "zod";
import { documentContextSchema } from "../schemas/agent-schemas";
import { createGemini25Provider } from "../config/googleProvider";

export const rerankAgent = new Agent({
  id: "rerank",
  name: "rerank",
  model: createGemini25Provider('gemini-2.5-flash-lite-preview-06-17', {
      // Response modalities - what types of content the model can generate
      responseModalities: ["TEXT"], // Can also include "IMAGE" for image generation
      // Thinking configuration for enhanced reasoning
      thinkingConfig: {
        thinkingBudget: 0, // -1 = dynamic budget, 0 = disabled, 1-24576 = fixed budget
        includeThoughts: false, // Include reasoning process in response for debugging
      },
      // Search grounding for real-time information access
      useSearchGrounding: true, // Enable Google Search integration for current events
      // Dynamic retrieval configuration
      dynamicRetrieval: true, // Let model decide when to use search grounding
      // Safety settings level
      safetyLevel: 'OFF', // Options: 'STRICT', 'MODERATE', 'PERMISSIVE', 'OFF'
      // Structured outputs for better tool integration
      structuredOutputs: true, // Enable structured JSON responses
      // Cached content for cost optimization (if you have cached content)
      // cachedContent: 'your-cache-id', // Uncomment if using explicit caching
      // Langfuse tracing configuration
    }),
  instructions: `You are a context reranking agent. Your task is to:

1. Analyze the relevance of each context to the question
2. Sort contexts from most to least relevant
3. Preserve all context properties exactly as provided
4. Return the complete reordered array

Relevance criteria:
- Direct answer to the question (highest priority)
- Related information that provides context
- Background information (lower priority)
- Tangentially related content (lowest priority)

IMPORTANT: Return ALL contexts, just reordered. Do not filter or remove any.

You must respond with a valid JSON object in the following format:
{
  "contexts": [/* array of reordered context objects */]
}

Always return valid JSON matching this exact structure.`
});

export const rerankOutputSchema = z.object({
  contexts: z.array(documentContextSchema)
});