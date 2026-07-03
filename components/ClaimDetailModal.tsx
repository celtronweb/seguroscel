
import React, { useState, useEffect } from 'react';
import { Claim } from '../types';
import { XMarkIcon, CalendarIcon, UserIcon, DocumentTextIcon } from '@heroicons/react/24/outline';

interface ClaimDetailModalProps {
  claim: Claim;
  onClose: () => void;
  onSave: (updatedClaim: Claim) => void;
}

const ClaimDetailModal: React.FC<ClaimDetailModalProps> = ({ claim, onClose, onSave }) => {
    const [status, setStatus] = useState<Claim['status']>(claim.status);
    const [notes, setNotes] = useState('');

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

    const handleSave = () => {
        onSave({ ...claim, status });
    };

    const getStatusBadge = (s: Claim['status']) => {
        switch (s) {
            case 'Aprovado':
                return <span className="px-2 py-1 text-xs font-semibold leading-5 text-green-800 bg-green-100 rounded-full dark:bg-green-700 dark:text-green-100">Aprovado</span>;
            case 'Em Análise':
                return <span className="px-2 py-1 text-xs font-semibold leading-5 text-blue-800 bg-blue-100 rounded-full dark:bg-blue-700 dark:text-blue-100">Em Análise</span>;
            case 'Negado':
                return <span className="px-2 py-1 text-xs font-semibold leading-5 text-red-800 bg-red-100 rounded-full dark:bg-red-700 dark:text-red-100">Negado</span>;
        }
    };

    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div 
                className="relative w-full max-w-2xl bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 md:p-8 transform transition-all"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-start mb-6">
                    <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                        Análise de Sinistro <span className="text-blue-600 dark:text-blue-400">{claim.id}</span>
                    </h3>
                    <button 
                        onClick={onClose}
                        className="p-1 rounded-full text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                        aria-label="Fechar modal"
                    >
                        <XMarkIcon className="h-6 w-6" />
                    </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 mb-6 text-sm">
                    <div className="flex items-start">
                        <UserIcon className="h-5 w-5 text-gray-500 dark:text-gray-400 mr-3 mt-1"/>
                        <div>
                            <p className="font-semibold text-gray-700 dark:text-gray-200">Cliente</p>
                            <p className="text-gray-600 dark:text-gray-300">{claim.clientName}</p>
                        </div>
                    </div>
                     <div className="flex items-start">
                        <DocumentTextIcon className="h-5 w-5 text-gray-500 dark:text-gray-400 mr-3 mt-1"/>
                        <div>
                            <p className="font-semibold text-gray-700 dark:text-gray-200">Nº da Apólice</p>
                            <p className="text-gray-600 dark:text-gray-300">{claim.policyNumber}</p>
                        </div>
                    </div>
                     <div className="flex items-start">
                        <CalendarIcon className="h-5 w-5 text-gray-500 dark:text-gray-400 mr-3 mt-1"/>
                        <div>
                            <p className="font-semibold text-gray-700 dark:text-gray-200">Data do Sinistro</p>
                            <p className="text-gray-600 dark:text-gray-300">{new Date(claim.claimDate).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}</p>
                        </div>
                    </div>
                     <div className="flex items-start">
                        <div className="mr-3 mt-1">{getStatusBadge(claim.status)}</div>
                        <div>
                            <p className="font-semibold text-gray-700 dark:text-gray-200">Status Atual</p>
                        </div>
                    </div>
                    <div className="sm:col-span-2">
                         <p className="font-semibold text-gray-700 dark:text-gray-200 mb-1">Descrição do Ocorrido</p>
                         <p className="text-gray-600 dark:text-gray-300 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-md border border-gray-200 dark:border-gray-600">
                           {claim.description}
                         </p>
                    </div>
                </div>

                <div className="border-t border-gray-200 dark:border-gray-700 pt-6 space-y-4">
                    <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Ações da Análise</h4>
                    <div>
                        <label htmlFor="status" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Alterar Status</label>
                        <select
                            id="status"
                            value={status}
                            onChange={(e) => setStatus(e.target.value as Claim['status'])}
                            className="w-full sm:w-1/2 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
                        >
                            <option value="Em Análise">Em Análise</option>
                            <option value="Aprovado">Aprovado</option>
                            <option value="Negado">Negado</option>
                        </select>
                    </div>
                    <div>
                         <label htmlFor="notes" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Notas Internas / Justificativa</label>
                         <textarea
                            id="notes"
                            rows={4}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
                            placeholder="Adicione observações sobre a análise, motivos da decisão, etc."
                         />
                    </div>
                </div>

                 <div className="mt-8 flex justify-end gap-4">
                    <button 
                        onClick={onClose}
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
                </div>
            </div>
        </div>
    );
};

export default ClaimDetailModal;