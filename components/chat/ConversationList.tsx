
import React, { useState, useMemo } from 'react';
import { ChatConversation, User, UserRole, ChatAttachment } from '../../types';
import { PlusIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import StartNewChatModal from './StartNewChatModal';

interface ConversationListProps {
  currentUser: User;
  users: User[];
  conversations: ChatConversation[];
  selectedConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onSendMessage: (payload: {
    conversationId?: string;
    participants?: { id: number; name: string; avatar: string; }[];
    messageText: string;
    attachment?: ChatAttachment;
  }) => void;
}

const ConversationList: React.FC<ConversationListProps> = ({ currentUser, users, conversations, selectedConversationId, onSelectConversation, onSendMessage }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isNewChatModalOpen, setIsNewChatModalOpen] = useState(false);

  const filteredConversations = useMemo(() => {
    if (!searchTerm) return conversations;
    return conversations.filter(conv => {
      const otherParticipant = conv.participants.find(p => String(p.id) !== String(currentUser.id));
      return otherParticipant?.name.toLowerCase().includes(searchTerm.toLowerCase());
    });
  }, [conversations, searchTerm, currentUser.id]);

  const handleStartConversation = (participant: User) => {
    // Check if a conversation already exists
    const existingConv = conversations.find(c => 
        c.participants.length === 2 &&
        c.participants.some(p => String(p.id) === String(currentUser.id)) &&
        c.participants.some(p => String(p.id) === String(participant.id))
    );

    if (existingConv) {
        onSelectConversation(existingConv.id);
    } else {
        // This will create a new conversation via the onSendMessage handler in ChatPage -> App
        const newParticipants = [
            { id: currentUser.id, name: currentUser.name, avatar: currentUser.avatar },
            { id: participant.id, name: participant.name, avatar: participant.avatar },
        ];
        // Send a welcome message to properly initialize the conversation structure in App.tsx
        onSendMessage({ participants: newParticipants, messageText: 'Iniciou uma nova conversa.' }); 
    }
    setIsNewChatModalOpen(false);
  };

  return (
    <>
      <div className="w-full md:w-1/3 lg:w-1/4 border-r border-gray-200 dark:border-gray-700 flex flex-col">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Mensagens</h2>
            <button 
                onClick={() => setIsNewChatModalOpen(true)}
                className="p-2 rounded-full bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                aria-label="Nova Conversa"
            >
              <PlusIcon className="h-5 w-5" />
            </button>
          </div>
          <div className="relative">
            <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Pesquisar conversas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {filteredConversations.map(conv => {
            const otherParticipant = conv.participants.find(p => String(p.id) !== String(currentUser.id)) || conv.participants[0];
            const isSelected = conv.id === selectedConversationId;
            const lastMessageText = conv.lastMessage?.text.length > 30 ? `${conv.lastMessage.text.substring(0, 30)}...` : conv.lastMessage?.text;

            return (
              <button
                key={conv.id}
                onClick={() => onSelectConversation(conv.id)}
                className={`w-full text-left p-4 flex items-center space-x-4 transition-colors duration-150 ${
                  isSelected ? 'bg-blue-500/10 dark:bg-blue-500/20' : 'hover:bg-gray-100 dark:hover:bg-gray-700/50'
                }`}
              >
                <div className="relative flex-shrink-0">
                    <img src={otherParticipant.avatar} alt={otherParticipant.name} className="h-12 w-12 rounded-full" />
                    {conv.unreadCount > 0 && <span className="absolute top-0 right-0 block h-3 w-3 rounded-full bg-red-500 ring-2 ring-white dark:ring-gray-800"></span>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <p className={`font-semibold truncate ${isSelected ? 'text-gray-800 dark:text-gray-100' : 'text-gray-700 dark:text-gray-200'}`}>{otherParticipant.name}</p>
                    {conv.lastMessage && <p className="text-xs text-gray-400 dark:text-gray-500 flex-shrink-0">{new Date(conv.lastMessage.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>}
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{String(conv.lastMessage?.senderId) === String(currentUser.id) ? 'Você: ' : ''}{lastMessageText}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
      {isNewChatModalOpen && (
        <StartNewChatModal
          currentUser={currentUser}
          users={users}
          conversations={conversations}
          onClose={() => setIsNewChatModalOpen(false)}
          onStartConversation={handleStartConversation}
        />
      )}
    </>
  );
};

export default ConversationList;