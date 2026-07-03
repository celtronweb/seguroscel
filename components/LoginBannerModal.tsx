import React, { useState, useEffect } from 'react';
import { LoginScreenBanner } from '../types';
import { XMarkIcon } from '@heroicons/react/24/outline';

interface LoginBannerModalProps {
  onClose: () => void;
  onSave: (bannerData: Omit<LoginScreenBanner, 'id' | 'companyId'>) => void;
  bannerToEdit?: LoginScreenBanner | null;
}

const LoginBannerModal: React.FC<LoginBannerModalProps> = ({ onClose, onSave, bannerToEdit }) => {
  const [formData, setFormData] = useState({
    type: 'announcement' as LoginScreenBanner['type'],
    title: '',
    message: '',
    imageUrl: '',
    linkUrl: '',
    isActive: true,
  });

  useEffect(() => {
    if (bannerToEdit) {
      setFormData({
        type: bannerToEdit.type,
        title: bannerToEdit.title,
        message: bannerToEdit.message,
        imageUrl: bannerToEdit.imageUrl || '',
        linkUrl: bannerToEdit.linkUrl || '',
        isActive: bannerToEdit.isActive,
      });
    }
  }, [bannerToEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const isCheckbox = type === 'checkbox';
    setFormData(prev => ({ ...prev, [name]: isCheckbox ? (e.target as HTMLInputElement).checked : value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4" onClick={onClose}>
      <div className="relative w-full max-w-lg bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 md:p-8 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-start mb-6">
          <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{bannerToEdit ? 'Editar Banner' : 'Novo Banner'}</h3>
          <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700" aria-label="Fechar modal"><XMarkIcon className="h-6 w-6" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Título</label>
            <input type="text" name="title" value={formData.title} onChange={handleChange} required className="mt-1 w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
          </div>
          <div>
            <label htmlFor="message" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Mensagem</label>
            <textarea name="message" rows={3} value={formData.message} onChange={handleChange} required className="mt-1 w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="type" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Tipo</label>
              <select name="type" value={formData.type} onChange={handleChange} className="mt-1 w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                <option value="announcement">Anúncio</option>
                <option value="sponsorship">Patrocínio</option>
                <option value="advertisement">Publicidade</option>
              </select>
            </div>
             <div>
              <label htmlFor="imageUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300">URL da Imagem (Opcional)</label>
              <input type="text" name="imageUrl" value={formData.imageUrl} onChange={handleChange} className="mt-1 w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
            </div>
          </div>
          <div>
            <label htmlFor="linkUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300">URL do Link (Opcional)</label>
            <input type="text" name="linkUrl" value={formData.linkUrl} onChange={handleChange} className="mt-1 w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
          </div>
           <div className="flex items-center">
              <input id="isActive" name="isActive" type="checkbox" checked={formData.isActive} onChange={handleChange} className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
              <label htmlFor="isActive" className="ml-3 block text-sm text-gray-900 dark:text-gray-300">Ativo</label>
          </div>
          <div className="mt-6 flex justify-end gap-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-100 dark:hover:bg-gray-500">Cancelar</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Salvar Banner</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginBannerModal;
