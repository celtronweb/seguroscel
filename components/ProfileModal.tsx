import React, { useState, useEffect, useRef } from 'react';
import { User, UserRole } from '../types';
import { XMarkIcon, UserIcon, EnvelopeIcon, PhoneIcon, KeyIcon, CameraIcon, CurrencyDollarIcon } from '@heroicons/react/24/outline';

// Helper to avoid circular dependency with App.tsx
const encryptPassword = (password: string) => btoa(password);

interface ProfileModalProps {
  user: User;
  onClose: () => void;
  onSave: (updatedUser: User) => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ user, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: user.name || '',
    email: user.email || '',
    phone: user.phone || '',
    password: '',
    avatar: user.avatar || '',
    brokerContactEmail: user.brokerContactEmail || '',
    salesGoal: user.salesGoal || '',
  });

  const [emailError, setEmailError] = useState('');
  const [isEmailValid, setIsEmailValid] = useState(true);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    if (name === 'phone') {
      if (!/^[0-9()+\- ]*$/.test(value)) {
        return;
      }
    }

    if (name === 'salesGoal') {
        setFormData(prev => ({ ...prev, [name]: value === '' ? '' : Number(value) }));
    } else {
        setFormData(prev => ({ ...prev, [name]: value }));
    }

    if (name === 'email') {
        const isValid = validateEmail(value);
        setIsEmailValid(isValid);
        setEmailError(isValid ? '' : 'Formato de email inválido');
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, avatar: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEmailValid) return;

    const updatedUser: User = {
      ...user,
      ...formData,
      salesGoal: Number(formData.salesGoal) || undefined,
      password: formData.password ? encryptPassword(formData.password) : user.password,
    };
    onSave(updatedUser);
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div
        className="relative w-full max-w-lg bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 md:p-8 transform transition-all max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-start mb-6">
          <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
            Meu Perfil
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
            aria-label="Fechar modal"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="flex flex-col items-center mb-6">
            <div className="relative">
              <img src={formData.avatar} alt="Avatar do usuário" className="h-24 w-24 rounded-full object-cover ring-4 ring-blue-500/50" />
              <button
                type="button"
                onClick={handleAvatarClick}
                className="absolute -bottom-2 -right-2 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white p-2 rounded-full shadow-md transition-transform transform hover:scale-110"
                aria-label="Alterar foto de perfil"
              >
                <CameraIcon className="h-5 w-5" />
              </button>
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={handleFileChange}
              />
            </div>
          </div>
        
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome</label>
              <div className="relative">
                <UserIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="text" id="name" name="name" value={formData.name} onChange={handleInputChange} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" />
              </div>
            </div>
             <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
              <div className="relative">
                <EnvelopeIcon className={`h-5 w-5 absolute left-3 top-1/2 -translate-y-1/2 ${isEmailValid ? 'text-gray-400' : 'text-red-400'}`} />
                <input 
                    type="email" 
                    id="email" 
                    name="email" 
                    value={formData.email} 
                    onChange={handleInputChange} 
                    className={`w-full pl-10 pr-4 py-2 border rounded-md dark:bg-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 ${
                        isEmailValid 
                        ? 'border-gray-300 dark:border-gray-600' 
                        : 'border-red-500 focus:ring-red-500'
                    }`}
                />
              </div>
              {!isEmailValid && <p className="mt-1 text-xs text-red-500">{emailError}</p>}
            </div>
             <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Telefone</label>
              <div className="relative">
                <PhoneIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleInputChange} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" placeholder="(XX) XXXXX-XXXX" />
              </div>
            </div>

            {user.role === UserRole.BROKER && (
                <>
                    <div>
                      <label htmlFor="brokerContactEmail" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email de Contato (para Clientes)</label>
                      <div className="relative">
                        <EnvelopeIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input type="email" id="brokerContactEmail" name="brokerContactEmail" value={formData.brokerContactEmail || ''} onChange={handleInputChange} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" placeholder="seu.email.publico@exemplo.com" />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="salesGoal" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Meta Mensal de Vendas (R$)</label>
                      <div className="relative">
                        <CurrencyDollarIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input type="number" id="salesGoal" name="salesGoal" value={formData.salesGoal || ''} onChange={handleInputChange} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" placeholder="Ex: 25000" />
                      </div>
                    </div>
                </>
            )}

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nova Senha</label>
              <div className="relative">
                <KeyIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="password" id="password" name="password" value={formData.password} onChange={handleInputChange} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" placeholder="Deixe em branco para não alterar" />
              </div>
            </div>
          </div>
          <div className="mt-8 flex justify-end gap-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-100 dark:hover:bg-gray-500 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!isEmailValid}
              className="px-6 py-2 bg-[var(--color-primary)] text-white rounded-md hover:bg-[var(--color-primary-dark)] transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--color-primary)] disabled:bg-blue-400 disabled:cursor-not-allowed"
            >
              Salvar Alterações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfileModal;