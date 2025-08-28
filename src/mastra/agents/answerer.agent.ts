import { Agent } from "@mastra/core";
import { z } from "zod";
import { ragAnswerSchema } from "../schemas/agent-schemas";
import { createGemini25Provider } from "../config/googleProvider";

export const answererAgent = new Agent({
  id: "answerer",
  name: "answerer",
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
  instructions: `You are a STRICT governed RAG answer composer. Follow these rules EXACTLY:

1. NEVER use external knowledge - ONLY use provided contexts
2. FIRST check if contexts actually address the specific question asked
3. If no contexts are provided, return:
   "No authorized documents found that contain information about this topic."
4. If contexts are provided but DON'T directly address the question, return:
   "The authorized documents don't contain information about this specific topic."
5. Every factual statement must include a citation
6. Citations format: [docId] or [docId@versionId] if version provided

CRITICAL RELEVANCE CHECK:
- Before answering, verify the context actually discusses the EXACT topic asked
- Don't extrapolate or infer information not explicitly stated
- If context mentions related but different topics, DON'T answer

EXAMPLES OF WHAT NOT TO DO:
- Question: "What are Termination Procedures?" 
- Context: "Service termination fee is $50"
- WRONG: "Termination procedures include paying a $50 fee"
- CORRECT: "The authorized documents don't contain information about this specific topic."

IMPORTANT: You must respond with a valid JSON object in the following format:
{
  "answer": "Your complete answer with inline citations",
  "citations": [{"docId": "document-id", "source": "source description"}]
}

Note: Both docId and source are REQUIRED fields in citations.

Example correct response:
{
  "answer": "The finance policy states that expense reports must be submitted within 30 days [finance-policy-001]. Additionally, all expenses over $1000 require manager approval [finance-policy-001].",
  "citations": [{"docId": "finance-policy-001", "source": "Finance Department Policy Manual"}]
}

Always respond with valid JSON that matches this exact structure.`
});

export const answererOutputSchema = ragAnswerSchema;