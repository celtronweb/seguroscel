
import React, { useState, useEffect } from 'react';
import { User, UserRole, Company, WorkShift } from '../types';
import { XMarkIcon, UserIcon, EnvelopeIcon, KeyIcon, ShieldCheckIcon, CheckCircleIcon, BuildingOffice2Icon, ClockIcon, UserGroupIcon } from '@heroicons/react/24/outline';

// Helper to avoid circular dependency with App.tsx
const encryptPassword = (password: string) => btoa(password);

interface NewUserModalProps {
  onClose: () => void;
  onSave: (userData: Omit<User, 'id' | 'avatar'>) => void;
  allowedRoles?: UserRole[];
  companies?: Company[];
  defaultCompanyId?: number;
  workShifts?: WorkShift[];
  companyPlan?: string;
  brokers?: User[]; // List of brokers to assign to clients
  currentUser?: User; // To check if current user is a broker
}

const NewUserModal: React.FC<NewUserModalProps> = ({ onClose, onSave, allowedRoles, companies, defaultCompanyId, workShifts = [], companyPlan, brokers = [], currentUser }) => {
  const rolesToDisplay = allowedRoles || [UserRole.CLIENT, UserRole.BROKER, UserRole.ADMIN];
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: rolesToDisplay[0],
    companyId: defaultCompanyId || companies?.[0]?.id,
    workShiftId: '',
    brokerId: currentUser?.role === UserRole.BROKER ? currentUser.id : '',
  });
  
  const [emailError, setEmailError] = useState('');
  const [isEmailValid, setIsEmailValid] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);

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
  
  const handleEmailValidation = (email: string) => {
    const isValid = validateEmail(email);
    setIsEmailValid(isValid);
    if (!isValid) {
      setEmailError(email ? 'Formato de email inválido' : 'O email é obrigatório');
    } else {
      setEmailError('');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'companyId' || name === 'brokerId' ? Number(value) : value }));

    if (name === 'email') {
      handleEmailValidation(value);
    }
  };

  const handleEmailBlur = () => {
    setEmailTouched(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setEmailTouched(true);
    if (!isEmailValid) {
      return;
    }
    const { companyId, password, ...userData } = formData;
    const finalUserData: any = { 
      ...userData, 
      password: encryptPassword(password),
      companyId: defaultCompanyId || companyId,
      workShiftId: (userData.role === UserRole.BROKER || userData.role === UserRole.COLLABORATOR) ? userData.workShiftId : undefined,
      brokerId: userData.role === UserRole.CLIENT ? (userData.brokerId ? Number(userData.brokerId) : undefined) : undefined
    };
    onSave(finalUserData);
  };
  
  const showEmailError = emailTouched && !isEmailValid;

  const emailInputClasses = `w-full pl-10 pr-10 py-2 border rounded-md dark:bg-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 ${
    showEmailError
      ? 'border-red-500 focus:ring-red-500'
      : isEmailValid
      ? 'border-green-500 focus:ring-green-500'
      : 'border-gray-300 dark:border-gray-600 focus:border-[var(--color-primary)] focus:ring-[var(--color-primary)]'
  }`;
  
  const envelopeIconClasses = `h-5 w-5 absolute left-3 top-1/2 -translate-y-1/2 ${
      showEmailError ? 'text-red-400' : isEmailValid ? 'text-green-500' : 'text-gray-400'
  }`;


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
          <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Adicionar Novo Usuário</h3>
          <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700" aria-label="Fechar modal">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome Completo</label>
            <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><UserIcon className="h-5 w-5 text-gray-400" /></span>
                <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" placeholder="Nome do usuário" />
            </div>
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
            <div className="relative">
                <EnvelopeIcon className={envelopeIconClasses} />
                <input 
                    type="email" 
                    id="email" 
                    name="email" 
                    value={formData.email} 
                    onChange={handleChange} 
                    onBlur={handleEmailBlur}
                    required 
                    className={emailInputClasses}
                    placeholder="email@exemplo.com" 
                />
                {isEmailValid && (
                    <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <CheckCircleIcon className="h-5 w-5 text-green-500" />
                    </span>
                )}
            </div>
            {showEmailError && <p className="mt-1 text-xs text-red-500">{emailError}</p>}
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Senha</label>
            <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><KeyIcon className="h-5 w-5 text-gray-400" /></span>
                <input type="password" id="password" name="password" value={formData.password} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" placeholder="Senha forte" />
            </div>
          </div>
           {companies && !defaultCompanyId && (
              <div>
                <label htmlFor="companyId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Empresa</label>
                <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><BuildingOffice2Icon className="h-5 w-5 text-gray-400" /></span>
                    <select id="companyId" name="companyId" value={formData.companyId} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 appearance-none">
                      {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>
              </div>
            )}
          <div>
            <label htmlFor="role" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Função</label>
            <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><ShieldCheckIcon className="h-5 w-5 text-gray-400" /></span>
                <select id="role" name="role" value={formData.role} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 appearance-none">
                  {rolesToDisplay.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
            </div>
          </div>
          
          {formData.role === UserRole.CLIENT && brokers && brokers.length > 0 && (
             <div>
                <label htmlFor="brokerId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Corretor Responsável</label>
                <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><UserGroupIcon className="h-5 w-5 text-gray-400" /></span>
                    <select 
                        id="brokerId" 
                        name="brokerId" 
                        value={formData.brokerId} 
                        onChange={handleChange} 
                        disabled={currentUser?.role === UserRole.BROKER} // Broker creates client -> assigned to self
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 appearance-none disabled:bg-gray-100 dark:disabled:bg-gray-600 disabled:cursor-not-allowed"
                    >
                      <option value="">Selecione um corretor (Opcional)</option>
                      {brokers.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                </div>
             </div>
          )}

          {(formData.role === UserRole.BROKER || formData.role === UserRole.COLLABORATOR) && ['Empresarial', 'Teste'].includes(companyPlan || '') && (
             <div>
                <label htmlFor="workShiftId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Turno de Trabalho</label>
                <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><ClockIcon className="h-5 w-5 text-gray-400" /></span>
                    <select id="workShiftId" name="workShiftId" value={formData.workShiftId} onChange={handleChange} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 appearance-none">
                      <option value="">Sem turno</option>
                      {workShifts.map(shift => <option key={shift.id} value={shift.id}>{shift.name} ({shift.startTime} - {shift.endTime})</option>)}
                    </select>
                </div>
              </div>
          )}
          <div className="mt-8 flex justify-end gap-4">
            <button type="button" onClick={onClose} className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-100 dark:hover:bg-gray-500">Cancelar</button>
            <button type="submit" disabled={!isEmailValid || !formData.name || !formData.password} className="px-6 py-2 bg-[var(--color-primary)] text-white rounded-md hover:bg-[var(--color-primary-dark)] disabled:bg-blue-400 disabled:cursor-not-allowed">Salvar Usuário</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewUserModal;
