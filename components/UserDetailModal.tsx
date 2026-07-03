
import React, { useMemo, useEffect, useState } from 'react';
import { User, Quote, InsurancePolicy, UserRole } from '../types';
import { XMarkIcon, DocumentTextIcon, CurrencyDollarIcon, ArrowDownTrayIcon, UserIcon, EnvelopeIcon, ShieldCheckIcon, ArrowTrendingUpIcon, ArrowTrendingDownIcon } from '@heroicons/react/24/outline';

interface UserDetailModalProps {
  user: User;
  quotes: Quote[];
  policies: InsurancePolicy[];
  onClose: () => void;
  isInitiallyEditing?: boolean;
  onSave?: (updatedUser: User) => void;
}

const UserDetailModal: React.FC<UserDetailModalProps> = ({ user, quotes, policies, onClose, isInitiallyEditing = false, onSave }) => {
  const [isEditing, setIsEditing] = useState(isInitiallyEditing);
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    role: user.role,
  });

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

  useEffect(() => {
    setIsEditing(isInitiallyEditing);
    setFormData({
        name: user.name,
        email: user.email,
        role: user.role,
    });
  }, [user, isInitiallyEditing]);

  const userQuotes = useMemo(() => {
    return quotes.filter(q => q.clientName === user.name);
  }, [user, quotes]);

  const userPolicies = useMemo(() => {
    return policies.filter(d => d.clientId === user.id);
  }, [user, policies]);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
      if (onSave) {
          onSave({ ...user, ...formData });
      }
  };

  const handleCancelEdit = () => {
    if (isInitiallyEditing) {
        onClose();
    } else {
        setIsEditing(false);
        setFormData({
            name: user.name,
            email: user.email,
            role: user.role,
        });
    }
  };
  
  const getStatusBadge = (status: Quote['status'] | InsurancePolicy['status']) => {
    switch (status) {
      case 'Aprovada':
        return <span className="px-2 py-1 text-xs font-semibold leading-5 text-green-800 bg-green-100 rounded-full dark:bg-green-700 dark:text-green-100">Aprovada</span>;
      case 'Pendente':
        return <span className="px-2 py-1 text-xs font-semibold leading-5 text-yellow-800 bg-yellow-100 rounded-full dark:bg-yellow-700 dark:text-yellow-100">Pendente</span>;
      case 'Rejeitada':
        return <span className="px-2 py-1 text-xs font-semibold leading-5 text-red-800 bg-red-100 rounded-full dark:bg-red-700 dark:text-red-100">Rejeitada</span>;
      case 'Ativa':
        return <span className="px-2 py-1 text-xs font-semibold leading-5 text-green-800 bg-green-100 rounded-full dark:bg-green-700 dark:text-green-100">Ativa</span>;
      case 'Cancelada':
        return <span className="px-2 py-1 text-xs font-semibold leading-5 text-gray-800 bg-gray-100 rounded-full dark:bg-gray-600 dark:text-gray-200">Cancelada</span>;
      case 'Vencida':
        return <span className="px-2 py-1 text-xs font-semibold leading-5 text-red-800 bg-red-100 rounded-full dark:bg-red-700 dark:text-red-100">Vencida</span>;

    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 z-40 flex justify-center items-center p-4"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 md:p-8 transform transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-6">
            <div className="flex items-center">
                <img className="h-16 w-16 rounded-full object-cover" src={user.avatar} alt={`Avatar de ${user.name}`} />
                <div className="ml-4">
                    {isEditing ? (
                        <div className="space-y-2">
                             <label htmlFor="name" className="sr-only">Nome</label>
                             <input 
                                id="name"
                                name="name"
                                type="text"
                                value={formData.name}
                                onChange={handleInputChange}
                                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 text-2xl font-bold"
                             />
                              <label htmlFor="email" className="sr-only">Email</label>
                             <input 
                                id="email"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 text-sm"
                             />
                        </div>
                    ) : (
                        <>
                            <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{user.name}</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
                        </>
                    )}
                </div>
            </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
            aria-label="Fechar modal"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <div className="space-y-8">
          {isEditing ? (
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Função
              </label>
               <div className="relative">
                 <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <ShieldCheckIcon className="h-5 w-5 text-gray-400" />
                </span>
                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  required
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 appearance-none"
                >
                  <option value={UserRole.CLIENT}>Cliente</option>
                  <option value={UserRole.BROKER}>Corretor</option>
                  <option value={UserRole.ADMIN}>Administrador</option>
                </select>
              </div>
            </div>
          ) : (
            <>
            <div>
                <h4 className="flex items-center text-lg font-semibold text-gray-700 dark:text-gray-200 mb-3">
                    <CurrencyDollarIcon className="h-6 w-6 mr-2 text-blue-500"/>
                    Cotações Associadas
                </h4>
                <div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-lg">
                    {userQuotes.length > 0 ? (
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                             <thead className="bg-gray-50 dark:bg-gray-700">
                                <tr>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">ID</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Valor</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Vencimento</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                {userQuotes.map(quote => (
                                    <tr key={quote.id}>
                                        <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{quote.id}</td>
                                        <td className="px-4 py-3 text-sm">{getStatusBadge(quote.status)}</td>
                                        <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-300">{quote.value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                                        <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-300">{new Date(quote.dueDate).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p className="p-4 text-center text-sm text-gray-500 dark:text-gray-400">Nenhuma cotação encontrada para este cliente.</p>
                    )}
                </div>
            </div>
            <div>
                 <h4 className="flex items-center text-lg font-semibold text-gray-700 dark:text-gray-200 mb-3">
                    <DocumentTextIcon className="h-6 w-6 mr-2 text-green-500"/>
                    Apólices Associadas
                </h4>
                <div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-lg">
                    {userPolicies.length > 0 ? (
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                             <thead className="bg-gray-50 dark:bg-gray-700">
                                <tr>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Apólice</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Tipo</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ação</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                {userPolicies.map(doc => (
                                    <tr key={doc.id}>
                                        <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{doc.policyNumber}</td>
                                        <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-300">{doc.type}</td>
                                        <td className="px-4 py-3 text-sm">{getStatusBadge(doc.status)}</td>
                                        <td className="px-4 py-3 text-right">
                                            <button className="inline-flex items-center text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-200 text-sm">
                                                <ArrowDownTrayIcon className="h-4 w-4 mr-1"/>
                                                Baixar
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                         <p className="p-4 text-center text-sm text-gray-500 dark:text-gray-400">Nenhuma apólice encontrada para este cliente.</p>
                    )}
                </div>
            </div>

            {/* Seção de Ações e Investimentos */}
            <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                <h4 className="flex items-center text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4">
                    <CurrencyDollarIcon className="h-6 w-6 mr-2 text-purple-500"/>
                    Carteira de Investimentos (Simulação)
                </h4>
                <div className="flex flex-col sm:flex-row gap-4">
                    <button 
                        onClick={() => alert('Ordem de COMPRA enviada para o broker!')}
                        className="flex-1 flex items-center justify-center px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-all shadow-sm hover:shadow-md active:scale-95"
                    >
                        <ArrowTrendingUpIcon className="h-5 w-5 mr-2" />
                        <span className="font-medium">Comprar Ações</span>
                    </button>
                    <button 
                        onClick={() => alert('Ordem de VENDA enviada para o broker!')}
                        className="flex-1 flex items-center justify-center px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-all shadow-sm hover:shadow-md active:scale-95"
                    >
                        <ArrowTrendingDownIcon className="h-5 w-5 mr-2" />
                        <span className="font-medium">Vender Ações</span>
                    </button>
                </div>
            </div>
            </>
          )}
        </div>

        <div className="mt-8 flex justify-end gap-4">
            {isEditing ? (
                <>
                    <button
                        onClick={handleCancelEdit}
                        className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-100 dark:hover:bg-gray-500 transition-colors"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={handleSave}
                        className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                        Salvar Alterações
                    </button>
                </>
            ) : (
                <>
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-100 dark:hover:bg-gray-500 transition-colors"
                    >
                        Fechar
                    </button>
                    {onSave && (
                         <button
                            onClick={() => setIsEditing(true)}
                            className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
                        >
                            Editar Usuário
                        </button>
                    )}
                </>
            )}
        </div>
      </div>
    </div>
  );
};

export default UserDetailModal;
