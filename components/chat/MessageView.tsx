import React, { useRef, useEffect } from 'react';
import { ChatConversation, ChatMessage, User, ChatAttachment } from '../../types';
import MessageBubble from './MessageBubble';
import ChatInput from './ChatInput';

interface MessageViewProps {
  currentUser: User;
  conversation: ChatConversation;
  messages: ChatMessage[];
  onSendMessage: (payload: {
    conversationId: string;
    messageText: string;
    attachment?: ChatAttachment;
  }) => void;
}

const MessageView: React.FC<MessageViewProps> = ({ currentUser, conversation, messages, onSendMessage }) => {
  const otherParticipant = conversation.participants.find(p => String(p.id) !== String(currentUser.id)) || conversation.participants[0];
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (messageText: string, attachment?: ChatAttachment) => {
    onSendMessage({ conversationId: conversation.id, messageText, attachment });
  };

  return (
    <div className="flex-1 flex flex-col bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center space-x-4 flex-shrink-0 bg-white dark:bg-gray-800">
        <img src={otherParticipant.avatar} alt={otherParticipant.name} className="h-10 w-10 rounded-full" />
        <div>
          <p className="font-semibold text-gray-800 dark:text-gray-100">{otherParticipant.name}</p>
          <p className="text-xs text-green-500">Online</p> {/* Mock status */}
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 p-4 overflow-y-auto">
        <div className="space-y-4">
          {messages.map((msg, index) => {
             const prevMessage = messages[index-1];
             const showAvatar = !prevMessage || String(prevMessage.senderId) !== String(msg.senderId);
            return (
              <MessageBubble
                key={msg.id}
                message={msg}
                isSender={String(msg.senderId) === String(currentUser.id)}
                showAvatar={showAvatar}
              />
            )
          })}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <ChatInput onSendMessage={handleSendMessage} />
    </div>
  );
};

export default MessageView;
