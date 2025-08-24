/**
 * API service for chat functionality
 * @deprecated Use the new modular API services from src/core/api instead
 */

import { ENDPOINTS } from "../api/endpoints"
import { handleError, retryOperation } from "./errorService"

export const initiateChat = async (tenantCode:string,sessionId:string,userId:string): Promise<{ message:string ,sessionId: string, userName?: string}> => {
  try {
    const response = await fetch(ENDPOINTS.CHAT_INITIATE, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'X-Tenant-Code': tenantCode || '',
        'X-Chat-Session-Id': sessionId,
        'X-User-Id': userId || ''
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to initiate chat: ${response.status}`);
    }

    const data = await response.json(); 
    console.log(data);
    return data;
  } catch (error) {
    // Don't retry authentication errors
    if (error instanceof Error && (
      error.message.includes('401') || 
      error.message.includes('403')
    )) {
      throw error; // Let the calling component handle auth errors
    }
    
    // For other errors, use retry operation
    return retryOperation(async () => {
      const response = await fetch(ENDPOINTS.CHAT_INITIATE, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'X-Tenant-Code': tenantCode || '',
          'X-Chat-Session-Id': sessionId,
          'X-User-Id': userId || ''
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to initiate chat: ${response.status}`);
      }

      const data = await response.json(); 
      console.log(data);
      return data;
    }, 2, {
      component: 'ChatAPI',
      action: 'initiate-chat'
    });
  }
};

// Function to send a message and get a response
export const sendMessage = async (
  message: string,
  sessionId: string,
  userId:string,
  tenantCode:string,
): Promise<{ response: string , type: 'text' | 'pdf' }> => {
  return retryOperation(async () => {
    const response = await fetch(ENDPOINTS.CHAT, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'X-Tenant-Code': tenantCode || '',
        'X-Chat-Session-Id': sessionId,
        'X-User-Id': userId || ''
      },
      body: JSON.stringify({
        messages: [
          {
            role: "user",
            parts: [message]  
          }
        ]
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to send message: ${response.status}`);
    }

    return await response.json();
  }, 2, {
    component: 'ChatAPI',
    action: 'send-message'
  });
};