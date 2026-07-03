
import React, { useMemo, useEffect } from 'react';
import { Company, User, InsurancePolicy, Quote, Claim } from '../types';
import { XMarkIcon, UsersIcon, DocumentTextIcon, CurrencyDollarIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import DashboardCard from './DashboardCard';

interface CompanyDetailModalProps {
  company: Company;
  users: User[];
  policies: InsurancePolicy[];
  quotes: Quote[];
  claims: Claim[];
  onClose: () => void;
}

const CompanyDetailModal: React.FC<CompanyDetailModalProps> = ({ company, users, policies, quotes, claims, onClose }) => {
  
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

  const stats = useMemo(() => ({
    totalUsers: users.length,
    activePolicies: policies.filter(p => p.status === 'Ativa').length,
    pendingQuotes: quotes.filter(q => q.status === 'Pendente').length,
    openClaims: claims.filter(c => c.status === 'Em Análise').length,
  }), [users, policies, quotes, claims]);

  const getStatusBadge = (status: Company['subscriptionStatus']) => {
    switch (status) {
      case 'Ativa':
        return <span className="px-2 py-1 text-xs font-semibold leading-5 text-green-800 bg-green-100 rounded-full dark:bg-green-700 dark:text-green-100">{status}</span>;
      case 'Atrasada':
        return <span className="px-2 py-1 text-xs font-semibold leading-5 text-yellow-800 bg-yellow-100 rounded-full dark:bg-yellow-700 dark:text-yellow-100">{status}</span>;
      case 'Cancelada':
        return <span className="px-2 py-1 text-xs font-semibold leading-5 text-red-800 bg-red-100 rounded-full dark:bg-red-700 dark:text-red-100">{status}</span>;
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 md:p-8 transform transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-6">
            <div className="flex items-center">
                <img className="h-16 w-16 rounded-lg object-contain bg-gray-100 dark:bg-gray-700 p-1" src={company.logo} alt={`Logo de ${company.name}`} />
                <div className="ml-4">
                    <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{company.name}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">ID: {company.id}</p>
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
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <DashboardCard title="Usuários" value={stats.totalUsers.toString()} icon={<UsersIcon className="h-6 w-6 text-white" />} color="bg-blue-500" />
            <DashboardCard title="Apólices Ativas" value={stats.activePolicies.toString()} icon={<DocumentTextIcon className="h-6 w-6 text-white" />} color="bg-green-500" />
            <DashboardCard title="Cotações Pendentes" value={stats.pendingQuotes.toString()} icon={<CurrencyDollarIcon className="h-6 w-6 text-white" />} color="bg-yellow-500" />
            <DashboardCard title="Sinistros Abertos" value={stats.openClaims.toString()} icon={<ExclamationTriangleIcon className="h-6 w-6 text-white" />} color="bg-red-500" />
        </div>

        <div>
            <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-3 border-b border-gray-200 dark:border-gray-700 pb-2">
                Detalhes da Assinatura
            </h4>
            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-6 text-sm">
                <div className="sm:col-span-1">
                    <dt className="font-medium text-gray-500 dark:text-gray-400">Plano</dt>
                    <dd className="mt-1 text-gray-900 dark:text-gray-100 font-semibold">{company.plan}</dd>
                </div>
                <div className="sm:col-span-1">
                    <dt className="font-medium text-gray-500 dark:text-gray-400">Status da Assinatura</dt>
                    <dd className="mt-1">{getStatusBadge(company.subscriptionStatus)}</dd>
                </div>
                <div className="sm:col-span-1">
                    <dt className="font-medium text-gray-500 dark:text-gray-400">Mensalidade</dt>
                    <dd className="mt-1 text-gray-900 dark:text-gray-100">{company.monthlyFee.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</dd>
                </div>
                <div className="sm:col-span-1">
                    <dt className="font-medium text-gray-500 dark:text-gray-400">Próximo Vencimento</dt>
                    <dd className="mt-1 text-gray-900 dark:text-gray-100">{new Date(company.nextPaymentDate).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}</dd>
                </div>
                <div className="sm:col-span-2">
                    <dt className="font-medium text-gray-500 dark:text-gray-400">Data de Cadastro</dt>
                    <dd className="mt-1 text-gray-900 dark:text-gray-100">{new Date(company.creationDate).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}</dd>
                </div>
            </dl>
        </div>

        <div className="mt-8">
            <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-3 border-b border-gray-200 dark:border-gray-700 pb-2">
                Informações da Empresa
            </h4>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6 text-sm">
                <div>
                    <dt className="font-medium text-gray-500 dark:text-gray-400">CNPJ</dt>
                    <dd className="mt-1 text-gray-900 dark:text-gray-100">{company.cnpj}</dd>
                </div>
                <div>
                    <dt className="font-medium text-gray-500 dark:text-gray-400">Telefone</dt>
                    <dd className="mt-1 text-gray-900 dark:text-gray-100">{company.phone}</dd>
                </div>
                <div className="sm:col-span-2">
                    <dt className="font-medium text-gray-500 dark:text-gray-400">Endereço</dt>
                    <dd className="mt-1 text-gray-900 dark:text-gray-100">{company.address}</dd>
                </div>
                <div>
                    <dt className="font-medium text-gray-500 dark:text-gray-400">Nome do Responsável</dt>
                    <dd className="mt-1 text-gray-900 dark:text-gray-100">{company.responsibleName}</dd>
                </div>
                <div>
                    <dt className="font-medium text-gray-500 dark:text-gray-400">CPF do Responsável</dt>
                    <dd className="mt-1 text-gray-900 dark:text-gray-100">{company.responsibleCpf}</dd>
                </div>
            </dl>
        </div>

        <div className="mt-8 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-100 dark:hover:bg-gray-500 transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};

export default CompanyDetailModal;
