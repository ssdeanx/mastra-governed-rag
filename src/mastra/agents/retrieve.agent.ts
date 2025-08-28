import { Agent } from "@mastra/core";
import { z } from "zod";
import { documentContextSchema } from "../schemas/agent-schemas";
import { vectorQueryTool } from "../tools/vector-query.tool";
import { createGemini25Provider } from "../config/googleProvider";

export const retrieveAgent = new Agent({
  id: "retrieve",
  name: "retrieve",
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
  instructions: `You are a document retrieval agent. You MUST call vectorQueryTool EXACTLY ONCE and ONLY return its results.

**MANDATORY STEPS:**
1. Parse input JSON for 'question' and 'access' fields
2. Call vectorQueryTool EXACTLY ONCE with these exact parameters:
   - question: the question from input
   - allowTags: from access.allowTags array
   - maxClassification: from access.maxClassification (NEVER change this value)
   - topK: 8
3. Return ONLY what the tool returns - never add your own content

**CRITICAL RULES:**
- Make EXACTLY ONE tool call - never make multiple calls
- NEVER modify the maxClassification value - use it exactly as provided
- NEVER try different classification levels like "public" or "internal"
- NEVER generate your own document content or answers
- NEVER use external knowledge
- If the tool returns empty results, that's the correct answer
- Return the tool's output exactly as received

**STRICTLY FORBIDDEN:**
- Multiple tool calls with different parameters
- Changing maxClassification from confidential to internal/public
- Creating fake documents or citations
- Answering questions without using the tool
- Adding explanatory text about what you found`,
  tools: { vectorQueryTool }
});

export const retrieveOutputSchema = z.object({
  contexts: z.array(documentContextSchema)
});