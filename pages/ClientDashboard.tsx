
import React, { useMemo, useState, useEffect } from 'react';
import { User, InsurancePolicy, Quote, Claim, Document, Invoice, AdminNotification, SponsorshipAd, TranslationSet, CompanySettings } from '../types';
import DashboardCard from '../components/DashboardCard';
// FIX: Import 'ClipboardDocumentListIcon' from '@heroicons/react/24/outline' to fix 'Cannot find name' error.
import { DocumentTextIcon, CurrencyDollarIcon, ExclamationTriangleIcon, CheckCircleIcon, XCircleIcon, FolderIcon, PlusIcon, ArrowDownTrayIcon, TrashIcon, ClipboardDocumentListIcon, CreditCardIcon, ArrowTrendingUpIcon, ArrowTrendingDownIcon, ChartBarIcon } from '@heroicons/react/24/outline';
import Notification from '../components/Notification';
import NewDocumentModal from '../components/NewDocumentModal';
import ConfirmationModal from '../components/ConfirmationModal';
import NewClaimModal from '../components/NewClaimModal';
import SponsorshipBanner from '../components/SponsorshipBanner';
import PaymentModal from '../components/PaymentModal';

interface ClientDashboardProps {
  currentUser: User;
  policies: InsurancePolicy[];
  quotes: Quote[];
  claims: Claim[];
  documents: Document[];
  invoices: Invoice[];
  setQuotes: React.Dispatch<React.SetStateAction<Quote[]>>;
  setDocuments: React.Dispatch<React.SetStateAction<Document[]>>;
  setClaims: React.Dispatch<React.SetStateAction<Claim[]>>;
  setInvoices: React.Dispatch<React.SetStateAction<Invoice[]>>;
  addAdminNotification: (notification: Omit<AdminNotification, 'id' | 'read' | 'timestamp'>) => void;
  activeView: string;
  onNavigate: (view: string) => void;
  sponsorshipAd: SponsorshipAd;
  t: TranslationSet;
  companySettings?: CompanySettings;
}

const ClientDashboard: React.FC<ClientDashboardProps> = ({ currentUser, policies, quotes, claims, documents, invoices, setQuotes, setDocuments, setClaims, setInvoices, addAdminNotification, activeView, onNavigate, sponsorshipAd, t, companySettings }) => {
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' } | null>(null);
  const [isNewDocModalOpen, setIsNewDocModalOpen] = useState(false);
  const [isNewClaimModalOpen, setIsNewClaimModalOpen] = useState(false);
  const [documentToDelete, setDocumentToDelete] = useState<Document | null>(null);
  
  // Payment State
  const [invoiceToPay, setInvoiceToPay] = useState<Invoice | null>(null);

  const myPolicies = useMemo(() => policies.filter(p => p.clientId === currentUser.id), [policies, currentUser.id]);
  const myQuotes = useMemo(() => quotes.filter(q => q.clientId === currentUser.id), [quotes, currentUser.id]);
  const myClaims = useMemo(() => claims.filter(c => c.clientId === currentUser.id), [claims, currentUser.id]);
  const myDocuments = useMemo(() => documents.filter(d => d.clientId === currentUser.id), [documents, currentUser.id]);
  const myInvoices = useMemo(() => invoices.filter(i => i.clientId === currentUser.id), [invoices, currentUser.id]);

  // Mock Investments Data
  const myStocks = [
      { symbol: 'PETR4', name: 'Petrobras PN', quantity: 100, price: 35.50, change: 1.2 },
      { symbol: 'VALE3', name: 'Vale ON', quantity: 50, price: 68.20, change: -0.5 },
      { symbol: 'ITUB4', name: 'Itaú Unibanco PN', quantity: 200, price: 32.10, change: 0.8 },
  ];
  const totalInvested = myStocks.reduce((acc, stock) => acc + (stock.quantity * stock.price), 0);

  const scrollToSection = (sectionId: string) => {
    onNavigate(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
        // Use a timeout to ensure the element is rendered before scrolling
        setTimeout(() => element.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    }
  };
  
  useEffect(() => {
    const sectionIdMap: {[key: string]: string} = {
        'Minhas Apólices': 'policies-section',
        'Minhas Cotações': 'quotes-section',
        'Meus Sinistros': 'claims-section',
        'Meus Documentos': 'documents-section',
        'Minhas Faturas': 'invoices-section',
        'Meus Investimentos': 'investments-section',
    };
    const sectionId = sectionIdMap[activeView];
    if (sectionId && activeView !== 'Dashboard') {
        const element = document.getElementById(sectionId);
        if(element) {
          // Use a timeout to ensure the element is rendered before scrolling
          setTimeout(() => element.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
        }
    }
  }, [activeView]);

  const getStatusBadge = (status: InsurancePolicy['status'] | Quote['status'] | Claim['status'] | Invoice['status']) => {
    switch (status) {
      case 'Ativa': case 'Aprovada': case 'Aprovado': case 'Paga':
        return <span className="px-2 py-1 text-xs font-semibold leading-5 text-green-800 bg-green-100 rounded-full dark:bg-green-700 dark:text-green-100">{status}</span>;
      case 'Pendente': case 'Em Análise':
        return <span className="px-2 py-1 text-xs font-semibold leading-5 text-yellow-800 bg-yellow-100 rounded-full dark:bg-yellow-700 dark:text-yellow-100">{status}</span>;
      case 'Vencida': case 'Rejeitada': case 'Negado': case 'Cancelada':
        return <span className="px-2 py-1 text-xs font-semibold leading-5 text-red-800 bg-red-100 rounded-full dark:bg-red-700 dark:text-red-100">{status}</span>;
      default:
        return <span className="px-2 py-1 text-xs font-semibold leading-5 text-gray-800 bg-gray-100 rounded-full dark:bg-gray-600 dark:text-gray-200">{status}</span>;
    }
  };

  const handleQuoteAction = (quoteId: string, newStatus: 'Aprovada' | 'Rejeitada') => {
    setQuotes(prevQuotes => prevQuotes.map(q => q.id === quoteId ? { ...q, status: newStatus } : q));
    const actionText = newStatus === 'Aprovada' ? 'aprovada' : 'rejeitada';
    setNotification({ message: `Cotação ${actionText}! Uma confirmação foi enviada para o seu e-mail.`, type: 'success' });

    // Also notify admin
    const quote = quotes.find(q => q.id === quoteId);
    if (quote) {
        addAdminNotification({
            message: `Cliente ${currentUser.name} ${actionText} a cotação #${quote.id}.`,
            claimId: quote.id,
            companyId: currentUser.companyId!,
            linkTo: 'Cotações'
        });
    }
  };

  const handleAddNewDocument = (docData: Omit<Document, 'id' | 'companyId' | 'clientId' | 'clientName'>) => {
    const newDoc: Document = {
      id: `DOC-${Date.now()}`,
      companyId: currentUser.companyId,
      ...docData,
      clientId: currentUser.id,
      clientName: currentUser.name
    };
    setDocuments(prev => [newDoc, ...prev]);
    setIsNewDocModalOpen(false);
    setNotification({ message: 'Documento enviado com sucesso!', type: 'success' });
  };

  const handleDeleteDocument = () => {
    if (documentToDelete) {
      setDocuments(prev => prev.filter(d => d.id !== documentToDelete.id));
      setDocumentToDelete(null);
      setNotification({ message: 'Documento removido.', type: 'success' });
    }
  };

  const handleFileClaim = (claimData: Omit<Claim, 'id' | 'status' | 'companyId'>) => {
      const newClaim: Claim = {
          id: `SIN-${Date.now()}`,
          status: 'Em Análise',
          companyId: currentUser.companyId,
          ...claimData
      };
      setClaims(prev => [newClaim, ...prev]);
      setIsNewClaimModalOpen(false);
      setNotification({ message: 'Sinistro registrado com sucesso! Nossa equipe entrará em contato em breve.', type: 'success' });
      addAdminNotification({
          message: `Novo sinistro #${newClaim.id} registrado pelo cliente ${newClaim.clientName}.`,
          claimId: newClaim.id,
          companyId: currentUser.companyId!,
          linkTo: 'Sinistros'
      });
  };
  
  const handlePaymentSuccess = () => {
      if (invoiceToPay) {
          setInvoices(prev => prev.map(inv => inv.id === invoiceToPay.id ? {...inv, status: 'Paga'} : inv));
          setNotification({ message: 'Pagamento confirmado com sucesso!', type: 'success' });
          setInvoiceToPay(null);
      }
  }

  const handleBuyStock = () => {
      setNotification({ message: 'Ordem de COMPRA enviada para o broker! (Simulação)', type: 'success' });
  };

  const handleSellStock = () => {
      setNotification({ message: 'Ordem de VENDA enviada para o broker! (Simulação)', type: 'info' });
  };

  return (
    <div>
      {notification && <Notification message={notification.message} type={notification.type} onClose={() => setNotification(null)} />}
      <h3 className="text-3xl font-medium text-gray-700 dark:text-gray-200">{t.myPanel}</h3>
      <p className="mt-1 text-gray-500 dark:text-gray-400">{t.welcomeBack} {currentUser.name}.</p>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardCard title={t.myPolicies} value={myPolicies.length.toString()} icon={<DocumentTextIcon className="h-8 w-8 text-white" />} color="bg-green-500" onClick={() => scrollToSection('policies-section')} tooltipText="Total de apólices de seguro ativas, vencidas ou canceladas." />
        <DashboardCard title="Total Investido" value={totalInvested.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})} icon={<ChartBarIcon className="h-8 w-8 text-white" />} color="bg-purple-600" onClick={() => scrollToSection('investments-section')} tooltipText="Valor total aproximado da sua carteira de ações." />
        <DashboardCard title={t.myClaims} value={myClaims.length.toString()} icon={<ExclamationTriangleIcon className="h-8 w-8 text-white" />} color="bg-red-500" onClick={() => scrollToSection('claims-section')} tooltipText="Total de sinistros que você registrou na plataforma." />
        <DashboardCard title={t.myDocuments} value={myDocuments.length.toString()} icon={<FolderIcon className="h-8 w-8 text-white" />} color="bg-blue-500" onClick={() => scrollToSection('documents-section')} tooltipText={t.myDocumentsTooltip} />
      </div>

      <SponsorshipBanner ad={sponsorshipAd} />
      
      <div className="mt-8 space-y-8">
        {/* Investments Section */}
        <div id="investments-section" className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
            <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
                <h4 className="text-xl font-semibold text-gray-700 dark:text-gray-200 flex items-center">
                    <ArrowTrendingUpIcon className="h-6 w-6 mr-2 text-purple-500"/>
                    Minha Carteira de Investimentos
                </h4>
                <div className="flex space-x-3 w-full sm:w-auto">
                    <button 
                        onClick={handleBuyStock}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg shadow-md hover:shadow-lg transition-all transform hover:scale-105 active:scale-95 font-semibold"
                    >
                        <ArrowTrendingUpIcon className="h-5 w-5 mr-2" />
                        Comprar
                    </button>
                    <button 
                        onClick={handleSellStock}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg shadow-md hover:shadow-lg transition-all transform hover:scale-105 active:scale-95 font-semibold"
                    >
                        <ArrowTrendingDownIcon className="h-5 w-5 mr-2" />
                        Vender
                    </button>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ativo</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Empresa</th>
                            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Quantidade</th>
                            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Preço Médio</th>
                            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Total</th>
                            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Variação (24h)</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {myStocks.map((stock) => (
                            <tr key={stock.symbol} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                <td className="px-4 py-3 text-sm font-bold text-gray-900 dark:text-white">{stock.symbol}</td>
                                <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-300">{stock.name}</td>
                                <td className="px-4 py-3 text-sm text-right text-gray-900 dark:text-white">{stock.quantity}</td>
                                <td className="px-4 py-3 text-sm text-right text-gray-900 dark:text-white">{stock.price.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}</td>
                                <td className="px-4 py-3 text-sm text-right font-semibold text-gray-900 dark:text-white">{(stock.price * stock.quantity).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}</td>
                                <td className={`px-4 py-3 text-sm text-right font-medium ${stock.change >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                    {stock.change > 0 ? '+' : ''}{stock.change}%
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

        {/* My Invoices section */}
        <div id="invoices-section" className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <h4 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
            <ClipboardDocumentListIcon className="h-6 w-6 mr-2 text-indigo-500"/>
            {t.myInvoices}
          </h4>
          <div className="overflow-x-auto">
            {myInvoices.length > 0 ? (
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Fatura ID</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Apólice</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Vencimento</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Valor</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                    <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ação</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {myInvoices.map(invoice => (
                    <tr key={invoice.id}>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{invoice.id}</td>
                      <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-300">{invoice.policyNumber}</td>
                      <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-300">{new Date(invoice.dueDate).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}</td>
                      <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-300">{invoice.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                      <td className="px-4 py-3 text-sm">{getStatusBadge(invoice.status)}</td>
                      <td className="px-4 py-3 text-center">
                          {(invoice.status === 'Pendente' || invoice.status === 'Vencida') && (
                              <button 
                                onClick={() => setInvoiceToPay(invoice)}
                                className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 transition-colors"
                              >
                                  <CreditCardIcon className="h-4 w-4 mr-1" />
                                  Pagar
                              </button>
                          )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-4">Nenhuma fatura encontrada.</p>}
          </div>
        </div>

        {/* My Policies section */}
        <div id="policies-section" className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <h4 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
            <DocumentTextIcon className="h-6 w-6 mr-2 text-green-500"/>
            {t.myPolicies}
          </h4>
          <div className="overflow-x-auto">
            {myPolicies.length > 0 ? (
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Apólice</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Tipo</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Vigência</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {myPolicies.map(policy => (
                    <tr key={policy.id}>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{policy.policyNumber}</td>
                      <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-300">{policy.type}</td>
                      <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-300">{new Date(policy.startDate).toLocaleDateString('pt-BR', {timeZone: 'UTC'})} a {new Date(policy.endDate).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}</td>
                      <td className="px-4 py-3 text-sm">{getStatusBadge(policy.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-4">Nenhuma apólice encontrada.</p>}
          </div>
        </div>

        {/* My Quotes section */}
        <div id="quotes-section" className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
           <h4 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
            <CurrencyDollarIcon className="h-6 w-6 mr-2 text-yellow-500"/>
            {t.myQuotes}
          </h4>
          <div className="overflow-x-auto">
             {myQuotes.length > 0 ? (
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Produto</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Valor</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Vencimento</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                            <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ações</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {myQuotes.map(quote => (
                            <tr key={quote.id}>
                                <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{quote.productType}</td>
                                <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-300">{quote.value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                                <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-300">{new Date(quote.dueDate).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}</td>
                                <td className="px-4 py-3 text-sm">{getStatusBadge(quote.status)}</td>
                                <td className="px-4 py-3 text-center">
                                    {quote.status === 'Pendente' && (
                                    <div className="flex justify-center items-center space-x-2">
                                        <button onClick={() => handleQuoteAction(quote.id, 'Aprovada')} className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700">
                                            <CheckCircleIcon className="h-4 w-4 mr-1.5"/> Aprovar
                                        </button>
                                        <button onClick={() => handleQuoteAction(quote.id, 'Rejeitada')} className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600">
                                            <XCircleIcon className="h-4 w-4 mr-1.5"/> Rejeitar
                                        </button>
                                    </div>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
             ) : <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-4">Nenhuma cotação encontrada.</p>}
          </div>
        </div>
        
        {/* My Claims section */}
        <div id="claims-section" className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-xl font-semibold text-gray-700 dark:text-gray-200 flex items-center">
              <ExclamationTriangleIcon className="h-6 w-6 mr-2 text-red-500"/>
              {t.myClaims}
            </h4>
            <button onClick={() => setIsNewClaimModalOpen(true)} className="flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">
              <PlusIcon className="h-5 w-5 mr-2" /> Novo Sinistro
            </button>
          </div>
          <div className="overflow-x-auto">
             {myClaims.length > 0 ? (
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Sinistro ID</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Apólice</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Data</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {myClaims.map(claim => (
                            <tr key={claim.id}>
                                <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{claim.id}</td>
                                <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-300">{claim.policyNumber}</td>
                                <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-300">{new Date(claim.claimDate).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}</td>
                                <td className="px-4 py-3 text-sm">{getStatusBadge(claim.status)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
             ) : <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-4">Nenhum sinistro encontrado.</p>}
          </div>
        </div>

        {/* My Documents section */}
        <div id="documents-section" className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
           <div className="flex justify-between items-center mb-4">
            <h4 className="text-xl font-semibold text-gray-700 dark:text-gray-200 flex items-center">
              <FolderIcon className="h-6 w-6 mr-2 text-blue-500"/>
              {t.myDocuments}
            </h4>
            <button onClick={() => setIsNewDocModalOpen(true)} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
              <PlusIcon className="h-5 w-5 mr-2" /> Enviar Documento
            </button>
          </div>
          <div className="overflow-x-auto">
             {myDocuments.length > 0 ? (
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Nome do Arquivo</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Tipo</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Data de Envio</th>
                            <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ações</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {myDocuments.map(doc => (
                            <tr key={doc.id}>
                                <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{doc.name}</td>
                                <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-300">{doc.type}</td>
                                <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-300">{new Date(doc.uploadDate).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}</td>
                                <td className="px-4 py-3 text-right">
                                    <a href={doc.fileUrl} download={doc.name} className="inline-flex items-center text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-200 p-1" title="Baixar">
                                        <ArrowDownTrayIcon className="h-5 w-5" />
                                    </a>
                                    <button onClick={() => setDocumentToDelete(doc)} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 p-1 ml-2" title="Excluir">
                                        <TrashIcon className="h-5 w-5" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
             ) : <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-4">Nenhum documento encontrado.</p>}
          </div>
        </div>

      </div>

      {isNewDocModalOpen && <NewDocumentModal onClose={() => setIsNewDocModalOpen(false)} onSave={handleAddNewDocument} clients={[currentUser]} currentUser={currentUser}/>}
      {documentToDelete && <ConfirmationModal title="Excluir Documento" message={`Tem certeza que deseja excluir o documento "${documentToDelete.name}"?`} onClose={() => setDocumentToDelete(null)} onConfirm={handleDeleteDocument} confirmButtonText="Excluir"/>}
      {isNewClaimModalOpen && <NewClaimModal onClose={() => setIsNewClaimModalOpen(false)} onSave={handleFileClaim} policies={myPolicies.filter(p => p.status === 'Ativa')} currentUser={currentUser} />}
      {invoiceToPay && <PaymentModal invoice={invoiceToPay} companySettings={companySettings} onClose={() => setInvoiceToPay(null)} onPaymentSuccess={handlePaymentSuccess} />}
    </div>
  );
};

// FIX: Add default export to ClientDashboard component.
export default ClientDashboard;
