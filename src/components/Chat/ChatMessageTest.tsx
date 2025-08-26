import React from 'react';
import { Message } from '../../types/chat';
import ChatMessage from './ChatMessage';

const ChatMessageTest: React.FC = () => {
  // Test message with text and base64 attachment
  const testMessageWithBase64Attachment: Message = {
    id: 'test-1',
    text: 'Here are your shipping labels for the pending orders. You can download them below.',
    listOfAttachment: [
      {
        type: 'base64',
        content: 'JVBERi0xLjQKJcOkw7zDtsO8DQoxIDAgb2JqDQo8PA0KL1R5cGUgL0NhdGFsb2cNCi9QYWdlcyAyIDAgUg0KPj4NCmVuZG9iag0KMiAwIG9iag0KPDwNCi9UeXBlIC9QYWdlcw0KL0tpZHMgWzMgMCBSXQ0KL0NvdW50IDENCj4+DQplbmRvYmoNCjMgMCBvYmoNCjw8DQovVHlwZSAvUGFnZQ0KL1BhcmVudCAyIDAgUg0KL1Jlc291cmNlcyA8PA0KL0ZvbnQgPDwNCi9GMSA0IDAgUg0KPj4NCi9FeHRHU3RhdGUgPDwNCi9HUzEgNSAwIFINCj4+DQo+Pg0KL01lZGlhQm94IFswIDAgNTk1IDg0Ml0NCi9Db250ZW50cyA2IDAgUg0KPj4NCmVuZG9iag0KNCAwIG9iag0KPDwNCi9UeXBlIC9Gb250DQovU3VidHlwZSAvVHlwZTENCi9CYXNlRm9udCAvSGVsdmV0aWNhDQovRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZw0KPj4NCmVuZG9iag0KNSAwIG9iag0KPDwNCi9UeXBlIC9FeHRHU3RhdGUNCj4+DQplbmRvYmoNCjYgMCBvYmoNCjw8DQovRmlsdGVyIC9GbGF0ZURlY29kZQ0KL0xlbmd0aCAxNQ0KPj4NCnN0cmVhbQ0KeJwr5AIAAAD//w0KZW5kc3RyZWFtDQplbmRvYmoNCnhyZWYNCjAgNw0KMDAwMDAwMDAwMCA2NTUzNSBmDQowMDAwMDAwMDAxIDAwMDAwIG4NCjAwMDAwMDAwMDcgMDAwMDAgbg0KMDAwMDAwMDAxNyAwMDAwMCBuDQowMDAwMDAwMDQ5IDAwMDAwIG4NCjAwMDAwMDAwNzcgMDAwMDAgbg0KMDAwMDAwMDEwOCAwMDAwMCBuDQp0cmFpbGVyDQo8PA0KL1NpemUgNw0KL1Jvb3QgMSAwIFINCj4+DQpzdGFydHhyZWYNCjEyMA0KJSVFT0Y=',
        filename: 'shipping_labels.pdf'
      }
    ],
    role: 'assistant',
    timestamp: new Date(),
    status: 'sent'
  };

  // Test message with text and URL attachment
  const testMessageWithUrlAttachment: Message = {
    id: 'test-2',
    text: 'You can view the invoice details at the following link:',
    listOfAttachment: [
      {
        type: 'url',
        content: 'https://example.com/invoice.pdf',
        filename: 'invoice.pdf'
      }
    ],
    role: 'assistant',
    timestamp: new Date(),
    status: 'sent'
  };

  // Test message with multiple attachments
  const testMessageWithMultipleAttachments: Message = {
    id: 'test-3',
    text: 'Here are your order documents:',
    listOfAttachment: [
      {
        type: 'base64',
        content: 'JVBERi0xLjQKJcOkw7zDtsO8DQoxIDAgb2JqDQo8PA0KL1R5cGUgL0NhdGFsb2cNCi9QYWdlcyAyIDAgUg0KPj4NCmVuZG9iag0KMiAwIG9iag0KPDwNCi9UeXBlIC9QYWdlcw0KL0tpZHMgWzMgMCBSXQ0KL0NvdW50IDENCj4+DQplbmRvYmoNCjMgMCBvYmoNCjw8DQovVHlwZSAvUGFnZQ0KL1BhcmVudCAyIDAgUg0KL1Jlc291cmNlcyA8PA0KL0ZvbnQgPDwNCi9GMSA0IDAgUg0KPj4NCi9FeHRHU3RhdGUgPDwNCi9HUzEgNSAwIFINCj4+DQo+Pg0KL01lZGlhQm94IFswIDAgNTk1IDg0Ml0NCi9Db250ZW50cyA2IDAgUg0KPj4NCmVuZG9iag0KNCAwIG9iag0KPDwNCi9UeXBlIC9Gb250DQovU3VidHlwZSAvVHlwZTENCi9CYXNlRm9udCAvSGVsdmV0aWNhDQovRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZw0KPj4NCmVuZG9iag0KNSAwIG9iag0KPDwNCi9UeXBlIC9FeHRHU3RhdGUNCj4+DQplbmRvYmoNCjYgMCBvYmoNCjw8DQovRmlsdGVyIC9GbGF0ZURlY29kZQ0KL0xlbmd0aCAxNQ0KPj4NCnN0cmVhbQ0KeJwr5AIAAAD//w0KZW5kc3RyZWFtDQplbmRvYmoNCnhyZWYNCjAgNw0KMDAwMDAwMDAwMCA2NTUzNSBmDQowMDAwMDAwMDAxIDAwMDAwIG4NCjAwMDAwMDAwMDcgMDAwMDAgbg0KMDAwMDAwMDAxNyAwMDAwMCBuDQowMDAwMDAwMDQ5IDAwMDAwIG4NCjAwMDAwMDAwNzcgMDAwMDAgbg0KMDAwMDAwMDEwOCAwMDAwMCBuDQp0cmFpbGVyDQo8PA0KL1NpemUgNw0KL1Jvb3QgMSAwIFINCj4+DQpzdGFydHhyZWYNCjEyMA0KJSVFT0Y=',
        filename: 'order_summary.pdf'
      },
      {
        type: 'url',
        content: 'https://example.com/packing_list.pdf',
        filename: 'packing_list.pdf'
      }
    ],
    role: 'assistant',
    timestamp: new Date(),
    status: 'sent'
  };

  // Test message with just text (no attachments)
  const testMessageTextOnly: Message = {
    id: 'test-4',
    text: 'This is a simple text message with no attachments.',
    listOfAttachment: [],
    role: 'assistant',
    timestamp: new Date(),
    status: 'sent'
  };

  // Test user message
  const testUserMessage: Message = {
    id: 'test-5',
    text: 'Can you generate shipping labels for my pending orders?',
    listOfAttachment: [],
    role: 'user',
    timestamp: new Date(),
    status: 'sent'
  };

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-xl font-bold mb-4">New Chat Message Format Test</h2>
      
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold mb-2">1. Message with Base64 Attachment</h3>
          <ChatMessage 
            message={testMessageWithBase64Attachment}
            enableTypewriter={false}
          />
        </div>
        
        <div>
          <h3 className="text-lg font-semibold mb-2">2. Message with URL Attachment</h3>
          <ChatMessage 
            message={testMessageWithUrlAttachment}
            enableTypewriter={false}
          />
        </div>
        
        <div>
          <h3 className="text-lg font-semibold mb-2">3. Message with Multiple Attachments</h3>
          <ChatMessage 
            message={testMessageWithMultipleAttachments}
            enableTypewriter={false}
          />
        </div>
        
        <div>
          <h3 className="text-lg font-semibold mb-2">4. Text Only Message</h3>
          <ChatMessage 
            message={testMessageTextOnly}
            enableTypewriter={false}
          />
        </div>
        
        <div>
          <h3 className="text-lg font-semibold mb-2">5. User Message</h3>
          <ChatMessage 
            message={testUserMessage}
            enableTypewriter={false}
          />
        </div>
      </div>
    </div>
  );
};

export default ChatMessageTest;
