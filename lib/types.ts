export interface DesignRequest {
  prompt: string;
}

export interface DesignResponse {
  id: string;
  html: string;
  prompt: string;
  timestamp: number;
}

export interface RefineRequest {
  html: string;
  instruction: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  html?: string;
  timestamp: number;
}
