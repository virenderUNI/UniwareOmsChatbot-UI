import { useStore, useStoreWithActions } from './useStore';
import { chatStore, ChatState, ChatActions, ChatSession } from '../state/stores/ChatStore';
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
 * Hook to get current chat session
 */
export function useCurrentChatSession(): ChatSession | null {
  return chatStore.getCurrentSession();
}

/**
 * Hook to get chat messages for current session
 */
export function useChatMessages(): ChatMessage[] {
  const currentSession = chatStore.getCurrentSession();
  return currentSession?.messages || [];
}

/**
 * Hook to get all chat sessions
 */
export function useChatSessions(): ChatSession[] {
  return chatStore.getAllSessions();
}

/**
 * Hook to get chat loading state for current session
 */
export function useChatLoading(): boolean {
  const currentSession = chatStore.getCurrentSession();
  const isInitializing = useIsInitializing();
  return isInitializing || currentSession?.isLoading || false;
}

/**
 * Hook to get chat sending state for current session
 */
export function useChatSending(): boolean {
  const currentSession = chatStore.getCurrentSession();
  return currentSession?.isSending || false;
}

/**
 * Hook to get chat error for current session
 */
export function useChatError(): string | null {
  const currentSession = chatStore.getCurrentSession();
  return currentSession?.error || null;
}

/**
 * Hook to get typing state for current session
 */
export function useChatTyping(): boolean {
  const currentSession = chatStore.getCurrentSession();
  return currentSession?.isTyping || false;
}

/**
 * Hook to get last message ID for current session
 */
export function useLastMessageId(): string | null {
  const currentSession = chatStore.getCurrentSession();
  return currentSession?.lastMessageId || null;
}

/**
 * Hook to check if there's more history to load for current session
 */
export function useHasMoreHistory(): boolean {
  const currentSession = chatStore.getCurrentSession();
  return currentSession?.hasMoreHistory || false;
}

/**
 * Hook to get history loading state for current session
 */
export function useHistoryLoading(): boolean {
  const currentSession = chatStore.getCurrentSession();
  return currentSession?.isHistoryLoading || false;
}

/**
 * Hook to get user messages only for current session
 */
export function useUserMessages(): ChatMessage[] {
  const messages = useChatMessages();
  return messages.filter(message => message.role === 'user');
}

/**
 * Hook to get assistant messages only for current session
 */
export function useAssistantMessages(): ChatMessage[] {
  const messages = useChatMessages();
  return messages.filter(message => message.role === 'assistant');
}

/**
 * Hook to get last message for current session
 */
export function useLastMessage(): ChatMessage | null {
  const messages = useChatMessages();
  return messages.length > 0 ? messages[messages.length - 1] : null;
}

/**
 * Hook to check if there are any messages in current session
 */
export function useHasMessages(): boolean {
  const messages = useChatMessages();
  return messages.length > 0;
}

/**
 * Hook to get message count for current session
 */
export function useMessageCount(): number {
  const messages = useChatMessages();
  return messages.length;
}

/**
 * Hook to get user message count for current session
 */
export function useUserMessageCount(): number {
  const messages = useChatMessages();
  return messages.filter(message => message.role === 'user').length;
}

/**
 * Hook to get assistant message count for current session
 */
export function useAssistantMessageCount(): number {
  const messages = useChatMessages();
  return messages.filter(message => message.role === 'assistant').length;
}

/**
 * Hook to get message by ID for current session
 */
export function useMessageById(messageId: string): ChatMessage | null {
  const messages = useChatMessages();
  return messages.find(message => message.id === messageId) || null;
}

/**
 * Hook to get messages by role for current session
 */
export function useMessagesByRole(role: 'user' | 'assistant'): ChatMessage[] {
  const messages = useChatMessages();
  return messages.filter(message => message.role === role);
}

/**
 * Hook to get recent messages (last N messages) for current session
 */
export function useRecentMessages(count: number = 10): ChatMessage[] {
  const messages = useChatMessages();
  return messages.slice(-count);
}

/**
 * Hook to get conversation context (last N messages for context) for current session
 */
export function useConversationContext(count: number = 5): ChatMessage[] {
  const messages = useChatMessages();
  return messages.slice(-count);
}

/**
 * Hook to get messages for a specific session
 */
export function useMessagesForSession(sessionId: string): ChatMessage[] {
  const session = chatStore.getSessionById(sessionId);
  return session?.messages || [];
}

/**
 * Hook to get a specific session by ID
 */
export function useSessionById(sessionId: string): ChatSession | null {
  return chatStore.getSessionById(sessionId);
}

/**
 * Hook to get current session ID
 */
export function useCurrentSessionId(): string | null {
  return useStore(chatStore).currentSessionId;
}

/**
 * Hook to get global error
 */
export function useGlobalError(): string | null {
  return useStore(chatStore).globalError;
}

/**
 * Hook to get global initialization state
 */
export function useIsInitializing(): boolean {
  return chatStore.getState().isInitializing || false;
}
