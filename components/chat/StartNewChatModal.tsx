import React, { useState, useMemo } from 'react';
import { User, UserRole, ChatConversation } from '../../types';
import { XMarkIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

interface StartNewChatModalProps {
  currentUser: User;
  users: User[];
  conversations: ChatConversation[];
  onClose: () => void;
  onStartConversation: (user: User) => void;
}

const StartNewChatModal: React.FC<StartNewChatModalProps> = ({ currentUser, users, conversations, onClose, onStartConversation }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const availableUsers = useMemo(() => {
    let potentialContacts: User[];

    if (currentUser.role === UserRole.SUPER_ADMIN) {
        // Super Admin can only chat with company Admins
        potentialContacts = users.filter(u => u.role === UserRole.ADMIN);
    } else if (currentUser.role === UserRole.ADMIN) {
        // Admin can chat with anyone in their company AND the Super Admin
        const companyUsers = users.filter(u => u.companyId === currentUser.companyId && String(u.id) !== String(currentUser.id));
        const superAdmin = users.find(u => u.role === UserRole.SUPER_ADMIN);
        potentialContacts = superAdmin ? [...companyUsers, superAdmin] : companyUsers;
    } else {
        // Other roles can only chat with non-client staff in their company
        potentialContacts = users.filter(u => 
            u.companyId === currentUser.companyId &&
            String(u.id) !== String(currentUser.id) &&
            u.role !== UserRole.CLIENT
        );
    }
    
    // Filter out users already in a conversation with the current user
    const usersInChat = conversations.flatMap(c => c.participants).map(p => p.id);
    // This logic is slightly flawed as it removes users if they are in ANY chat. 
    // A better approach is to filter users based on whether a 1-on-1 chat already exists.
    // For simplicity, we will show all potential contacts and handle opening existing chats in the parent.
    
    return potentialContacts;

  }, [users, currentUser]);

  const filteredUsers = useMemo(() => {
    if (!searchTerm) return availableUsers;
    return availableUsers.filter(user =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [availableUsers, searchTerm]);
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-start p-4 pt-16" onClick={onClose}>
      <div
        className="relative w-full max-w-md bg-white dark:bg-gray-800 rounded-lg shadow-xl transform transition-all"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">Iniciar Nova Conversa</h3>
                <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700" aria-label="Fechar">
                    <XMarkIcon className="h-5 w-5" />
                </button>
            </div>
             <div className="relative">
                <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                type="text"
                placeholder="Pesquisar por nome ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                />
            </div>
        </div>
        <div className="max-h-96 overflow-y-auto">
          {filteredUsers.length > 0 ? (
            filteredUsers.map(user => (
              <button
                key={user.id}
                onClick={() => onStartConversation(user)}
                className="w-full text-left p-3 flex items-center space-x-3 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors"
              >
                <img src={user.avatar} alt={user.name} className="h-10 w-10 rounded-full" />
                <div>
                  <p className="font-semibold text-gray-800 dark:text-gray-100">{user.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{user.role}</p>
                </div>
              </button>
            ))
          ) : (
            <p className="text-center p-8 text-sm text-gray-500 dark:text-gray-400">Nenhum usuário encontrado.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default StartNewChatModal;