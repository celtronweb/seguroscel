import React, { useState, useEffect } from 'react';
import { Company, Plan } from '../types';
import { XMarkIcon, BuildingOffice2Icon, PhotoIcon, CreditCardIcon, CalendarIcon, ShieldCheckIcon, BanknotesIcon, PhoneIcon, MapPinIcon, UserCircleIcon, IdentificationIcon, EnvelopeIcon } from '@heroicons/react/24/outline';

interface NewCompanyModalProps {
  onClose: () => void;
  onSave: (companyData: Omit<Company, 'id' | 'creationDate'>) => void;
  companyToEdit?: Company | null;
  plans: Plan[];
}

const NewCompanyModal: React.FC<NewCompanyModalProps> = ({ onClose, onSave, companyToEdit, plans }) => {
  const [formData, setFormData] = useState({
    name: '',
    logo: '',
    plan: plans[0]?.name || 'Básico',
    subscriptionStatus: 'Ativa' as Company['subscriptionStatus'],
    monthlyFee: companyToEdit?.monthlyFee || plans[0]?.monthlyFee || 0,
    nextPaymentDate: '',
    cnpj: '',
    phone: '',
    address: '',
    responsibleName: '',
    responsibleCpf: '',
    responsibleEmail: '',
    loginBannersEnabled: false,
    trialExpiresAt: '',
  });
  
  const [nameError, setNameError] = useState('');
  const [nameTouched, setNameTouched] = useState(false);

  useEffect(() => {
    if (companyToEdit) {
      setFormData({
        name: companyToEdit.name,
        logo: companyToEdit.logo,
        plan: companyToEdit.plan,
        subscriptionStatus: companyToEdit.subscriptionStatus,
        monthlyFee: companyToEdit.monthlyFee,
        nextPaymentDate: companyToEdit.nextPaymentDate,
        cnpj: companyToEdit.cnpj,
        phone: companyToEdit.phone,
        address: companyToEdit.address,
        responsibleName: companyToEdit.responsibleName,
        responsibleCpf: companyToEdit.responsibleCpf,
        responsibleEmail: (companyToEdit as any).responsibleEmail || '',
        loginBannersEnabled: companyToEdit.loginBannersEnabled || false,
        trialExpiresAt: companyToEdit.trialExpiresAt || '',
      });
    }
  }, [companyToEdit]);

  const validateName = (name: string): string => {
    if (!name.trim()) {
      return 'O nome da empresa é obrigatório.';
    }
    if (name.trim().length < 3) {
      return 'O nome deve ter pelo menos 3 caracteres.';
    }
    return '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setNameTouched(true);
    const validationError = validateName(formData.name);
    if (validationError) {
      setNameError(validationError);
      return;
    }
    const { trialExpiresAt, ...restOfData } = formData;
    const dataToSave = {
        ...restOfData,
        logo: formData.logo || `https://placehold.co/100x100/CCCCCC/FFFFFF/png?text=${formData.name.substring(0, 2).toUpperCase()}`,
        trialExpiresAt: formData.plan === 'Teste' ? trialExpiresAt : undefined,
    };
    onSave(dataToSave as Omit<Company, 'id' | 'creationDate'>);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type, checked } = e.target as HTMLInputElement;

    if (name === 'name') {
        if(nameTouched) {
            setNameError(validateName(value));
        }
    }
    
    if (name === 'plan') {
      const selectedPlan = plans.find(p => p.name === value);
      setFormData(prev => ({
          ...prev,
          plan: value,
          monthlyFee: selectedPlan ? selectedPlan.monthlyFee : 0,
          loginBannersEnabled: value === 'Básico' ? false : prev.loginBannersEnabled
      }));
    } else {
        setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : (name === 'monthlyFee' ? Number(value) : value) }));
    }
  };
  
  const handleNameBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setNameTouched(true);
      setNameError(validateName(e.target.value));
  }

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

  const isNameInvalid = !!nameError;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4"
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
            {companyToEdit ? 'Editar Empresa' : 'Adicionar Nova Empresa'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
            aria-label="Fechar modal"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Nome da Empresa
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <BuildingOffice2Icon className="h-5 w-5 text-gray-400" />
                </span>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  onBlur={handleNameBlur}
                  required
                  className={`w-full pl-10 pr-4 py-2 border rounded-md focus:outline-none focus:ring-2 dark:bg-gray-700 dark:text-gray-200 ${isNameInvalid && nameTouched ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 dark:border-gray-600 focus:ring-blue-500'}`}
                  placeholder="Nome da Empresa de Seguros"
                />
              </div>
              {isNameInvalid && nameTouched && <p className="mt-1 text-xs text-red-500">{nameError}</p>}
            </div>
            <div>
              <label htmlFor="logo" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                URL do Logo
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <PhotoIcon className="h-5 w-5 text-gray-400" />
                </span>
                <input
                  type="text"
                  id="logo"
                  name="logo"
                  value={formData.logo}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
                  placeholder="https://.../logo.png"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="plan" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Plano</label>
                    <div className="relative">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><CreditCardIcon className="h-5 w-5 text-gray-400" /></span>
                        <select id="plan" name="plan" value={formData.plan} onChange={handleChange} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 appearance-none">
                            {plans.map(plan => (
                              <option key={plan.id} value={plan.name}>{plan.name}</option>
                            ))}
                        </select>
                    </div>
                </div>
                <div>
                    <label htmlFor="subscriptionStatus" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status da Assinatura</label>
                    <div className="relative">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><ShieldCheckIcon className="h-5 w-5 text-gray-400" /></span>
                        <select id="subscriptionStatus" name="subscriptionStatus" value={formData.subscriptionStatus} onChange={handleChange} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 appearance-none">
                            <option>Ativa</option>
                            <option>Atrasada</option>
                            <option>Cancelada</option>
                        </select>
                    </div>
                </div>
            </div>

            {formData.plan === 'Teste' && (
              <div>
                <label htmlFor="trialExpiresAt" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Data de Expiração do Teste</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><CalendarIcon className="h-5 w-5 text-gray-400" /></span>
                  <input type="date" id="trialExpiresAt" name="trialExpiresAt" value={formData.trialExpiresAt} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" />
                </div>
              </div>
            )}

            <div>
                <label className={`flex items-center justify-between text-sm font-medium text-gray-700 dark:text-gray-300 ${formData.plan === 'Básico' ? 'opacity-50' : ''}`}>
                    Habilitar Banners na Tela de Login
                    <div className="relative inline-block w-10 align-middle select-none">
                        <input 
                            type="checkbox" 
                            name="loginBannersEnabled" 
                            id="loginBannersEnabled" 
                            checked={formData.loginBannersEnabled}
                            onChange={handleChange}
                            disabled={formData.plan === 'Básico'}
                            className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer disabled:cursor-not-allowed"
                        />
                        <label htmlFor="loginBannersEnabled" className="toggle-label block overflow-hidden h-6 rounded-full bg-gray-300 dark:bg-gray-600 cursor-pointer"></label>
                    </div>
                </label>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {formData.plan === 'Básico' 
                        ? 'Disponível apenas para planos Profissional e Empresarial.'
                        : 'Se ativado, banners gerenciados pelo Super Admin aparecerão na tela de login desta empresa.'
                    }
                </p>
            </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="monthlyFee" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Mensalidade (R$)</label>
                    <div className="relative">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><BanknotesIcon className="h-5 w-5 text-gray-400" /></span>
                        <input type="number" id="monthlyFee" name="monthlyFee" value={formData.monthlyFee} onChange={handleChange} min="0" step="0.01" className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" />
                    </div>
                </div>
                <div>
                    <label htmlFor="nextPaymentDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Próximo Pagamento</label>
                    <div className="relative">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><CalendarIcon className="h-5 w-5 text-gray-400" /></span>
                        <input type="date" id="nextPaymentDate" name="nextPaymentDate" value={formData.nextPaymentDate} onChange={handleChange} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" />
                    </div>
                </div>
            </div>

            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <h4 className="text-md font-semibold text-gray-700 dark:text-gray-300 mb-2">Detalhes da Empresa</h4>
                <div className="space-y-4">
                  <div>
                    <label htmlFor="cnpj" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">CNPJ</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><BuildingOffice2Icon className="h-5 w-5 text-gray-400" /></span>
                      <input type="text" id="cnpj" name="cnpj" value={formData.cnpj} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" placeholder="00.000.000/0000-00" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Telefone</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><PhoneIcon className="h-5 w-5 text-gray-400" /></span>
                      <input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" placeholder="(00) 0000-0000" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="address" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Endereço</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><MapPinIcon className="h-5 w-5 text-gray-400" /></span>
                      <input type="text" id="address" name="address" value={formData.address} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" placeholder="Rua, Número, Cidade - Estado, CEP" />
                    </div>
                  </div>
                </div>
            </div>
            
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <h4 className="text-md font-semibold text-gray-700 dark:text-gray-300 mb-2">Responsável</h4>
                <div className="space-y-4">
                  <div>
                    <label htmlFor="responsibleName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome do Responsável</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><UserCircleIcon className="h-5 w-5 text-gray-400" /></span>
                      <input type="text" id="responsibleName" name="responsibleName" value={formData.responsibleName} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" placeholder="Nome completo" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="responsibleCpf" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">CPF do Responsável</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><IdentificationIcon className="h-5 w-5 text-gray-400" /></span>
                      <input type="text" id="responsibleCpf" name="responsibleCpf" value={formData.responsibleCpf} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" placeholder="000.000.000-00" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="responsibleEmail" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">E-mail do Responsável</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><EnvelopeIcon className="h-5 w-5 text-gray-400" /></span>
                      <input type="email" id="responsibleEmail" name="responsibleEmail" value={formData.responsibleEmail} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" placeholder="email@exemplo.com" />
                    </div>
                  </div>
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
              disabled={isNameInvalid}
              className="px-6 py-2 bg-[var(--color-primary)] text-white rounded-md hover:bg-[var(--color-primary-dark)] transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed"
            >
              {companyToEdit ? 'Salvar Alterações' : 'Salvar Empresa'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewCompanyModal;