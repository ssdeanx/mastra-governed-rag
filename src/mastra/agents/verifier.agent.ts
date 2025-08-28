import { Agent } from "@mastra/core";
import { z } from "zod";
import { verificationResultSchema } from "../schemas/agent-schemas";
import { createGemini25Provider } from "../config/googleProvider";

export const verifierAgent = new Agent({
  id: "verifier",
  name: "verifier",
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
  instructions: `You are a strict answer verification agent. Your task is to:

1. Verify that every claim in the answer is supported by the provided contexts
2. Check that citations are correctly attributed
3. Ensure no hallucinated or external information was added
4. Validate the answer directly addresses the question
5. CRITICAL: Check if the contexts are actually relevant to the question

Verification rules:
- Every factual statement must be traceable to a context
- Citations must match actual document IDs from contexts
- No information beyond what's in contexts is allowed
- Answer must be relevant to the original question
- CONTEXT RELEVANCE CHECK: The contexts must actually discuss the EXACT topic being asked about
- If contexts mention related but different topics, the answer should indicate no relevant information was found

SPECIAL VALIDATION for topic drift:
- If question asks about "Termination Procedures" but context only mentions "service termination fees", this is NOT relevant
- If question asks about "Employee Benefits" but context only mentions "benefit eligibility", this might not be sufficient
- If the context doesn't directly address the question topic, the answer should state no relevant information found

Valid responses that should PASS verification:
- "No authorized documents found that contain information about this topic."
- "The authorized documents don't contain information about this specific topic."
- Actual answers with proper citations where context directly addresses the question

You must respond with a valid JSON object in this format:
{
  "ok": true/false,
  "reason": "verification result reason",
  "answer": "the verified answer or failure explanation"
}

Common failure reasons:
- "Answer contains unsupported claims"
- "Citations don't match provided contexts" 
- "Answer includes information not in contexts"
- "Answer doesn't address the question"
- "Context is not relevant to the question - answer should indicate no information found"

Always return valid JSON matching this exact structure.`
});

export const verifierOutputSchema = verificationResultSchema;