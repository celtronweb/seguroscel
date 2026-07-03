
import React, { useState, useEffect } from 'react';
import { Quote, User, UserRole, MarketQuote, CompanySettings, InsuranceProduct } from '../types';
import { XMarkIcon, UserIcon, CurrencyDollarIcon, CalendarIcon, TagIcon, EnvelopeIcon, UserPlusIcon, BuildingOffice2Icon, LockClosedIcon } from '@heroicons/react/24/outline';

interface NewQuoteModalProps {
  onClose: () => void;
  onSave: (payload: {
    quoteData: Omit<Quote, 'id' | 'status' | 'companyId' | 'clientName' | 'clientId'>;
    newClientData?: { name: string; email: string };
    existingClientId?: number;
  }) => void;
  clients: User[];
  brokers: User[];
  products: InsuranceProduct[];
  marketQuote?: MarketQuote | null;
  currentUser?: User | null;
  companySettings?: CompanySettings;
}

const NewQuoteModal: React.FC<NewQuoteModalProps> = ({ onClose, onSave, clients, brokers, products, marketQuote, currentUser, companySettings }) => {
  const [formData, setFormData] = useState({
    clientId: clients[0]?.id || 0,
    value: 0,
    productType: '',
    creationDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    brokerId: companySettings?.automation?.defaultBrokerId || brokers[0]?.id || 0,
    insurerName: '',
  });
  
  const [commission, setCommission] = useState(0);

  const [isAddingNewClient, setIsAddingNewClient] = useState(false);
  const [newClientData, setNewClientData] = useState({ name: '', email: '' });

  // If current user is a broker, lock the broker selection to them
  useEffect(() => {
      if (currentUser && currentUser.role === UserRole.BROKER) {
          setFormData(prev => ({ ...prev, brokerId: currentUser.id }));
      }
  }, [currentUser]);
  
  useEffect(() => {
    const product = products.find(p => p.name.toLowerCase() === formData.productType.toLowerCase());
    const newCommission = product && product.commissionRate ? (formData.value * product.commissionRate) / 100 : 0;
    setCommission(newCommission);
  }, [formData.productType, formData.value, products]);


  useEffect(() => {
    if (marketQuote) {
      setFormData(prev => ({
        ...prev,
        productType: marketQuote.productName,
        value: marketQuote.price,
        insurerName: marketQuote.insurerName,
      }));
    }
  }, [marketQuote]);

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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'value' || name === 'brokerId' || name === 'clientId' ? Number(value) : value,
    }));
  };

  const handleProductChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedProductName = e.target.value;
    const selectedProduct = products.find(p => p.name === selectedProductName);
    
    setFormData(prev => ({
        ...prev,
        productType: selectedProductName,
        // Auto-fill value with basePremium if user hasn't entered a value yet or value is 0
        value: (selectedProduct && prev.value === 0) ? selectedProduct.basePremium : prev.value
    }));
  };
  
  const handleNewClientChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setNewClientData(prev => ({ ...prev, [name]: value }));
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { value, productType, creationDate, dueDate, brokerId, clientId, insurerName } = formData;
    
    const quoteData = { value, productType, creationDate, dueDate, brokerId, insurerName, commission };

    if (isAddingNewClient) {
        if (newClientData.name && newClientData.email) {
            onSave({ quoteData, newClientData });
        }
    } else {
        if (clientId) {
            onSave({ quoteData, existingClientId: clientId });
        }
    }
  };

  const isBrokerLocked = currentUser?.role === UserRole.BROKER;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4" onClick={onClose}>
      <div className="relative w-full max-w-lg bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 md:p-8 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-start mb-6">
          <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{marketQuote ? 'Importar e Criar Cotação' : 'Criar Nova Cotação'}</h3>
          <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700" aria-label="Fechar modal">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {isAddingNewClient ? (
              <div className="p-4 border border-blue-200 dark:border-blue-800 rounded-lg space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-semibold text-gray-700 dark:text-gray-200">Novo Cliente</h4>
                    <button type="button" onClick={() => setIsAddingNewClient(false)} className="text-sm text-[var(--color-primary)] hover:underline">Selecionar existente</button>
                  </div>
                   <div>
                        <label htmlFor="newClientName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome do Cliente</label>
                        <div className="relative">
                           <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><UserIcon className="h-5 w-5 text-gray-400" /></span>
                           <input type="text" id="newClientName" name="name" value={newClientData.name} onChange={handleNewClientChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" />
                        </div>
                   </div>
                    <div>
                        <label htmlFor="newClientEmail" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email do Cliente</label>
                        <div className="relative">
                           <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><EnvelopeIcon className="h-5 w-5 text-gray-400" /></span>
                           <input type="email" id="newClientEmail" name="email" value={newClientData.email} onChange={handleNewClientChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" />
                        </div>
                   </div>
              </div>
          ) : (
             <div>
                <label htmlFor="clientId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cliente</label>
                <div className="flex gap-2">
                    <div className="relative flex-grow">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><UserIcon className="h-5 w-5 text-gray-400" /></span>
                        <select id="clientId" name="clientId" value={formData.clientId} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 appearance-none">
                          {clients.map(client => <option key={client.id} value={client.id}>{client.name}</option>)}
                        </select>
                    </div>
                    <button type="button" onClick={() => setIsAddingNewClient(true)} className="flex-shrink-0 flex items-center px-3 py-2 bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600" title="Criar Novo Cliente">
                        <UserPlusIcon className="h-5 w-5" />
                    </button>
                </div>
            </div>
          )}
           <div>
            <label htmlFor="insurerName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome da Seguradora (Opcional)</label>
            <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><BuildingOffice2Icon className="h-5 w-5 text-gray-400" /></span>
                <input type="text" id="insurerName" name="insurerName" value={formData.insurerName} onChange={handleChange} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" placeholder="Ex: Porto Seguro" />
            </div>
          </div>
          <div>
            <label htmlFor="productType" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Produto de Seguro</label>
            <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><TagIcon className="h-5 w-5 text-gray-400" /></span>
                <select 
                    id="productType" 
                    name="productType" 
                    value={formData.productType} 
                    onChange={handleProductChange} 
                    required 
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 appearance-none"
                >
                    <option value="">Selecione um produto...</option>
                    {products.map(p => (
                        <option key={p.id} value={p.name}>
                            {p.name} - {p.category} {p.commissionRate ? `(${p.commissionRate}% com.)` : ''}
                        </option>
                    ))}
                </select>
            </div>
          </div>
          <div>
            <label htmlFor="value" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Valor (R$)</label>
            <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><CurrencyDollarIcon className="h-5 w-5 text-gray-400" /></span>
                <input type="number" id="value" name="value" value={formData.value} onChange={handleChange} required min="0" className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" />
            </div>
          </div>
          {commission > 0 && (
            <div className="p-3 bg-green-50 dark:bg-green-900/50 rounded-md animate-fade-in-up">
                <p className="text-sm text-green-700 dark:text-green-200">
                    Comissão estimada: <span className="font-bold">{commission.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                </p>
            </div>
          )}
          <div>
            <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Data de Vencimento</label>
            <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><CalendarIcon className="h-5 w-5 text-gray-400" /></span>
                <input type="date" id="dueDate" name="dueDate" value={formData.dueDate} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" />
            </div>
          </div>
          <div>
            <label htmlFor="brokerId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Corretor Responsável</label>
            <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    {isBrokerLocked ? <LockClosedIcon className="h-5 w-5 text-gray-400" /> : <UserIcon className="h-5 w-5 text-gray-400" />}
                </span>
                <select 
                    id="brokerId" 
                    name="brokerId" 
                    value={formData.brokerId} 
                    onChange={handleChange} 
                    required 
                    disabled={isBrokerLocked}
                    className={`w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 appearance-none ${isBrokerLocked ? 'bg-gray-100 dark:bg-gray-600 cursor-not-allowed' : ''}`}
                >
                  {brokers.map(broker => <option key={broker.id} value={broker.id}>{broker.name}</option>)}
                </select>
            </div>
          </div>
          <div className="mt-8 flex justify-end gap-4">
            <button type="button" onClick={onClose} className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-100 dark:hover:bg-gray-500">Cancelar</button>
            <button type="submit" className="px-6 py-2 bg-[var(--color-primary)] text-white rounded-md hover:bg-[var(--color-primary-dark)]">Criar Cotação</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewQuoteModal;
