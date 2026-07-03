
import React, { useState, useEffect } from 'react';
import { InsuranceProduct } from '../types';
import { XMarkIcon, TagIcon, CurrencyDollarIcon, ChatBubbleBottomCenterTextIcon } from '@heroicons/react/24/outline';

interface NewProductModalProps {
  onClose: () => void;
  onSave: (productData: Omit<InsuranceProduct, 'id'>) => void;
  productToEdit?: InsuranceProduct | null;
}

const NewProductModal: React.FC<NewProductModalProps> = ({ onClose, onSave, productToEdit }) => {
  const [formData, setFormData] = useState({
    name: '',
    category: 'Automóvel' as InsuranceProduct['category'],
    description: '',
    basePremium: 0,
    commissionRate: 0,
  });

  useEffect(() => {
    if (productToEdit) {
      setFormData({
        name: productToEdit.name,
        category: productToEdit.category,
        description: productToEdit.description,
        basePremium: productToEdit.basePremium,
        commissionRate: productToEdit.commissionRate || 0,
      });
    }
  }, [productToEdit]);
  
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
    setFormData(prev => ({
      ...prev,
      [name]: name === 'basePremium' || name === 'commissionRate' ? parseFloat(value) || 0 : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4" onClick={onClose}>
      <div className="relative w-full max-w-lg bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 md:p-8" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-start mb-6">
          <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{productToEdit ? 'Editar Produto' : 'Adicionar Novo Produto'}</h3>
          <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700" aria-label="Fechar modal">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome do Produto</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><TagIcon className="h-5 w-5 text-gray-400" /></span>
              <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" placeholder="Ex: Seguro Auto Total" />
            </div>
          </div>
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Categoria</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><TagIcon className="h-5 w-5 text-gray-400" /></span>
              <select id="category" name="category" value={formData.category} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 appearance-none">
                <option>Automóvel</option>
                <option>Residencial</option>
                <option>Vida</option>
                <option>Empresarial</option>
                <option>Outros</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="basePremium" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Prêmio Base (R$)</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><CurrencyDollarIcon className="h-5 w-5 text-gray-400" /></span>
                <input type="number" id="basePremium" name="basePremium" value={formData.basePremium} onChange={handleChange} required min="0" className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" />
              </div>
            </div>
            <div>
              <label htmlFor="commissionRate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Taxa de Comissão (%)</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><CurrencyDollarIcon className="h-5 w-5 text-gray-400" /></span>
                <input type="number" id="commissionRate" name="commissionRate" value={formData.commissionRate} onChange={handleChange} min="0" max="100" step="0.1" className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" placeholder="Ex: 15"/>
              </div>
            </div>
          </div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Descrição</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none top-4"><ChatBubbleBottomCenterTextIcon className="h-5 w-5 text-gray-400" /></span>
              <textarea id="description" name="description" rows={3} value={formData.description} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" placeholder="Breve descrição do produto e suas coberturas." />
            </div>
          </div>
          <div className="mt-8 flex justify-end gap-4">
            <button type="button" onClick={onClose} className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-100 dark:hover:bg-gray-500">Cancelar</button>
            <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">{productToEdit ? 'Salvar Alterações' : 'Salvar Produto'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewProductModal;