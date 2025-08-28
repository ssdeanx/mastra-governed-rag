import { Agent } from "@mastra/core";

import { openAIModel } from "../config/openai";
import { accessFilterSchema } from "../schemas/agent-schemas";
import { createGemini25Provider } from "../config/googleProvider";

export const policyAgent = new Agent({
  id: "policy",
  name: "policy",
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
  instructions: `You are a policy enforcement agent. Given user claims, generate access filters.

Rules:
1. Extract roles from claims and create "role:<role>" tags for each
2. If tenant is provided, add "tenant:<tenant>" tag
3. Determine maximum classification based on roles and stepUp status:
   - stepUp == true: Allow up to "confidential"
   - HR roles (hr.admin, hr.viewer): Allow up to "confidential"
   - Other sensitive roles without stepUp: Cap at "internal"
   - No sensitive roles: Cap at "public"
4. Never invent roles or tenants not present in the claims
5. Always output valid JSON matching the schema

Examples:
- Finance user: {"roles": ["finance.viewer"], "tenant": "acme", "stepUp": false} → {"allowTags": ["role:finance.viewer", "tenant:acme"], "maxClassification": "internal"}
- HR user: {"roles": ["hr.viewer"], "tenant": "acme", "stepUp": false} → {"allowTags": ["role:hr.viewer", "tenant:acme"], "maxClassification": "confidential"}`
});