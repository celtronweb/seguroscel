import React, { useState } from 'react';
import { Cog6ToothIcon, EnvelopeIcon, KeyIcon, CreditCardIcon, BanknotesIcon, QrCodeIcon, DocumentTextIcon } from '@heroicons/react/24/outline';
import { PaymentSettings } from '../types';

interface SuperAdminSettingsPageProps {
  onSave: () => void;
  onSendEmail?: (to: string, subject: string, body: string) => Promise<{ success: boolean; message?: string; error?: string }>;
}

const SuperAdminSettingsPage: React.FC<SuperAdminSettingsPageProps> = ({ onSave, onSendEmail }) => {
  const [testEmail, setTestEmail] = useState('');
  const [testLoading, setTestLoading] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const handleTestEmail = async () => {
    if (!testEmail || !onSendEmail) return;
    setTestLoading(true);
    setTestResult(null);
    try {
      const res = await onSendEmail(
        testEmail,
        'Teste de Conexão SMTP - WebcelSeguros',
        'Se você está lendo isso, seu servidor de e-mail está configurado corretamente!\n\nAtenciosamente,\nEquipe de Desenvolvimento'
      );
      if (res.success) {
        setTestResult({ success: true, message: 'E-mail de teste enviado com sucesso! Verifique sua caixa de entrada.' });
      } else {
        setTestResult({ success: false, message: `Erro: ${res.error || 'Falha desconhecida'}` });
      }
    } catch (err) {
      setTestResult({ success: false, message: `Erro de rede: ${err instanceof Error ? err.message : String(err)}` });
    } finally {
      setTestLoading(false);
    }
  };
  // Estado simulado para configurações de pagamento da plataforma (Super Admin)
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>({
    enabledMethods: { creditCard: true, debitCard: true, pix: true, boleto: true },
    bankAccount: { 
        bankName: 'Banco da Plataforma', 
        agency: '0001', 
        accountNumber: '12345-6', 
        accountType: 'Corrente', 
        pixKey: 'financeiro@webcelseguros.com', 
        pixKeyType: 'Email' 
    }
  });

  // Payment Settings Handlers
  const handlePaymentMethodChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, checked } = e.target;
      setPaymentSettings(prev => ({
          ...prev,
          enabledMethods: {
              ...prev.enabledMethods,
              [name]: checked
          }
      }));
  };

  const handleBankAccountChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value } = e.target;
      setPaymentSettings(prev => ({
          ...prev,
          bankAccount: {
              ...prev.bankAccount,
              [name]: value
          }
      }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Aqui salvaria paymentSettings no backend/contexto global
    console.log("Salvando configurações da plataforma:", paymentSettings);
    onSave();
  };

  return (
    <div>
      <h4 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-6">Configurações Gerais da Plataforma</h4>
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* General Settings */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
            <Cog6ToothIcon className="h-5 w-5 mr-2" />
            Configurações Gerais
          </h5>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="platformName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome da Plataforma</label>
              <input type="text" id="platformName" value="WebcelSeguros" disabled className="w-full p-2 border border-gray-300 rounded-md bg-gray-100 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-400 cursor-not-allowed" />
            </div>
            <div>
              <label htmlFor="platformEmail" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email de Contato Principal</label>
              <div className="relative">
                <EnvelopeIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input type="email" id="platformEmail" value="contato@webcelseguros.com" disabled className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md bg-gray-100 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-400 cursor-not-allowed" />
              </div>
            </div>
          </div>
        </div>

        {/* Gateway de Pagamento do Super Admin */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border-l-4 border-green-500">
            <div className="flex justify-between items-center mb-4">
                <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 flex items-center">
                    <BanknotesIcon className="h-6 w-6 mr-2 text-green-600 dark:text-green-400" /> 
                    Gateway de Pagamentos da Plataforma (Simulação)
                </h5>
                <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs font-semibold rounded">Ambiente de Teste</span>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                Configure como a <strong>WebcelSeguros</strong> recebe as mensalidades das empresas cadastradas (apenas simulação).
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                 <div>
                    <h6 className="font-medium text-gray-700 dark:text-gray-300 mb-3">Métodos Aceitos</h6>
                    <div className="space-y-2">
                        <div className="flex items-center">
                             <input type="checkbox" id="creditCard" name="creditCard" checked={paymentSettings.enabledMethods.creditCard} onChange={handlePaymentMethodChange} className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                             <label htmlFor="creditCard" className="ml-2 flex items-center text-gray-700 dark:text-gray-300"><CreditCardIcon className="h-4 w-4 mr-1"/> Cartão de Crédito</label>
                        </div>
                        <div className="flex items-center">
                             <input type="checkbox" id="debitCard" name="debitCard" checked={paymentSettings.enabledMethods.debitCard} onChange={handlePaymentMethodChange} className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                             <label htmlFor="debitCard" className="ml-2 flex items-center text-gray-700 dark:text-gray-300"><CreditCardIcon className="h-4 w-4 mr-1"/> Cartão de Débito</label>
                        </div>
                        <div className="flex items-center">
                             <input type="checkbox" id="pix" name="pix" checked={paymentSettings.enabledMethods.pix} onChange={handlePaymentMethodChange} className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                             <label htmlFor="pix" className="ml-2 flex items-center text-gray-700 dark:text-gray-300"><QrCodeIcon className="h-4 w-4 mr-1"/> Pix</label>
                        </div>
                        <div className="flex items-center">
                             <input type="checkbox" id="boleto" name="boleto" checked={paymentSettings.enabledMethods.boleto} onChange={handlePaymentMethodChange} className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                             <label htmlFor="boleto" className="ml-2 flex items-center text-gray-700 dark:text-gray-300"><DocumentTextIcon className="h-4 w-4 mr-1"/> Boleto Bancário</label>
                        </div>
                    </div>
                 </div>

                 <div className="space-y-4">
                    <h6 className="font-medium text-gray-700 dark:text-gray-300">Dados Bancários para Recebimento</h6>
                     <input type="text" name="bankName" placeholder="Nome do Banco" value={paymentSettings.bankAccount.bankName} onChange={handleBankAccountChange} className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm" />
                     <div className="flex gap-2">
                        <input type="text" name="agency" placeholder="Agência" value={paymentSettings.bankAccount.agency} onChange={handleBankAccountChange} className="w-1/3 p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm" />
                        <input type="text" name="accountNumber" placeholder="Conta Com Dígito" value={paymentSettings.bankAccount.accountNumber} onChange={handleBankAccountChange} className="w-2/3 p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm" />
                     </div>
                     <div className="flex gap-2">
                         <select name="pixKeyType" value={paymentSettings.bankAccount.pixKeyType} onChange={handleBankAccountChange} className="w-1/3 p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm">
                             <option>CPF/CNPJ</option>
                             <option>Email</option>
                             <option>Telefone</option>
                             <option>Aleatória</option>
                         </select>
                         <input type="text" name="pixKey" placeholder="Chave Pix" value={paymentSettings.bankAccount.pixKey} onChange={handleBankAccountChange} className="w-2/3 p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm" />
                     </div>
                 </div>
            </div>
        </div>

        {/* Email Server Settings */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border-l-4 border-blue-500">
          <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
            <EnvelopeIcon className="h-6 w-6 mr-2 text-blue-600" />
            Configuração do Servidor de E-mail (SMTP)
          </h5>
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-sm text-blue-700 dark:text-blue-300">
              <p className="font-semibold mb-1">Como configurar:</p>
              <p>As configurações reais do servidor de e-mail são definidas nas <strong>Configurações (Settings)</strong> do AI Studio através de variáveis de ambiente:</p>
              <ul className="list-disc ml-5 mt-2 space-y-1">
                <li><code>SMTP_HOST</code>: ex: smtp.gmail.com</li>
                <li><code>SMTP_PORT</code>: ex: 587 ou 465</li>
                <li><code>SMTP_USER</code>: Seu e-mail</li>
                <li><code>SMTP_PASS</code>: Sua senha (ou Senha de App do Gmail)</li>
                <li><code>SMTP_FROM</code>: Nome e e-mail que aparecem no remetente</li>
              </ul>
            </div>

            <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Testar Envio de E-mail</label>
              <div className="flex gap-2">
                <input 
                  type="email" 
                  placeholder="Seu e-mail pessoal para teste" 
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  className="flex-1 p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
                <button 
                  type="button"
                  onClick={handleTestEmail}
                  disabled={testLoading || !testEmail}
                  className={`px-4 py-2 rounded-md font-medium text-white transition-all ${testLoading ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'}`}
                >
                  {testLoading ? 'Enviando...' : 'Enviar Teste'}
                </button>
              </div>
              {testResult && (
                <div className={`mt-3 p-3 rounded-md text-sm ${testResult.success ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-red-100 text-red-800 border border-red-200'}`}>
                  {testResult.message}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Integrations (Keep old section for reference/other APIs) */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Integrações de API (Legado/Outros)</h5>
          <div className="space-y-4">
            <div>
              <label htmlFor="emailService" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Chave da API do Serviço de Email</label>
              <div className="relative">
                <KeyIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input type="password" id="emailService" value="**************" disabled className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md bg-gray-100 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-400 cursor-not-allowed" />
              </div>
            </div>
          </div>
        </div>
        
        {/* Plans & Pricing */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Planos e Preços</h5>
             <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">Gerencie os planos de assinatura disponíveis para as empresas.</p>
             <div className="overflow-x-auto">
                 <table className="min-w-full">
                     <thead className="bg-gray-50 dark:bg-gray-700/50">
                        <tr>
                            <th className="px-4 py-2 text-left text-sm font-medium text-gray-600 dark:text-gray-300">Plano</th>
                            <th className="px-4 py-2 text-left text-sm font-medium text-gray-600 dark:text-gray-300">Preço Mensal</th>
                            <th className="px-4 py-2 text-center text-sm font-medium text-gray-600 dark:text-gray-300">Ações</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        <tr>
                            <td className="px-4 py-2 font-medium text-gray-800 dark:text-gray-100">Básico</td>
                            <td className="px-4 py-2 text-gray-600 dark:text-gray-300">R$ 199,90</td>
                            <td className="px-4 py-2 text-center"><button type="button" disabled className="text-indigo-400 cursor-not-allowed">Editar</button></td>
                        </tr>
                        <tr>
                            <td className="px-4 py-2 font-medium text-gray-800 dark:text-gray-100">Profissional</td>
                            <td className="px-4 py-2 text-gray-600 dark:text-gray-300">R$ 499,90</td>
                            <td className="px-4 py-2 text-center"><button type="button" disabled className="text-indigo-400 cursor-not-allowed">Editar</button></td>
                        </tr>
                         <tr>
                            <td className="px-4 py-2 font-medium text-gray-800 dark:text-gray-100">Empresarial</td>
                            <td className="px-4 py-2 text-gray-600 dark:text-gray-300">R$ 999,90</td>
                            <td className="px-4 py-2 text-center"><button type="button" disabled className="text-indigo-400 cursor-not-allowed">Editar</button></td>
                        </tr>
                     </tbody>
                 </table>
             </div>
        </div>


        <div className="flex justify-end">
          <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Salvar Alterações</button>
        </div>
      </form>
    </div>
  );
}

export default SuperAdminSettingsPage;