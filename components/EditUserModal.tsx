
import React, { useState, useEffect } from 'react';
import { User, UserRole, Company, WorkShift } from '../types';
import { XMarkIcon, UserIcon, EnvelopeIcon, KeyIcon, ShieldCheckIcon, BuildingOffice2Icon, CurrencyDollarIcon, ClockIcon, UserGroupIcon } from '@heroicons/react/24/outline';

// Helper to avoid circular dependency with App.tsx
const encryptPassword = (password: string) => btoa(password);

interface EditUserModalProps {
  user: User;
  onClose: () => void;
  onSave: (updatedUser: User) => void;
  companies?: Company[];
  workShifts?: WorkShift[];
  companyPlan?: string;
  brokers?: User[];
}

const EditUserModal: React.FC<EditUserModalProps> = ({ user, onClose, onSave, companies, workShifts = [], companyPlan, brokers = [] }) => {
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    role: user.role,
    password: '',
    companyId: user.companyId,
    salesGoal: user.salesGoal || '',
    workShiftId: user.workShiftId || '',
    brokerId: user.brokerId || '',
  });

  const [emailError, setEmailError] = useState('');
  const [isEmailValid, setIsEmailValid] = useState(true);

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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (name === 'email') {
        const isValid = validateEmail(value);
        setIsEmailValid(isValid);
        setEmailError(isValid ? '' : 'Formato de email inválido');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEmailValid) return;

    const { name, email, role, password, companyId, salesGoal, workShiftId, brokerId } = formData;
    const updatedUser: User = {
        ...user,
        name,
        email,
        role,
        companyId: companyId ? Number(companyId) : undefined,
        password: password ? encryptPassword(password) : user.password,
        salesGoal: salesGoal ? Number(salesGoal) : undefined,
        workShiftId: (role === UserRole.BROKER || role === UserRole.COLLABORATOR) && ['Empresarial', 'Teste'].includes(companyPlan || '') ? workShiftId : undefined,
        brokerId: role === UserRole.CLIENT && brokerId ? Number(brokerId) : undefined,
    };
    onSave(updatedUser);
  };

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
          <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Editar Usuário</h3>
          <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700" aria-label="Fechar modal">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome Completo</label>
            <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><UserIcon className="h-5 w-5 text-gray-400" /></span>
                <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" />
            </div>
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
            <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <EnvelopeIcon className={`h-5 w-5 ${isEmailValid ? 'text-gray-400' : 'text-red-400'}`} />
                </span>
                <input 
                    type="email" 
                    id="email" 
                    name="email" 
                    value={formData.email} 
                    onChange={handleChange} 
                    required 
                    className={`w-full pl-10 pr-4 py-2 border rounded-md dark:bg-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 ${
                        isEmailValid 
                        ? 'border-gray-300 dark:border-gray-600 focus:border-[var(--color-primary)] focus:ring-[var(--color-primary)]' 
                        : 'border-red-500 focus:ring-red-500'
                    }`}
                />
            </div>
            {!isEmailValid && <p className="mt-1 text-xs text-red-500">{emailError}</p>}
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nova Senha</label>
            <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"><KeyIcon className="h-5 w-5 text-gray-400" /></span>
                <input type="password" id="password" name="password" value={formData.password} onChange={handleChange} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" placeholder="Deixe em branco para não alterar" />
            </div>
          </div>
          {user.role === UserRole.BROKER && (
            <div>
              <label htmlFor="salesGoal" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Meta Mensal de Vendas (R$)</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <CurrencyDollarIcon className="h-5 w-5 text-gray-400" />
                </span>
                <input
                  type="number"
                  id="salesGoal"
                  name="salesGoal"
                  value={formData.salesGoal}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
                  placeholder="Ex: 25000"
                  min="0"
                />
              </div>
            </div>
          )}
           {companies && (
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
                  <option value={UserRole.CLIENT}>Cliente</option>
                  <option value={UserRole.BROKER}>Corretor</option>
                  <option value={UserRole.COLLABORATOR}>Colaborador</option>
                  <option value={UserRole.ADMIN}>Administrador</option>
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
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 appearance-none"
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
            <button type="submit" disabled={!isEmailValid} className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed">Salvar Alterações</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditUserModal;
