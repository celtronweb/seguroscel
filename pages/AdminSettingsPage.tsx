
import React, { useState, useEffect } from 'react';
import { Company, CompanySettings, User, UserRole, InsurancePolicy, Quote, Claim, InsuranceProduct, Document, Invoice, ChatConversation, ChatMessage, PaymentSettings } from '../types';
import { EnvelopeIcon, PhoneIcon, MapPinIcon, BellIcon, UserCircleIcon, ArrowDownTrayIcon, ArrowPathIcon, BuildingOffice2Icon, BanknotesIcon, CreditCardIcon, QrCodeIcon, DocumentTextIcon, LockClosedIcon } from '@heroicons/react/24/outline';

declare var JSZip: any;

interface CompanyDataForBackup {
  users: User[];
  policies: InsurancePolicy[];
  quotes: Quote[];
  claims: Claim[];
  products: InsuranceProduct[];
  documents: Document[];
  invoices: Invoice[];
  conversations: ChatConversation[];
  chatMessages: ChatMessage[];
}

interface AdminSettingsPageProps {
  settings: CompanySettings;
  brokers: User[];
  onSave: (updatedSettings: CompanySettings, updatedCompany?: Partial<Company>) => void;
  currentCompany?: Company;
  companyData: CompanyDataForBackup;
  currentUser: User;
}

const AdminSettingsPage: React.FC<AdminSettingsPageProps> = ({ settings, brokers, onSave, currentCompany, companyData, currentUser }) => {
  const [formData, setFormData] = useState({
    ...settings,
    emailNotifications: settings.emailNotifications || { onNewClaim: false, onQuoteAccepted: false },
    paymentSettings: settings.paymentSettings || {
        enabledMethods: { creditCard: true, debitCard: true, pix: true, boleto: true },
        bankAccount: { bankName: '', agency: '', accountNumber: '', accountType: 'Corrente', pixKey: '', pixKeyType: 'CPF/CNPJ' }
    }
  });
  
  const [companyName, setCompanyName] = useState(currentCompany?.name || '');
  const [isBackingUp, setIsBackingUp] = useState(false);

  useEffect(() => {
      if (currentCompany) {
          setCompanyName(currentCompany.name);
      }
  }, [currentCompany]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({...prev, [name]: value}));
  }

  const handleNotificationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData(prev => ({
        ...prev,
        notifications: {
            ...prev.notifications,
            [name]: checked,
        }
    }));
  }

  const handleEmailNotificationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData(prev => ({
        ...prev,
        emailNotifications: {
            ...prev.emailNotifications!,
            [name]: checked,
        }
    }));
  }
  
  const handleAutomationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
        ...prev,
        automation: {
            ...prev.automation,
            [name]: value ? Number(value) : undefined,
        }
    }));
  }

  // Payment Settings Handlers
  const handlePaymentMethodChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, checked } = e.target;
      setFormData(prev => ({
          ...prev,
          paymentSettings: {
              ...prev.paymentSettings!,
              enabledMethods: {
                  ...prev.paymentSettings!.enabledMethods,
                  [name]: checked
              }
          }
      }));
  };

  const handleBankAccountChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value } = e.target;
      setFormData(prev => ({
          ...prev,
          paymentSettings: {
              ...prev.paymentSettings!,
              bankAccount: {
                  ...prev.paymentSettings!.bankAccount,
                  [name]: value
              }
          }
      }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const companyUpdate = currentCompany && companyName !== currentCompany.name ? { name: companyName } : undefined;
    onSave(formData, companyUpdate);
  }
  
  const sanitizeFilename = (name: string) => name.replace(/[^a-z0-9_.-]/gi, '_').toLowerCase();
  
  const dataURLtoBlob = (dataurl: string) => {
      const arr = dataurl.split(','), mimeMatch = arr[0].match(/:(.*?);/);
      if (!mimeMatch) return null;
      const mime = mimeMatch[1];
      const bstr = atob(arr[1]);
      let n = bstr.length;
      const u8arr = new Uint8Array(n);
      while (n--) u8arr[n] = bstr.charCodeAt(n);
      return new Blob([u8arr], { type: mime });
  };


  const handleCreateBackup = async () => {
    if (!currentCompany) return;
    setIsBackingUp(true);

    try {
      const zip = new JSZip();

      // 1. JSON Data
      const jsonData = {
        company: currentCompany,
        settings: settings,
        users: companyData.users,
        policies: companyData.policies,
        quotes: companyData.quotes,
        claims: companyData.claims,
        products: companyData.products,
        documents: companyData.documents,
        invoices: companyData.invoices,
        conversations: companyData.conversations,
        chatMessages: companyData.chatMessages,
      };
      zip.file('data.json', JSON.stringify(jsonData, null, 2));
      
      const filePromises: Promise<any>[] = [];
      const filesFolder = zip.folder('files');

      // 2. Avatars
      const avatarsFolder = filesFolder.folder('avatars');
      companyData.users.forEach(user => {
        if (user.avatar && user.avatar.startsWith('http')) {
          const promise = fetch(user.avatar)
            .then(res => res.ok ? res.blob() : Promise.reject(`Failed to fetch ${user.avatar}`))
            .then(blob => {
              avatarsFolder.file(`user_${user.id}_${sanitizeFilename(user.name)}.jpg`, blob);
            }).catch(console.warn);
          filePromises.push(promise);
        }
      });
      
      // 3. Documents (as placeholders)
      const docsFolder = filesFolder.folder('documents');
      companyData.documents.forEach(doc => {
        const clientFolder = docsFolder.folder(`client_${doc.clientId}_${sanitizeFilename(doc.clientName)}`);
        const content = `Placeholder for document: ${doc.name}\nType: ${doc.type}\nUploaded on: ${doc.uploadDate}`;
        clientFolder.file(`${sanitizeFilename(doc.name)}.txt`, content);
      });

      // 4. Chat Attachments
      const chatMediaFolder = filesFolder.folder('chat_media');
      const audioFolder = chatMediaFolder.folder('audio');
      const imagesFolder = chatMediaFolder.folder('images');

      companyData.chatMessages.forEach(msg => {
          const attachment = msg.attachment;
          if (!attachment || !attachment.fileUrl) return;

          let blobPromise: Promise<Blob | null> | null = null;
          if (attachment.fileUrl.startsWith('data:')) {
              blobPromise = Promise.resolve(dataURLtoBlob(attachment.fileUrl));
          } else if (attachment.fileUrl.startsWith('http')) {
              blobPromise = fetch(attachment.fileUrl).then(res => res.ok ? res.blob() : null).catch(() => null);
          }

          if (blobPromise) {
              const promise = blobPromise.then(blob => {
                  if (blob) {
                      const folder = attachment.type === 'audio' ? audioFolder : imagesFolder;
                      folder.file(sanitizeFilename(attachment.fileName), blob);
                  }
              }).catch(console.warn);
              filePromises.push(promise);
          }
      });

      await Promise.all(filePromises);
      
      // Generate and Download ZIP
      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      const date = new Date().toISOString().split('T')[0];
      a.href = url;
      a.download = `backup_${sanitizeFilename(currentCompany.name)}_${date}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

    } catch (error) {
        console.error("Failed to create backup:", error);
    } finally {
        setIsBackingUp(false);
    }
  };
  
  // Verify if the user has access to the payment gateway settings
  const canAccessPaymentGateway = currentUser.role === UserRole.SUPER_ADMIN || 
    (currentCompany && ['Profissional', 'Empresarial', 'Teste'].includes(currentCompany.plan));

  return (
    <div className="space-y-6">
      <h4 className="text-xl font-semibold text-gray-700 dark:text-gray-200">Configurações da Empresa</h4>
      <form onSubmit={handleSubmit} className="space-y-6">
        
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Dados Gerais</h5>
            <div>
                <label htmlFor="companyName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome da Empresa (Título do Cabeçalho)</label>
                <div className="relative">
                    <BuildingOffice2Icon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input type="text" id="companyName" name="companyName" value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" required />
                </div>
            </div>
        </div>

        {/* Seção de Gateway de Pagamento */}
        {canAccessPaymentGateway ? (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border-l-4 border-green-500">
            <div className="flex justify-between items-center mb-4">
                <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 flex items-center">
                    <BanknotesIcon className="h-6 w-6 mr-2 text-green-600 dark:text-green-400" /> 
                    Gateway de Pagamentos e Recebimento (Simulação)
                </h5>
                <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs font-semibold rounded">Ambiente de Teste</span>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Configure como sua empresa recebe pagamentos dos clientes. Estas informações serão usadas para gerar boletos, QR Codes Pix e processar cartões no checkout do cliente (apenas simulação).</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                 <div>
                    <h6 className="font-medium text-gray-700 dark:text-gray-300 mb-3">Métodos Aceitos</h6>
                    <div className="space-y-2">
                        <div className="flex items-center">
                             <input type="checkbox" id="creditCard" name="creditCard" checked={formData.paymentSettings?.enabledMethods.creditCard} onChange={handlePaymentMethodChange} className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                             <label htmlFor="creditCard" className="ml-2 flex items-center text-gray-700 dark:text-gray-300"><CreditCardIcon className="h-4 w-4 mr-1"/> Cartão de Crédito</label>
                        </div>
                        <div className="flex items-center">
                             <input type="checkbox" id="debitCard" name="debitCard" checked={formData.paymentSettings?.enabledMethods.debitCard} onChange={handlePaymentMethodChange} className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                             <label htmlFor="debitCard" className="ml-2 flex items-center text-gray-700 dark:text-gray-300"><CreditCardIcon className="h-4 w-4 mr-1"/> Cartão de Débito</label>
                        </div>
                        <div className="flex items-center">
                             <input type="checkbox" id="pix" name="pix" checked={formData.paymentSettings?.enabledMethods.pix} onChange={handlePaymentMethodChange} className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                             <label htmlFor="pix" className="ml-2 flex items-center text-gray-700 dark:text-gray-300"><QrCodeIcon className="h-4 w-4 mr-1"/> Pix</label>
                        </div>
                        <div className="flex items-center">
                             <input type="checkbox" id="boleto" name="boleto" checked={formData.paymentSettings?.enabledMethods.boleto} onChange={handlePaymentMethodChange} className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                             <label htmlFor="boleto" className="ml-2 flex items-center text-gray-700 dark:text-gray-300"><DocumentTextIcon className="h-4 w-4 mr-1"/> Boleto Bancário</label>
                        </div>
                    </div>
                 </div>

                 <div className="space-y-4">
                    <h6 className="font-medium text-gray-700 dark:text-gray-300">Dados Bancários (Para Recebimento)</h6>
                     <input type="text" name="bankName" placeholder="Nome do Banco" value={formData.paymentSettings?.bankAccount.bankName} onChange={handleBankAccountChange} className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm" />
                     <div className="flex gap-2">
                        <input type="text" name="agency" placeholder="Agência" value={formData.paymentSettings?.bankAccount.agency} onChange={handleBankAccountChange} className="w-1/3 p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm" />
                        <input type="text" name="accountNumber" placeholder="Conta Com Dígito" value={formData.paymentSettings?.bankAccount.accountNumber} onChange={handleBankAccountChange} className="w-2/3 p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm" />
                     </div>
                     <div className="flex gap-2">
                         <select name="pixKeyType" value={formData.paymentSettings?.bankAccount.pixKeyType} onChange={handleBankAccountChange} className="w-1/3 p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm">
                             <option>CPF/CNPJ</option>
                             <option>Email</option>
                             <option>Telefone</option>
                             <option>Aleatória</option>
                         </select>
                         <input type="text" name="pixKey" placeholder="Chave Pix" value={formData.paymentSettings?.bankAccount.pixKey} onChange={handleBankAccountChange} className="w-2/3 p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm" />
                     </div>
                 </div>
            </div>
        </div>
        ) : (
        <div className="bg-gray-100 dark:bg-gray-800 p-6 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4">
                <LockClosedIcon className="h-6 w-6 text-gray-400" />
            </div>
            <h5 className="text-lg font-semibold text-gray-500 dark:text-gray-400 mb-2 flex items-center">
                <BanknotesIcon className="h-6 w-6 mr-2" /> 
                Gateway de Pagamentos Próprio
            </h5>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                Habilite pagamentos via Pix, Boleto e Cartão diretamente na plataforma e receba na sua conta.
            </p>
            <div className="bg-white dark:bg-gray-900 p-4 rounded-md border border-gray-200 dark:border-gray-700">
                <p className="text-sm text-gray-700 dark:text-gray-300">
                    Esta funcionalidade é exclusiva dos planos <strong>Profissional</strong>, <strong>Empresarial</strong> e <strong>Teste</strong>.
                </p>
            </div>
        </div>
        )}


        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Informações de Contato</h5>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label htmlFor="contactEmail" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email de Contato Principal</label>
                    <div className="relative">
                        <EnvelopeIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input type="email" id="contactEmail" name="contactEmail" value={formData.contactEmail} onChange={handleChange} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                    </div>
                </div>
                <div>
                    <label htmlFor="contactPhone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Telefone Principal</label>
                    <div className="relative">
                        <PhoneIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input type="text" id="contactPhone" name="contactPhone" value={formData.contactPhone} onChange={handleChange} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                    </div>
                </div>
                <div className="md:col-span-2">
                    <label htmlFor="address" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Endereço</label>
                    <div className="relative">
                        <MapPinIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input type="text" id="address" name="address" value={formData.address} onChange={handleChange} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                    </div>
                </div>
            </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4 flex items-center"><BellIcon className="h-5 w-5 mr-2" /> Notificações no Painel</h5>
            <div className="space-y-4">
                <div className="flex items-center">
                    <input id="onNewClaim" name="onNewClaim" type="checkbox" checked={formData.notifications.onNewClaim} onChange={handleNotificationChange} className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                    <label htmlFor="onNewClaim" className="ml-3 block text-sm text-gray-900 dark:text-gray-300">Receber notificação para cada novo sinistro registrado.</label>
                </div>
                <div className="flex items-center">
                    <input id="onQuoteAccepted" name="onQuoteAccepted" type="checkbox" checked={formData.notifications.onQuoteAccepted} onChange={handleNotificationChange} className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                    <label htmlFor="onQuoteAccepted" className="ml-3 block text-sm text-gray-900 dark:text-gray-300">Receber notificação quando um cliente aprovar uma cotação.</label>
                </div>
            </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4 flex items-center"><EnvelopeIcon className="h-5 w-5 mr-2" /> Notificações por Email</h5>
            <div className="space-y-4">
                <div className="flex items-center">
                    <input id="emailOnNewClaim" name="onNewClaim" type="checkbox" checked={formData.emailNotifications?.onNewClaim} onChange={handleEmailNotificationChange} className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                    <label htmlFor="emailOnNewClaim" className="ml-3 block text-sm text-gray-900 dark:text-gray-300">Receber email para cada novo sinistro registrado.</label>
                </div>
                <div className="flex items-center">
                    <input id="emailOnQuoteAccepted" name="onQuoteAccepted" type="checkbox" checked={formData.emailNotifications?.onQuoteAccepted} onChange={handleEmailNotificationChange} className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                    <label htmlFor="emailOnQuoteAccepted" className="ml-3 block text-sm text-gray-900 dark:text-gray-300">Receber email quando um cliente aprovar uma cotação.</label>
                </div>
            </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Automação</h5>
            <div>
                <label htmlFor="defaultBrokerId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Corretor Padrão para Novos Clientes</label>
                <div className="relative">
                    <UserCircleIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select id="defaultBrokerId" name="defaultBrokerId" value={formData.automation.defaultBrokerId || ''} onChange={handleAutomationChange} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white appearance-none">
                        <option value="">Nenhum (atribuição manual)</option>
                        {brokers.map(broker => <option key={broker.id} value={broker.id}>{broker.name}</option>)}
                    </select>
                </div>
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Este corretor será automaticamente associado a novos clientes que se cadastrarem sem indicação.</p>
            </div>
        </div>
        
        <div className="flex justify-end">
            <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Salvar Configurações</button>
        </div>
      </form>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mt-6">
            <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Backup e Exportação de Dados</h5>
            {currentCompany?.plan === 'Básico' ? (
                <div>
                    <button
                        type="button"
                        disabled
                        className="px-6 py-2 bg-gray-400 text-white rounded-md cursor-not-allowed"
                    >
                        Criar Backup Completo
                    </button>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        Esta funcionalidade está disponível apenas nos planos <strong>Profissional</strong> e <strong>Empresarial</strong>.
                        <button type="button" className="ml-2 text-blue-600 hover:underline">Faça o upgrade</button>.
                    </p>
                </div>
            ) : (
                <div>
                    <button
                        type="button"
                        onClick={handleCreateBackup}
                        disabled={isBackingUp}
                        className="flex items-center justify-center px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-green-400"
                    >
                        {isBackingUp ? (
                            <>
                                <ArrowPathIcon className="h-5 w-5 mr-2 animate-spin" />
                                Gerando...
                            </>
                        ) : (
                            <>
                                <ArrowDownTrayIcon className="h-5 w-5 mr-2" />
                                Criar Backup Completo
                            </>
                        )}
                    </button>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        Gere um arquivo .zip com todos os dados e arquivos (documentos, imagens, áudio) da sua empresa.
                    </p>
                </div>
            )}
        </div>
    </div>
  );
}

export default AdminSettingsPage;
