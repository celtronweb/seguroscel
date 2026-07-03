
import React, { useEffect } from 'react';
import { MarketQuote } from '../types';
import { XMarkIcon, InformationCircleIcon } from '@heroicons/react/24/outline';

interface ImportQuoteModalProps {
  quote: MarketQuote;
  onClose: () => void;
  onConfirm: () => void;
}

const ImportQuoteModal: React.FC<ImportQuoteModalProps> = ({ quote, onClose, onConfirm }) => {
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

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
      aria-labelledby="import-modal-title"
    >
      <div
        className="relative w-full max-w-lg bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 transform transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:flex sm:items-start">
          <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900 sm:mx-0 sm:h-10 sm:w-10">
            <InformationCircleIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          </div>
          <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
            <div className="flex justify-between items-center">
                <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-gray-100" id="import-modal-title">
                Confirmar Importação de Cotação
                </h3>
                 <button
                    onClick={onClose}
                    className="-mt-2 -mr-2 p-1 rounded-full text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                    aria-label="Fechar"
                >
                    <XMarkIcon className="h-6 w-6" />
                </button>
            </div>
            <div className="mt-4">
              <p className="text-sm text-gray-500 dark:text-gray-300">
                Você está prestes a importar os dados da seguinte cotação para o seu sistema. Por favor, revise os detalhes abaixo:
              </p>
            </div>
            <div className="mt-4 border-t border-b border-gray-200 dark:border-gray-700 divide-y divide-gray-200 dark:divide-gray-700">
                <div className="py-3 flex justify-between text-sm">
                    <dt className="font-medium text-gray-600 dark:text-gray-300">Seguradora</dt>
                    <dd className="text-gray-800 dark:text-gray-100">{quote.insurerName}</dd>
                </div>
                 <div className="py-3 flex justify-between text-sm">
                    <dt className="font-medium text-gray-600 dark:text-gray-300">Produto</dt>
                    <dd className="text-gray-800 dark:text-gray-100">{quote.productName}</dd>
                </div>
                <div className="py-3 flex justify-between text-sm">
                    <dt className="font-medium text-gray-600 dark:text-gray-300">Cobertura</dt>
                    <dd className="text-gray-800 dark:text-gray-100">{quote.coverage.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</dd>
                </div>
                 <div className="py-3 flex justify-between text-sm">
                    <dt className="font-medium text-gray-600 dark:text-gray-300">Preço (Prêmio)</dt>
                    <dd className="font-semibold text-blue-600 dark:text-blue-400">{quote.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</dd>
                </div>
            </div>
          </div>
        </div>
        <div className="mt-5 sm:mt-6 sm:flex sm:flex-row-reverse gap-3">
          <button
            type="button"
            className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:w-auto sm:text-sm"
            onClick={onConfirm}
          >
            Confirmar Importação
          </button>
          <button
            type="button"
            className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-500 shadow-sm px-4 py-2 bg-white dark:bg-gray-700 text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:w-auto sm:text-sm"
            onClick={onClose}
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImportQuoteModal;