
import React, { useState, useEffect } from 'react';
import { InsurancePolicy, User, UserRole } from '../types';
import { XMarkIcon, DocumentTextIcon, UserIcon, CalendarIcon, CurrencyDollarIcon, TagIcon } from '@heroicons/react/24/outline';

interface NewPolicyModalProps {
  onClose: () => void;
  onSave: (policyData: Omit<InsurancePolicy, 'id' | 'companyId' | 'clientName'>) => void;
  clients: User[];
  brokers: User[];
}

const NewPolicyModal: React.FC<NewPolicyModalProps> = ({ onClose, onSave, clients, brokers }) => {
  const [formData, setFormData] = useState({
    policyNumber: `POL-${Date.now().toString().slice(-6)}`,
    type: 'Automóvel' as InsurancePolicy['type'],
    clientId: clients[0]?.id || 0,
    status: 'Ativa' as InsurancePolicy['status'],
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
    premium: 0,
    brokerId: brokers[0]?.id || 0,
    commission: 0,
  });

  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: (name === 'premium' || name === 'clientId' || name === 'brokerId' || name === 'commission') ? Number(value) : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const client = clients.find(c => c.id === formData.clientId);
    if (!client) return;
    
    const submissionData: Omit<InsurancePolicy, 'id' | 'companyId' | 'clientName'> = {
      ...formData
    };
    onSave(submissionData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4" onClick={onClose}>
      <div className="relative w-full max-w-2xl bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 md:p-8 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-start mb-6">
          <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Registrar Nova Apólice</h3>
          <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700" aria-label="Fechar modal">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="policyNumber" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Número da Apólice</label>
              <div className="relative">
                <DocumentTextIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="text" id="policyNumber" name="policyNumber" value={formData.policyNumber} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" />
              </div>
            </div>
            <div>
                <label htmlFor="clientId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cliente</label>
                <div className="relative">
                    <UserIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <select id="clientId" name="clientId" value={formData.clientId} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 appearance-none">
                        {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>
            </div>
            <div>
                <label htmlFor="brokerId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Corretor</label>
                <div className="relative">
                    <UserIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <select id="brokerId" name="brokerId" value={formData.brokerId} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 appearance-none">
                        {brokers.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                </div>
            </div>
             <div>
                <label htmlFor="type" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tipo de Seguro</label>
                <div className="relative">
                    <TagIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <select id="type" name="type" value={formData.type} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 appearance-none">
                        <option>Automóvel</option>
                        <option>Residencial</option>
                        <option>Vida</option>
                        <option>Empresarial</option>
                    </select>
                </div>
            </div>
             <div>
                <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Data de Início</label>
                <div className="relative">
                    <CalendarIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input type="date" id="startDate" name="startDate" value={formData.startDate} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" />
                </div>
            </div>
            <div>
                <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Data de Fim</label>
                <div className="relative">
                    <CalendarIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input type="date" id="endDate" name="endDate" value={formData.endDate} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" />
                </div>
            </div>
            <div className="md:col-span-1">
                <label htmlFor="premium" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Prêmio (R$)</label>
                <div className="relative">
                    <CurrencyDollarIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input type="number" id="premium" name="premium" value={formData.premium} onChange={handleChange} required min="0" step="0.01" className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" />
                </div>
            </div>
             <div className="md:col-span-1">
                <label htmlFor="commission" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Comissão (R$)</label>
                <div className="relative">
                    <CurrencyDollarIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input type="number" id="commission" name="commission" value={formData.commission} onChange={handleChange} min="0" step="0.01" className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" />
                </div>
            </div>
          </div>
          <div className="mt-8 flex justify-end gap-4">
            <button type="button" onClick={onClose} className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-100 dark:hover:bg-gray-500">Cancelar</button>
            <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Salvar Apólice</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewPolicyModal;