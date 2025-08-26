export interface Attachment {
  type: 'url' | 'base64';
  content: string;
  filename?: string;
}

export interface Message {
  id: string;
  text: string;
  listOfAttachment: Attachment[];
  role: 'user' | 'assistant';
  timestamp: Date;
  status?: 'sending' | 'sent' | 'failed';
  error?: string;
  hasBeenTyped?: boolean;
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
}