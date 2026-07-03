
import React, { useState, useEffect } from 'react';
import { Quote } from '../types';
import { XMarkIcon, CalendarIcon, UserIcon, CurrencyDollarIcon, CheckCircleIcon, XCircleIcon, ClockIcon, ArrowTopRightOnSquareIcon } from '@heroicons/react/24/outline';

interface QuoteDetailModalProps {
  quote: Quote;
  onClose: () => void;
  isEditable?: boolean;
  onSave?: (updatedQuote: Quote) => void;
}

export const QuoteDetailModal: React.FC<QuoteDetailModalProps> = ({ quote, onClose, isEditable = false, onSave }) => {
    const [editedQuote, setEditedQuote] = useState<Quote>(quote);

    useEffect(() => {
        setEditedQuote(quote);
    }, [quote]);
    
    // Mock history based on current status
    const getMockHistory = (q: Quote) => {
        const creationDate = new Date(q.creationDate);
        const history = [{ status: 'Pendente', date: q.creationDate, description: 'Cotação criada e enviada para análise.' }];

        if (q.status === 'Aprovada') {
            const approvalDate = new Date(creationDate.setDate(creationDate.getDate() + 2)).toISOString().split('T')[0];
            history.push({ status: 'Aprovada', date: approvalDate, description: 'Cotação aprovada pelo cliente.' });
        } else if (q.status === 'Rejeitada') {
            const rejectionDate = new Date(creationDate.setDate(creationDate.getDate() + 1)).toISOString().split('T')[0];
            history.push({ status: 'Rejeitada', date: rejectionDate, description: 'Cotação rejeitada.' });
        }
        return history.reverse(); // Show most recent first
    };

    const history = getMockHistory(quote);

    const getStatusBadge = (status: Quote['status']) => {
        switch (status) {
            case 'Aprovada':
                return <span className="px-2 py-1 text-xs font-semibold leading-5 text-green-800 bg-green-100 rounded-full dark:bg-green-700 dark:text-green-100">Aprovada</span>;
            case 'Pendente':
                return <span className="px-2 py-1 text-xs font-semibold leading-5 text-yellow-800 bg-yellow-100 rounded-full dark:bg-yellow-700 dark:text-yellow-100">Pendente</span>;
            case 'Rejeitada':
                return <span className="px-2 py-1 text-xs font-semibold leading-5 text-red-800 bg-red-100 rounded-full dark:bg-red-700 dark:text-red-100">Rejeitada</span>;
        }
    };
    
    const getHistoryIcon = (status: Quote['status']) => {
        switch (status) {
            case 'Aprovada':
                return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
            case 'Pendente':
                return <ClockIcon className="h-5 w-5 text-yellow-500" />;
            case 'Rejeitada':
                return <XCircleIcon className="h-5 w-5 text-red-500" />;
        }
    }

    const isQuoteOverdue = (q: Quote) => {
        if (q.status !== 'Pendente') return false;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const [year, month, day] = q.dueDate.split('-').map(Number);
        const dueDate = new Date(year, month - 1, day);
        return dueDate < today;
    };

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

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setEditedQuote(prev => ({
            ...prev,
            [name]: name === 'value' ? parseFloat(value) || 0 : value,
        }));
    };

    const handleSave = () => {
        if (onSave) {
            onSave(editedQuote);
        }
    };
    
    const handleOpenInsurer = () => {
        if (quote.insurerName) {
            const searchQuery = encodeURIComponent(`${quote.insurerName} ${quote.productType}`);
            window.open(`https://www.google.com/search?q=${searchQuery}`, '_blank', 'noopener,noreferrer');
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
                className="relative w-full max-w-2xl bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 md:p-8 transform transition-all max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                            Detalhes da Cotação <span className="text-blue-600 dark:text-blue-400">{quote.id}</span>
                        </h3>
                        {isQuoteOverdue(quote) && <p className="text-sm font-semibold text-red-500 animate-pulse">Esta cotação está vencida!</p>}
                    </div>
                    <button 
                        onClick={onClose}
                        className="p-1 rounded-full text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                        aria-label="Fechar modal"
                    >
                        <XMarkIcon className="h-6 w-6" />
                    </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Left Column: Details */}
                    <div className="space-y-4">
                        <div className="flex items-center">
                            <UserIcon className="h-5 w-5 text-gray-500 dark:text-gray-400 mr-3"/>
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Cliente</p>
                                <p className="font-semibold text-gray-800 dark:text-gray-100">{quote.clientName}</p>
                            </div>
                        </div>
                        <div className="flex items-center">
                            <CalendarIcon className="h-5 w-5 text-gray-500 dark:text-gray-400 mr-3"/>
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Data de Vencimento</p>
                                {isEditable ? (
                                    <input type="date" name="dueDate" value={editedQuote.dueDate} onChange={handleChange} className="w-full p-1 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"/>
                                ) : (
                                    <p className="font-semibold text-gray-800 dark:text-gray-100">{new Date(quote.dueDate).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}</p>
                                )}
                            </div>
                        </div>
                        <div className="flex items-center">
                            <CurrencyDollarIcon className="h-5 w-5 text-gray-500 dark:text-gray-400 mr-3"/>
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Valor</p>
                                 {isEditable ? (
                                    <input type="number" name="value" value={editedQuote.value} onChange={handleChange} className="w-full p-1 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"/>
                                ) : (
                                    <p className="font-semibold text-gray-800 dark:text-gray-100">{quote.value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                                )}
                            </div>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Status Atual</p>
                            {getStatusBadge(quote.status)}
                        </div>
                         {quote.insurerName && (
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Seguradora Parceira</p>
                                <button onClick={handleOpenInsurer} className="flex items-center text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400">
                                    {quote.insurerName}
                                    <ArrowTopRightOnSquareIcon className="h-4 w-4 ml-1.5"/>
                                </button>
                            </div>
                         )}
                    </div>

                    {/* Right Column: History */}
                    <div>
                        <h4 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Histórico</h4>
                        <ul className="space-y-4">
                            {history.map((item, index) => (
                                <li key={index} className="flex items-start">
                                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center mr-3">
                                        {getHistoryIcon(item.status as Quote['status'])}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-sm text-gray-800 dark:text-gray-100">{item.status}</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(item.date).toLocaleString('pt-BR', {dateStyle: 'short', timeStyle: 'short'})}</p>
                                        <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">{item.description}</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
                
                <div className="mt-8 flex justify-end gap-4">
                    <button onClick={onClose} className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-100 dark:hover:bg-gray-500">
                        Fechar
                    </button>
                    {isEditable && onSave && (
                        <button onClick={handleSave} className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                            Salvar Alterações
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};
