
import React, { useState, useEffect } from 'react';
import { InsurancePolicy, Claim, User } from '../types';
import { XMarkIcon, DocumentTextIcon, CalendarIcon, ChatBubbleBottomCenterTextIcon, UserIcon } from '@heroicons/react/24/outline';

interface NewClaimModalProps {
  onClose: () => void;
  onSave: (claimData: Omit<Claim, 'id' | 'status' | 'companyId'>) => void;
  policies: InsurancePolicy[];
  currentUser: User;
  clients?: User[];
}

const NewClaimModal: React.FC<NewClaimModalProps> = ({ onClose, onSave, policies, currentUser, clients }) => {
  const [selectedClientId, setSelectedClientId] = useState<number | undefined>(clients ? undefined : currentUser.id);
  
  const activePolicies = policies.filter(p => p.clientId === selectedClientId && p.status === 'Ativa');
  
  const [formData, setFormData] = useState({
    policyNumber: '',
    claimDate: new Date().toISOString().split('T')[0],
    description: '',
  });

  useEffect(() => {
    // Auto-select first policy if available after client selection
    if (activePolicies.length > 0) {
        setFormData(prev => ({...prev, policyNumber: activePolicies[0].policyNumber}));
    } else {
        setFormData(prev => ({...prev, policyNumber: ''}));
    }
  }, [selectedClientId, policies, activePolicies]);


  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('keydown', handleEsc);
    };
  }, [onClose]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleClientChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const clientId = Number(e.target.value);
      setSelectedClientId(clientId > 0 ? clientId : undefined);
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedPolicy = policies.find(p => p.policyNumber === formData.policyNumber);
    const clientUser = clients?.find(c => c.id === selectedClientId) || currentUser;

    if (selectedPolicy && clientUser) {
        onSave({
            policyNumber: formData.policyNumber,
            claimDate: formData.claimDate,
            description: formData.description,
            clientId: clientUser.id,
            clientName: clientUser.name,
            brokerId: selectedPolicy.brokerId,
            type: selectedPolicy.type
        });
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4" onClick={onClose}>
      <div className="relative w-full max-w-lg bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 md:p-8" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-start mb-6">
          <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Registrar Novo Sinistro</h3>
          <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700" aria-label="Fechar modal">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        
        {(!clients && activePolicies.length === 0) ? (
            <div className="text-center py-6">
                <p className="text-gray-600 dark:text-gray-300 mb-4">Você não possui apólices ativas para registrar um sinistro.</p>
                <button type="button" onClick={onClose} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Fechar</button>
            </div>
        ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
            {clients && (
                 <div>
                    <label htmlFor="client" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Selecione o Cliente</label>
                    <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><UserIcon className="h-5 w-5 text-gray-400" /></span>
                    <select id="client" name="client" value={selectedClientId} onChange={handleClientChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 appearance-none">
                        <option value="">-- Selecione um cliente --</option>
                        {clients.map(client => (
                            <option key={client.id} value={client.id}>
                                {client.name}
                            </option>
                        ))}
                    </select>
                    </div>
                </div>
            )}
            <div>
                <label htmlFor="policyNumber" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Selecione a Apólice</label>
                <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><DocumentTextIcon className="h-5 w-5 text-gray-400" /></span>
                <select id="policyNumber" name="policyNumber" value={formData.policyNumber} onChange={handleChange} required disabled={!selectedClientId} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 appearance-none disabled:bg-gray-100 dark:disabled:bg-gray-700/50 disabled:cursor-not-allowed">
                     {activePolicies.length > 0 ? (
                        activePolicies.map(policy => (
                            <option key={policy.id} value={policy.policyNumber}>
                                {policy.policyNumber} - {policy.type}
                            </option>
                        ))
                    ) : (
                        <option value="">{selectedClientId ? 'Nenhuma apólice ativa encontrada' : 'Selecione um cliente primeiro'}</option>
                    )}
                </select>
                </div>
            </div>
            <div>
                <label htmlFor="claimDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Data do Ocorrido</label>
                <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><CalendarIcon className="h-5 w-5 text-gray-400" /></span>
                <input type="date" id="claimDate" name="claimDate" value={formData.claimDate} onChange={handleChange} required max={new Date().toISOString().split('T')[0]} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" />
                </div>
            </div>
            <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Descrição do Problema</label>
                <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none top-4"><ChatBubbleBottomCenterTextIcon className="h-5 w-5 text-gray-400" /></span>
                <textarea id="description" name="description" rows={4} value={formData.description} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" placeholder="Descreva detalhadamente o que aconteceu..." />
                </div>
            </div>
            <div className="mt-8 flex justify-end gap-4">
                <button type="button" onClick={onClose} className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-100 dark:hover:bg-gray-500">Cancelar</button>
                <button type="submit" disabled={!formData.policyNumber} className="px-6 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:bg-red-400 disabled:cursor-not-allowed">Registrar Sinistro</button>
            </div>
            </form>
        )}
      </div>
    </div>
  );
};

export default NewClaimModal;