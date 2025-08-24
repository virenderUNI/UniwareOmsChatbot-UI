import { useStore, useStoreWithActions } from './useStore';
import { chatStore, ChatState, ChatActions } from '../state/stores/ChatStore';
import { ChatMessage } from '../api/services/ChatService';

/**
 * Hook to get chat state
 */
export function useChat(): ChatState {
  return useStore(chatStore);
}

/**
 * Hook to get chat actions
 */
export function useChatActions(): ChatActions {
  return useStoreWithActions(chatStore)[1];
}

/**
 * Hook to get chat state and actions
 */
export function useChatWithActions(): [ChatState, ChatActions] {
  return useStoreWithActions(chatStore);
}

/**
 * Hook to get chat messages
 */
export function useChatMessages(): ChatMessage[] {
  return useStore(chatStore).messages;
}

/**
 * Hook to get current chat session
 */
export function useCurrentChatSession() {
  return useStore(chatStore).currentSession;
}

/**
 * Hook to get chat sessions
 */
export function useChatSessions() {
  return useStore(chatStore).sessions;
}

/**
 * Hook to get chat loading state
 */
export function useChatLoading(): boolean {
  return useStore(chatStore).isLoading;
}

/**
 * Hook to get chat sending state
 */
export function useChatSending(): boolean {
  return useStore(chatStore).isSending;
}

/**
 * Hook to get chat error
 */
export function useChatError(): string | null {
  return useStore(chatStore).error;
}

/**
 * Hook to get typing state
 */
export function useChatTyping(): boolean {
  return useStore(chatStore).isTyping;
}

/**
 * Hook to get last message ID
 */
export function useLastMessageId(): string | null {
  return useStore(chatStore).lastMessageId;
}

/**
 * Hook to check if there's more history to load
 */
export function useHasMoreHistory(): boolean {
  return useStore(chatStore).hasMoreHistory;
}

/**
 * Hook to get history loading state
 */
export function useHistoryLoading(): boolean {
  return useStore(chatStore).isHistoryLoading;
}

/**
 * Hook to get user messages only
 */
export function useUserMessages(): ChatMessage[] {
  return useStore(chatStore).messages.filter(message => message.role === 'user');
}

/**
 * Hook to get assistant messages only
 */
export function useAssistantMessages(): ChatMessage[] {
  return useStore(chatStore).messages.filter(message => message.role === 'assistant');
}

/**
 * Hook to get last message
 */
export function useLastMessage(): ChatMessage | null {
  const messages = useStore(chatStore).messages;
  return messages.length > 0 ? messages[messages.length - 1] : null;
}

/**
 * Hook to check if there are any messages
 */
export function useHasMessages(): boolean {
  return useStore(chatStore).messages.length > 0;
}

/**
 * Hook to get message count
 */
export function useMessageCount(): number {
  return useStore(chatStore).messages.length;
}

/**
 * Hook to get user message count
 */
export function useUserMessageCount(): number {
  return useStore(chatStore).messages.filter(message => message.role === 'user').length;
}

/**
 * Hook to get assistant message count
 */
export function useAssistantMessageCount(): number {
  return useStore(chatStore).messages.filter(message => message.role === 'assistant').length;
}

/**
 * Hook to get message by ID
 */
export function useMessageById(messageId: string): ChatMessage | null {
  return useStore(chatStore).messages.find(message => message.id === messageId) || null;
}

/**
 * Hook to get messages by role
 */
export function useMessagesByRole(role: 'user' | 'assistant'): ChatMessage[] {
  return useStore(chatStore).messages.filter(message => message.role === role);
}

/**
 * Hook to get recent messages (last N messages)
 */
export function useRecentMessages(count: number = 10): ChatMessage[] {
  const messages = useStore(chatStore).messages;
  return messages.slice(-count);
}

/**
 * Hook to get conversation context (last N messages for context)
 */
export function useConversationContext(count: number = 5): ChatMessage[] {
  const messages = useStore(chatStore).messages;
  return messages.slice(-count);
}
