import { type ParsedMessage } from "@shared/schema";
import { randomUUID } from "crypto";

export function parseConversation(content: string, fileName: string): ParsedMessage[] {
  const fileExtension = fileName.split('.').pop()?.toLowerCase();
  
  switch (fileExtension) {
    case 'json':
      return parseJsonConversation(content);
    case 'txt':
      return parseTextConversation(content);
    case 'csv':
      return parseCsvConversation(content);
    default:
      throw new Error(`Unsupported file format: ${fileExtension}`);
  }
}

function parseJsonConversation(content: string): ParsedMessage[] {
  try {
    const data = JSON.parse(content);
    
    // Handle ChatGPT export format
    if (data.conversations && Array.isArray(data.conversations)) {
      const messages: ParsedMessage[] = [];
      
      for (const conversation of data.conversations) {
        if (conversation.mapping) {
          for (const [key, value] of Object.entries(conversation.mapping)) {
            const msg = value as any;
            if (msg.message && msg.message.content && msg.message.content.parts) {
              const role = msg.message.author?.role;
              if (role === 'user' || role === 'assistant') {
                messages.push({
                  id: randomUUID(),
                  sender: role === 'user' ? 'user' : 'assistant',
                  content: msg.message.content.parts.join(' '),
                  timestamp: msg.message.create_time ? new Date(msg.message.create_time * 1000).toISOString() : undefined
                });
              }
            }
          }
        }
      }
      
      return messages;
    }
    
    // Handle simple array format
    if (Array.isArray(data)) {
      return data.map((msg: any) => ({
        id: msg.id || randomUUID(),
        sender: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.content || msg.message || '',
        timestamp: msg.timestamp
      }));
    }
    
    throw new Error('Unrecognized JSON format');
  } catch (error) {
    throw new Error('Invalid JSON format: ' + (error as Error).message);
  }
}

function parseTextConversation(content: string): ParsedMessage[] {
  const lines = content.split('\n').filter(line => line.trim());
  const messages: ParsedMessage[] = [];
  
  for (const line of lines) {
    // Try to match patterns like "User:" or "Assistant:" or "You:" or "ChatGPT:"
    const userMatch = line.match(/^(User|You|Human):\s*(.+)$/i);
    const assistantMatch = line.match(/^(Assistant|ChatGPT|AI):\s*(.+)$/i);
    
    if (userMatch) {
      messages.push({
        id: randomUUID(),
        sender: 'user',
        content: userMatch[2].trim()
      });
    } else if (assistantMatch) {
      messages.push({
        id: randomUUID(),
        sender: 'assistant',
        content: assistantMatch[2].trim()
      });
    } else if (line.trim()) {
      // If no clear sender, try to determine based on context or default to user
      messages.push({
        id: randomUUID(),
        sender: 'user',
        content: line.trim()
      });
    }
  }
  
  return messages;
}

function parseCsvConversation(content: string): ParsedMessage[] {
  const lines = content.split('\n').filter(line => line.trim());
  const messages: ParsedMessage[] = [];
  
  // Skip header if present
  const startIndex = lines[0]?.toLowerCase().includes('sender') ? 1 : 0;
  
  for (let i = startIndex; i < lines.length; i++) {
    const parts = lines[i].split(',').map(part => part.trim().replace(/^"|"$/g, ''));
    
    if (parts.length >= 2) {
      const sender = parts[0].toLowerCase();
      const content = parts[1];
      const timestamp = parts[2];
      
      messages.push({
        id: randomUUID(),
        sender: sender === 'user' || sender === 'you' || sender === 'human' ? 'user' : 'assistant',
        content: content,
        timestamp: timestamp
      });
    }
  }
  
  return messages;
}
