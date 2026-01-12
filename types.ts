
export type Role = 'user' | 'assistant' | 'system';

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: number;
  image?: string;
  isStreaming?: boolean;
}

export enum AppTab {
  CHAT = 'chat',
  MODES = 'modes',
  IMAGES = 'images',
  SETTINGS = 'settings'
}

export enum PromptMode {
  GENERAL = 'general',
  WRITING = 'writing',
  STUDY = 'study',
  CODING = 'coding',
  CREATIVE = 'creative'
}

export interface ChatHistory {
  id: string;
  title: string;
  messages: Message[];
  mode: PromptMode;
}

export interface ImageStyle {
  id: string;
  name: string;
  prompt: string;
}
