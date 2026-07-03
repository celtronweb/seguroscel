import React, { useState, useEffect } from 'react';
import { User, Document, UserRole } from '../types';
import { XMarkIcon, UserIcon, DocumentIcon as DocumentOutlineIcon, TagIcon, ArrowUpTrayIcon } from '@heroicons/react/24/outline';

interface NewDocumentModalProps {
  onClose: () => void;
  onSave: (docData: Omit<Document, 'id' | 'companyId'>) => void;
  clients: User[];
  currentUser?: User | null;
}

const NewDocumentModal: React.FC<NewDocumentModalProps> = ({ onClose, onSave, clients, currentUser }) => {
  const [clientId, setClientId] = useState<number>(0);
  const [name, setName] = useState('');
  const [type, setType] = useState<Document['type']>('Outro');
  const [fileName, setFileName] = useState('');

  useEffect(() => {
      if (currentUser && currentUser.role === UserRole.CLIENT) {
          setClientId(currentUser.id);
      } else {
          setClientId(clients[0]?.id || 0);
      }
  }, [currentUser, clients]);

  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFileName(file.name);
      if (!name) {
        setName(file.name.split('.').slice(0, -1).join('.'));
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // If current user is client, use them, otherwise find from list
    const client = currentUser?.role === UserRole.CLIENT ? currentUser : clients.find(c => c.id === clientId);
    
    if (client && name && type) {
      onSave({
        name: name,
        type: type,
        uploadDate: new Date().toISOString().split('T')[0],
        fileUrl: '#', // Mock URL
        clientId: client.id,
        clientName: client.name,
      });
    }
  };

  const isClientLocked = currentUser?.role === UserRole.CLIENT;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4" onClick={onClose}>
      <div className="relative w-full max-w-lg bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 md:p-8" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-start mb-6">
          <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Adicionar Novo Documento</h3>
          <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700" aria-label="Fechar modal">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          {!isClientLocked && (
              <div>
                <label htmlFor="clientId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cliente</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><UserIcon className="h-5 w-5 text-gray-400" /></span>
                  <select id="clientId" value={clientId} onChange={(e) => setClientId(Number(e.target.value))} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 appearance-none">
                    {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
          )}
          
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome do Documento</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><DocumentOutlineIcon className="h-5 w-5 text-gray-400" /></span>
              <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" placeholder="Ex: CNH Frente" />
            </div>
          </div>
          <div>
            <label htmlFor="type" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tipo de Documento</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><TagIcon className="h-5 w-5 text-gray-400" /></span>
              <select id="type" value={type} onChange={(e) => setType(e.target.value as Document['type'])} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 appearance-none">
                <option>CNH</option>
                <option>Comprovante de Residência</option>
                <option>Apólice Assinada</option>
                <option>Outro</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Arquivo</label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-md">
              <div className="space-y-1 text-center">
                <ArrowUpTrayIcon className="mx-auto h-12 w-12 text-gray-400"/>
                <div className="flex text-sm text-gray-600 dark:text-gray-400">
                  <label htmlFor="file-upload" className="relative cursor-pointer bg-white dark:bg-gray-800 rounded-md font-medium text-[var(--color-primary)] hover:text-[var(--color-primary-dark)] focus-within:outline-none">
                    <span>Carregar um arquivo</span>
                    <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} required={!fileName} />
                  </label>
                  <p className="pl-1">ou arraste e solte</p>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-500">{fileName || 'PNG, JPG, PDF até 10MB'}</p>
              </div>
            </div>
          </div>
          <div className="mt-8 flex justify-end gap-4">
            <button type="button" onClick={onClose} className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-100 dark:hover:bg-gray-500">Cancelar</button>
            <button type="submit" className="px-6 py-2 bg-[var(--color-primary)] text-white rounded-md hover:bg-[var(--color-primary-dark)]">Salvar Documento</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewDocumentModal;