import React, { useState, useMemo, useEffect } from 'react';
import { User, ChatConversation, ChatMessage, UserRole, ChatAttachment } from '../types';
import ConversationList from '../components/chat/ConversationList';
import MessageView from '../components/chat/MessageView';
import { ChatBubbleOvalLeftEllipsisIcon } from '@heroicons/react/24/outline';

interface ChatPageProps {
  currentUser: User;
  users: User[];
  conversations: ChatConversation[];
  messages: ChatMessage[];
  onSendMessage: (payload: {
    conversationId?: string;
    participants?: { id: number; name: string; avatar: string; }[];
    messageText: string;
    attachment?: ChatAttachment;
  }) => void;
}

const ChatPage: React.FC<ChatPageProps> = ({ currentUser, users, conversations, messages, onSendMessage }) => {
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);

  const myConversations = useMemo(() => {
    let filteredConvs: ChatConversation[];

    if (currentUser.role === UserRole.SUPER_ADMIN) {
      // Super admin sees all chats marked as super admin chats
      filteredConvs = conversations.filter(c => c.isSuperAdminChat);
    } else {
      // Regular users see chats they participate in
      filteredConvs = conversations.filter(c => 
        c.participants.some(p => String(p.id) === String(currentUser.id)) && 
        (c.isSuperAdminChat || c.companyId === currentUser.companyId)
      );
    }
    
    // Sort conversations by the most recent message
    return filteredConvs.sort((a, b) => {
      const dateA = new Date(a.lastMessage?.timestamp || 0).getTime();
      const dateB = new Date(b.lastMessage?.timestamp || 0).getTime();
      return dateB - dateA;
    });
  }, [conversations, currentUser]);

  useEffect(() => {
    // Automatically select the first conversation if none is selected
    if (!selectedConversationId && myConversations.length > 0) {
      setSelectedConversationId(myConversations[0].id);
    }
     // Deselect if the selected conversation is no longer in the list
    if (selectedConversationId && !myConversations.some(c => c.id === selectedConversationId)) {
        setSelectedConversationId(myConversations.length > 0 ? myConversations[0].id : null);
    }
  }, [myConversations, selectedConversationId]);

  const selectedConversation = useMemo(() => {
    return myConversations.find(c => c.id === selectedConversationId);
  }, [myConversations, selectedConversationId]);

  const conversationMessages = useMemo(() => {
    if (!selectedConversationId) return [];
    return messages.filter(m => m.conversationId === selectedConversationId).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  }, [messages, selectedConversationId]);

  return (
    <div className="flex h-full bg-white dark:bg-gray-800 overflow-hidden">
      <ConversationList
        currentUser={currentUser}
        users={users}
        conversations={myConversations}
        selectedConversationId={selectedConversationId}
        onSelectConversation={setSelectedConversationId}
        onSendMessage={onSendMessage}
      />
      
      {selectedConversation ? (
        <MessageView
          key={selectedConversation.id} // Add key to force re-mount on conversation change
          currentUser={currentUser}
          conversation={selectedConversation}
          messages={conversationMessages}
          onSendMessage={onSendMessage}
        />
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-900">
            <ChatBubbleOvalLeftEllipsisIcon className="h-24 w-24 text-gray-300 dark:text-gray-600 mb-4" />
            <h2 className="text-xl font-semibold">Bem-vindo ao Chat</h2>
            <p className="mt-2">Selecione uma conversa para começar a conversar ou inicie uma nova conversa.</p>
        </div>
      )}
    </div>
  );
};

export default ChatPage;
