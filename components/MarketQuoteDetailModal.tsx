
import React, { useEffect } from 'react';
import { MarketQuote } from '../types';
import { XMarkIcon, BuildingOffice2Icon, ShieldCheckIcon, CurrencyDollarIcon, CheckCircleIcon, ArrowTopRightOnSquareIcon } from '@heroicons/react/24/outline';

interface MarketQuoteDetailModalProps {
  quote: MarketQuote;
  onClose: () => void;
}

const MarketQuoteDetailModal: React.FC<MarketQuoteDetailModalProps> = ({ quote, onClose }) => {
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
    
    const handleOpenInsurer = () => {
        const searchQuery = encodeURIComponent(`${quote.insurerName} ${quote.productName}`);
        window.open(`https://www.google.com/search?q=${searchQuery}`, '_blank', 'noopener,noreferrer');
    };


    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div 
                className="relative w-full max-w-lg bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 md:p-8 transform transition-all"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                           {quote.insurerName}
                        </h3>
                         <p className="text-md text-gray-600 dark:text-gray-300">{quote.productName}</p>
                    </div>
                    <button 
                        onClick={onClose}
                        className="p-1 rounded-full text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                        aria-label="Fechar modal"
                    >
                        <XMarkIcon className="h-6 w-6" />
                    </button>
                </div>

                <div className="space-y-4 text-sm">
                    <div className="flex items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                        <ShieldCheckIcon className="h-6 w-6 text-gray-500 dark:text-gray-400 mr-4"/>
                        <div>
                            <p className="font-semibold text-gray-700 dark:text-gray-200">Cobertura</p>
                            <p className="text-lg font-bold text-gray-800 dark:text-gray-100">{quote.coverage.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                        </div>
                    </div>
                    <div className="flex items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                        <CurrencyDollarIcon className="h-6 w-6 text-gray-500 dark:text-gray-400 mr-4"/>
                        <div>
                            <p className="font-semibold text-gray-700 dark:text-gray-200">Prêmio Anual</p>
                            <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{quote.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                        </div>
                    </div>
                     <div>
                        <h4 className="font-semibold text-gray-700 dark:text-gray-200 mb-2">Principais Características</h4>
                        <ul className="space-y-2">
                           {quote.features.map((feature, idx) => (
                                <li key={idx} className="flex items-start">
                                    <CheckCircleIcon className="h-5 w-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
                                    <span className="text-gray-600 dark:text-gray-300">{feature}</span>
                                </li>
                           ))}
                        </ul>
                     </div>
                </div>

                 <div className="mt-8 flex justify-end gap-4">
                    <button
                        onClick={handleOpenInsurer}
                        className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                    >
                        <ArrowTopRightOnSquareIcon className="h-5 w-5 mr-2" /> Pesquisar
                    </button>
                    <button 
                        onClick={onClose}
                        className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    >
                        Fechar
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MarketQuoteDetailModal;