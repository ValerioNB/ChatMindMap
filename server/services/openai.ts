import OpenAI from "openai";
import { type ParsedMessage, type MindMapData, type ConversationSummary } from "@shared/schema";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export async function generateMindMap(messages: ParsedMessage[]): Promise<MindMapData> {
  try {
    const conversationText = messages
      .map(msg => `${msg.sender}: ${msg.content}`)
      .join('\n');

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an expert at analyzing conversations and creating mind maps. 
          Analyze the conversation and create a mind map structure with nodes and connections.
          Return a JSON object with 'nodes' array and 'edges' array.
          Each node should have: id, label, type (central/branch/leaf), color, position {x, y}.
          Each edge should have: id, source, target.
          Create a hierarchical structure with one central topic and related branches.`
        },
        {
          role: "user",
          content: `Create a mind map for this conversation:\n\n${conversationText}`
        }
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      nodes: result.nodes || [],
      edges: result.edges || []
    };
  } catch (error) {
    throw new Error("Failed to generate mind map: " + (error as Error).message);
  }
}

export async function generateSummary(messages: ParsedMessage[]): Promise<ConversationSummary> {
  try {
    const conversationText = messages
      .map(msg => `${msg.sender}: ${msg.content}`)
      .join('\n');

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an expert at analyzing conversations and creating structured summaries.
          Analyze the conversation and extract:
          - mainObjective: The main goal or purpose discussed
          - themes: Array of key themes discussed
          - keyPoints: Array of important points and decisions
          - nextSteps: Array of action items or next steps
          - notebookLMFormat: A formatted summary suitable for NotebookLM
          Return as JSON object.`
        },
        {
          role: "user",
          content: `Analyze this conversation and create a structured summary:\n\n${conversationText}`
        }
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      mainObjective: result.mainObjective || "",
      themes: result.themes || [],
      keyPoints: result.keyPoints || [],
      nextSteps: result.nextSteps || [],
      notebookLMFormat: result.notebookLMFormat || ""
    };
  } catch (error) {
    throw new Error("Failed to generate summary: " + (error as Error).message);
  }
}
