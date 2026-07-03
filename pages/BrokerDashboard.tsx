
import React, { useState, useMemo } from 'react';
import DashboardCard from '../components/DashboardCard';
import { CurrencyDollarIcon, UserGroupIcon, DocumentTextIcon, ExclamationTriangleIcon, PlusIcon, HomeIcon, EyeIcon, TagIcon, BanknotesIcon, PencilIcon } from '@heroicons/react/24/outline';
import { Quote, Claim, User, InsurancePolicy, UserRole, AdminNotification, InsuranceProduct, SponsorshipAd, TranslationSet } from '../types';
// FIX: Module '"file:///components/QuoteDetailModal"' has no default export. Changed to named import.
import { QuoteDetailModal } from '../components/QuoteDetailModal';
import NewQuoteModal from '../components/NewQuoteModal';
import Notification from '../components/Notification';
import ClaimDetailModal from '../components/ClaimDetailModal';
import QuotesStatusChart from '../components/QuotesStatusChart';
import NewUserModal from '../components/NewUserModal';
import EditUserModal from '../components/EditUserModal';
import UserDetailModal from '../components/UserDetailModal';
import NewClaimModal from '../components/NewClaimModal';
import SponsorshipBanner from '../components/SponsorshipBanner';

interface BrokerDashboardProps {
  currentUser: User;
  clients: User[];
  allCompanyClients: User[];
  quotes: Quote[];
  policies: InsurancePolicy[];
  claims: Claim[];
  products: InsuranceProduct[];
  setQuotes: React.Dispatch<React.SetStateAction<Quote[]>>;
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  setClaims: React.Dispatch<React.SetStateAction<Claim[]>>;
  addAdminNotification: (notification: Omit<AdminNotification, 'id' | 'read' | 'timestamp'>) => void;
  activeView: string;
  onNavigate: (view: string) => void;
  sponsorshipAd: SponsorshipAd;
  t: TranslationSet;
}

const BrokerDashboard: React.FC<BrokerDashboardProps> = ({ currentUser, clients, allCompanyClients, quotes, policies, claims, products, setQuotes, setUsers, setClaims, addAdminNotification, activeView, onNavigate, sponsorshipAd, t }) => {
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isNewQuoteModalOpen, setIsNewQuoteModalOpen] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' } | null>(null);
  const [claimToView, setClaimToView] = useState<Claim | null>(null);
  const [isNewClientModalOpen, setIsNewClientModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<User | null>(null);
  const [isUserDetailModalOpen, setIsUserDetailModalOpen] = useState(false);
  const [userToView, setUserToView] = useState<User | null>(null);
  const [isNewClaimModalOpen, setIsNewClaimModalOpen] = useState(false);

  const viewMap: { [key: string]: string } = {
    'Dashboard': 'dashboard',
    'Cotações': 'quotes',
    'Apólices': 'policies',
    'Sinistros': 'claims',
    'Clientes': 'clients',
    'Produtos': 'products',
  };

  const reverseViewMap: { [key: string]: string } = {
      dashboard: 'Dashboard',
      quotes: 'Cotações',
      policies: 'Apólices',
      claims: 'Sinistros',
      clients: 'Clientes',
      products: 'Produtos',
  };

  const activeTab = viewMap[activeView] || 'dashboard';

  const myQuotes = quotes;
  const myPolicies = policies;
  const myClaims = claims;
  const myClients = clients; 

  const totalCommissions = useMemo(() => {
    return myPolicies
      .filter(p => p.status === 'Ativa')
      .reduce((sum, p) => sum + (p.commission || 0), 0);
  }, [myPolicies]);

  const quoteChartData = useMemo(() => ([
    { name: 'Aprovadas', count: quotes.filter(q => q.status === 'Aprovada').length, color: 'bg-green-500' },
    { name: 'Pendentes', count: quotes.filter(q => q.status === 'Pendente').length, color: 'bg-yellow-500' },
    { name: 'Rejeitadas', count: quotes.filter(q => q.status === 'Rejeitada').length, color: 'bg-red-500' },
  ]), [quotes]);

  const getStatusBadge = (status: Quote['status'] | Claim['status'] | InsurancePolicy['status']) => {
    switch (status) {
      case 'Aprovada': case 'Aprovado': case 'Ativa': 
        return <span className="px-2 py-1 text-xs font-semibold leading-5 text-green-800 bg-green-100 rounded-full dark:bg-green-700 dark:text-green-100">{status}</span>;
      case 'Pendente': 
        return <span className="px-2 py-1 text-xs font-semibold leading-5 text-yellow-800 bg-yellow-100 rounded-full dark:bg-yellow-700 dark:text-yellow-100">{status}</span>;
      case 'Rejeitada': case 'Negado': case 'Vencida':
        return <span className="px-2 py-1 text-xs font-semibold leading-5 text-red-800 bg-red-100 rounded-full dark:bg-red-700 dark:text-red-100">{status}</span>;
      case 'Em Análise': 
        return <span className="px-2 py-1 text-xs font-semibold leading-5 text-blue-800 bg-blue-100 rounded-full dark:bg-blue-700 dark:text-blue-100">{status}</span>;
      case 'Cancelada':
        return <span className="px-2 py-1 text-xs font-semibold leading-5 text-gray-800 bg-gray-100 rounded-full dark:bg-gray-600 dark:text-gray-200">{status}</span>;
    }
  };

  const handleSaveQuote = (payload: any) => {
    let finalClientId: string | number | undefined;
    let finalClientName: string | undefined;

    if (payload.newClientData && payload.newClientData.name && payload.newClientData.email) {
        const newId = Math.max(0, ...allCompanyClients.map(u => typeof u.id === 'number' ? u.id : 0)) + 1;
        const newClient: User = {
            id: newId,
            name: payload.newClientData.name,
            email: payload.newClientData.email,
            role: UserRole.CLIENT,
            avatar: `https://i.pravatar.cc/150?u=${newId}`,
            password: 'password', 
            companyId: currentUser.companyId,
            brokerId: currentUser.id, // Auto-assign broker
        };
        setUsers(prev => [newClient, ...prev]);
        finalClientId = newClient.id;
        finalClientName = newClient.name;
    } else if (payload.existingClientId) {
        const existingClient = allCompanyClients.find(u => u.id === payload.existingClientId);
        if (existingClient) {
            finalClientId = existingClient.id;
            finalClientName = existingClient.name;
        }
    }

    if (finalClientId === undefined || finalClientName === undefined) {
        setNotification({ message: 'Erro ao processar cliente para cotação.', type: 'info' });
        return;
    }
    
    setQuotes(prevQuotes => {
        const newId = `QT-${Date.now()}`;
        const newQuote: Quote = {
            id: newId,
            status: 'Pendente',
            companyId: currentUser.companyId,
            ...payload.quoteData,
            brokerId: currentUser.id, // Ensure the broker is the current user
            clientId: finalClientId!,
            clientName: finalClientName!,
        };
        return [newQuote, ...prevQuotes];
    });

    setIsNewQuoteModalOpen(false);
    setNotification({ message: 'Cotação criada com sucesso!', type: 'success' });
  };

  const handleUpdateQuote = (updatedQuote: Quote) => {
      setQuotes(prev => prev.map(q => q.id === updatedQuote.id ? updatedQuote : q));
      setSelectedQuote(null);
      setIsEditMode(false);
      setNotification({ message: 'Cotação atualizada com sucesso!', type: 'success' });
  };

  const handleSaveClaim = (updatedClaim: Claim) => {
    const originalClaim = claims.find(c => c.id === updatedClaim.id);
    setClaims(prev => prev.map(c => c.id === updatedClaim.id ? updatedClaim : c));
    setClaimToView(null);
    setNotification({ message: 'Status do sinistro atualizado!', type: 'success' });

    if (originalClaim && originalClaim.status !== updatedClaim.status && (updatedClaim.status === 'Em Análise' || updatedClaim.status === 'Negado')) {
        addAdminNotification({
            message: `O corretor ${currentUser.name} atualizou o sinistro #${updatedClaim.id} para "${updatedClaim.status}".`,
            claimId: updatedClaim.id,
            companyId: currentUser.companyId!,
            linkTo: 'Sinistros',
        });
    }
  };
  
  const handleAddNewClient = (userData: Omit<User, 'id' | 'avatar'>) => {
    setUsers(prevUsers => {
      const newId = Math.max(0, ...prevUsers.map(u => u.id)) + 1;
      const newUser: User = {
        id: newId,
        avatar: `https://i.pravatar.cc/150?u=${newId}`,
        companyId: currentUser.companyId,
        ...userData,
        role: UserRole.CLIENT, 
        brokerId: currentUser.id, // Assign to current broker
      };
      return [newUser, ...prevUsers];
    });
    setIsNewClientModalOpen(false);
    setNotification({ message: 'Cliente adicionado com sucesso!', type: 'success' });
  };

  const handleEditClient = (updatedUser: User) => {
      setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
      setUserToEdit(null);
      setNotification({ message: 'Cliente atualizado com sucesso!', type: 'success' });
  }
  
  // FIX: The `claimData` now includes the `type` property from the policy.
  const handleFileClaim = (claimData: Omit<Claim, 'id' | 'status' | 'companyId'>) => {
      const newClaim: Claim = {
          id: `SIN-${Date.now()}`,
          status: 'Em Análise',
          companyId: currentUser.companyId,
          ...claimData
      };
      setClaims(prev => [newClaim, ...prev]);
      setIsNewClaimModalOpen(false);
      setNotification({ message: 'Sinistro registrado com sucesso!', type: 'success' });
      addAdminNotification({
          message: `Novo sinistro #${newClaim.id} registrado por ${currentUser.name} para ${newClaim.clientName}.`,
          claimId: newClaim.id,
          companyId: currentUser.companyId!,
          linkTo: 'Sinistros'
      });
  };

  const tabs = [
    { id: 'dashboard', name: 'Dashboard', icon: HomeIcon },
    { id: 'clients', name: 'Clientes', icon: UserGroupIcon },
    { id: 'quotes', name: 'Cotações', icon: CurrencyDollarIcon },
    { id: 'policies', name: 'Apólices', icon: DocumentTextIcon },
    { id: 'claims', name: 'Sinistros', icon: ExclamationTriangleIcon },
    { id: 'products', name: 'Produtos', icon: TagIcon },
  ];

  const TabButton: React.FC<{ id: string, name: string, icon: React.ElementType }> = ({ id, name, icon: Icon }) => (
    <button
      onClick={() => onNavigate(reverseViewMap[id])}
      className={`flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === id ? 'bg-blue-600 text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}`}
    >
      <Icon className="h-5 w-5 mr-2" />
      {name}
    </button>
  );

  return (
    <div>
      {notification && <Notification message={notification.message} type={notification.type} onClose={() => setNotification(null)} />}
      <h3 className="text-3xl font-medium text-gray-700 dark:text-gray-200">Painel do Corretor</h3>
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardCard title={t.totalCommissions} value={totalCommissions.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} icon={<BanknotesIcon className="h-8 w-8 text-white" />} color="bg-teal-500" tooltipText={t.totalCommissionsTooltip} />
        <DashboardCard title={t.pendingQuotes} value={myQuotes.filter(q => q.status === 'Pendente').length.toString()} icon={<CurrencyDollarIcon className="h-8 w-8 text-white" />} color="bg-yellow-500" onClick={() => onNavigate('Cotações')} tooltipText={t.pendingQuotesTooltip} />
        <DashboardCard title={t.claimsInAnalysis} value={myClaims.filter(c => c.status === 'Em Análise').length.toString()} icon={<ExclamationTriangleIcon className="h-8 w-8 text-white" />} color="bg-red-500" onClick={() => onNavigate('Sinistros')} tooltipText={t.claimsInAnalysisTooltip} />
        <DashboardCard title={t.totalClients} value={myClients.length.toString()} icon={<UserGroupIcon className="h-8 w-8 text-white" />} color="bg-blue-500" onClick={() => onNavigate('Clientes')} tooltipText={t.totalClientsTooltip} />
      </div>

      {activeView === 'Dashboard' && <SponsorshipBanner ad={sponsorshipAd} />}

      <div className="mt-8">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="-mb-px flex flex-wrap gap-x-4 gap-y-2" aria-label="Tabs">
              {tabs.map(tab => <TabButton key={tab.id} {...tab} />)}
            </nav>
          </div>
          
          <div className="mt-6">
            {activeTab === 'dashboard' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <QuotesStatusChart data={quoteChartData} title="Status das Minhas Cotações" />
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md flex items-center justify-center">
                        <div>
                            <h4 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">Acesso Rápido</h4>
                            <p className="text-gray-600 dark:text-gray-400">Utilize as abas acima ou os cartões para navegar pelas suas informações.</p>
                        </div>
                    </div>
                </div>
            )}
             {activeTab === 'clients' && (
              <>
                <div className="flex justify-end mb-4">
                    <button onClick={() => setIsNewClientModalOpen(true)} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                        <PlusIcon className="h-5 w-5 mr-2" /> Novo Cliente
                    </button>
                </div>
                <div className="overflow-x-auto bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Nome</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Email</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {myClients.map(client => (
                                <tr key={client.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <img className="h-10 w-10 rounded-full" src={client.avatar} alt="" />
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900 dark:text-white">{client.name}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{client.email}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button onClick={() => { setUserToView(client); setIsUserDetailModalOpen(true); }} className="text-indigo-600 hover:text-indigo-900 mr-2"><EyeIcon className="h-5 w-5 inline-block mr-1"/> Ver</button>
                                        <button onClick={() => setUserToEdit(client)} className="text-blue-600 hover:text-blue-900"><PencilIcon className="h-5 w-5 inline-block mr-1"/> Editar</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
              </>
            )}
            {activeTab === 'policies' && (
                <div className="overflow-x-auto bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Nº Apólice</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Cliente</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Comissão</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {myPolicies.map(policy => (
                                <tr key={policy.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{policy.policyNumber}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{policy.clientName}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{policy.commission?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) ?? 'N/A'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(policy.status)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {activeTab === 'claims' && (
                <>
                    <div className="flex justify-end mb-4">
                        <button onClick={() => setIsNewClaimModalOpen(true)} className="flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">
                            <PlusIcon className="h-5 w-5 mr-2" /> Novo Sinistro
                        </button>
                    </div>
                    <div className="overflow-x-auto bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-700">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">ID Sinistro</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Cliente</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Data</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ações</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                {myClaims.map(claim => (
                                    <tr key={claim.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{claim.id}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{claim.clientName}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{new Date(claim.claimDate).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(claim.status)}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button onClick={() => setClaimToView(claim)} className="text-indigo-600 hover:text-indigo-900"><EyeIcon className="h-5 w-5 inline-block mr-1"/> Analisar</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
            {activeTab === 'products' && (
                <div className="overflow-x-auto bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
                     <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Nome</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Categoria</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Comissão</th>
                        </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {products.map((p: InsuranceProduct) => (
                            <tr key={p.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{p.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{p.category}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{p.commissionRate ?? 'N/A'}%</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}
            {activeTab === 'quotes' && (
              <>
                <div className="flex justify-end mb-4">
                  <button onClick={() => setIsNewQuoteModalOpen(true)} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                    <PlusIcon className="h-5 w-5 mr-2" /> Nova Cotação
                  </button>
                </div>
                <div className="overflow-x-auto bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">ID Cotação</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Cliente</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Comissão Potencial</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                      {myQuotes.map(quote => (
                        <tr key={quote.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{quote.id}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{quote.clientName}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{quote.commission?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) ?? 'N/A'}</td>
                          <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(quote.status)}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button onClick={() => { setSelectedQuote(quote); setIsEditMode(true); }} className="text-indigo-600 hover:text-indigo-900"><EyeIcon className="h-5 w-5 inline-block mr-1"/> Detalhes</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      {selectedQuote && <QuoteDetailModal quote={selectedQuote} onClose={() => setSelectedQuote(null)} isEditable={isEditMode} onSave={handleUpdateQuote} />}
      {isNewQuoteModalOpen && <NewQuoteModal onClose={() => setIsNewQuoteModalOpen(false)} onSave={handleSaveQuote} clients={allCompanyClients} brokers={[currentUser]} products={products} currentUser={currentUser} />}
      {claimToView && <ClaimDetailModal claim={claimToView} onClose={() => setClaimToView(null)} onSave={handleSaveClaim} />}
      {isNewClientModalOpen && <NewUserModal onClose={() => setIsNewClientModalOpen(false)} onSave={handleAddNewClient} allowedRoles={[UserRole.CLIENT]} defaultCompanyId={currentUser.companyId} currentUser={currentUser} brokers={[currentUser]} />}
      {isUserDetailModalOpen && userToView && <UserDetailModal user={userToView} quotes={quotes} policies={policies} onClose={() => setIsUserDetailModalOpen(false)} />}
      {userToEdit && <EditUserModal user={userToEdit} onClose={() => setUserToEdit(null)} onSave={handleEditClient} />}
      {isNewClaimModalOpen && <NewClaimModal onClose={() => setIsNewClaimModalOpen(false)} onSave={handleFileClaim} policies={myPolicies.filter(p => p.status === 'Ativa')} currentUser={currentUser} clients={myClients} />}
    </div>
  );
};

export default BrokerDashboard;
