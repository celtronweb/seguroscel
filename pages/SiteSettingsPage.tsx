
import React, { useState } from 'react';
import { SiteContent, UsefulLink } from '../types';
import { TrashIcon, PlusIcon, PencilIcon } from '@heroicons/react/24/outline';

interface SiteSettingsPageProps {
  siteContent: SiteContent;
  onSave: (updatedContent: SiteContent) => void;
}

const SiteSettingsPage: React.FC<SiteSettingsPageProps> = ({ siteContent, onSave }) => {
  const [formData, setFormData] = useState<SiteContent>(siteContent);
  const [linkToEdit, setLinkToEdit] = useState<UsefulLink | null>(null);
  const [newLink, setNewLink] = useState({ title: '', url: '' });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name.startsWith('socials.')) {
        const socialKey = name.split('.')[1];
        setFormData(prev => ({ ...prev, socials: { ...prev.socials, [socialKey]: value }}));
    } else {
        setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleLinkChange = (id: string, field: 'title' | 'url', value: string) => {
    setFormData(prev => ({
      ...prev,
      usefulLinks: prev.usefulLinks.map(link => link.id === id ? { ...link, [field]: value } : link)
    }));
  };
  
  const handleRemoveLink = (id: string) => {
    setFormData(prev => ({ ...prev, usefulLinks: prev.usefulLinks.filter(link => link.id !== id) }));
  };

  const handleAddLink = () => {
      if (newLink.title && newLink.url) {
          const link: UsefulLink = { ...newLink, id: `ul-${Date.now()}` };
          setFormData(prev => ({...prev, usefulLinks: [...prev.usefulLinks, link]}));
          setNewLink({title: '', url: ''});
      }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div>
      <h4 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-6">Configurações do Conteúdo do Site Público</h4>
      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Seção "Quem Somos"</h5>
          <textarea name="aboutUs" rows={5} value={formData.aboutUs} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Página de Termos de Serviço</h5>
          <textarea name="termsOfService" rows={8} value={formData.termsOfService} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Página de Política de Privacidade</h5>
          <textarea name="privacyPolicy" rows={8} value={formData.privacyPolicy} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Página de Carreiras</h5>
          <textarea name="careers" rows={8} value={formData.careers} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Informações de Contato</h5>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input name="contactEmail" value={formData.contactEmail} onChange={handleChange} placeholder="Email" className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
            <input name="contactPhone" value={formData.contactPhone} onChange={handleChange} placeholder="Telefone" className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
            <div className="md:col-span-2">
              <input name="contactAddress" value={formData.contactAddress} onChange={handleChange} placeholder="Endereço" className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Links Úteis</h5>
            <div className="space-y-3">
                {formData.usefulLinks.map(link => (
                    <div key={link.id} className="flex items-center gap-2">
                        <input value={link.title} onChange={(e) => handleLinkChange(link.id, 'title', e.target.value)} placeholder="Título" className="flex-1 p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"/>
                        <input value={link.url} onChange={(e) => handleLinkChange(link.id, 'url', e.target.value)} placeholder="URL" className="flex-1 p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"/>
                        <button type="button" onClick={() => handleRemoveLink(link.id)} className="p-2 text-red-500 hover:text-red-700"><TrashIcon className="h-5 w-5"/></button>
                    </div>
                ))}
                <div className="flex items-center gap-2 pt-3 border-t border-gray-200 dark:border-gray-700">
                    <input value={newLink.title} onChange={(e) => setNewLink(p => ({...p, title: e.target.value}))} placeholder="Novo Título" className="flex-1 p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"/>
                    <input value={newLink.url} onChange={(e) => setNewLink(p => ({...p, url: e.target.value}))} placeholder="Nova URL" className="flex-1 p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"/>
                    <button type="button" onClick={handleAddLink} className="p-2 text-green-500 hover:text-green-700"><PlusIcon className="h-5 w-5"/></button>
                </div>
            </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Redes Sociais</h5>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <input name="socials.twitter" value={formData.socials.twitter} onChange={handleChange} placeholder="URL Twitter/X" className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                <input name="socials.linkedin" value={formData.socials.linkedin} onChange={handleChange} placeholder="URL LinkedIn" className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                <input name="socials.facebook" value={formData.socials.facebook} onChange={handleChange} placeholder="URL Facebook" className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
            </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Salvar Alterações</button>
        </div>
      </form>
    </div>
  );
};

export default SiteSettingsPage;
