
import React, { useState, useMemo, useEffect } from 'react';
import { User, InsurancePolicy, Quote, Claim, InsuranceProduct, UserRole, MarketQuote, Document, Invoice, AdminNotification, CompanySettings, SponsorshipAd, Company, ChatConversation, ChatMessage, Announcement, LoginScreenBanner, AccessLog, WorkShift, TranslationSet, Plan } from '../types';
import DashboardCard from '../components/DashboardCard';
import { 
    UsersIcon, 
    DocumentTextIcon, 
    CurrencyDollarIcon, 
    ExclamationTriangleIcon, 
    TagIcon, 
    PlusIcon, 
    PencilIcon, 
    TrashIcon, 
    EyeIcon,
    EnvelopeIcon,
    MagnifyingGlassCircleIcon,
    ChartBarIcon,
    HomeIcon,
    FolderIcon,
    ArrowDownTrayIcon,
    MagnifyingGlassIcon,
    CreditCardIcon,
    Cog6ToothIcon,
    MegaphoneIcon,
    PhotoIcon,
    ClipboardDocumentListIcon,
    ClockIcon
} from '@heroicons/react/24/outline';
import Pagination from '../components/Pagination';
import Notification from '../components/Notification';
import ConfirmationModal from '../components/ConfirmationModal';
import NewUserModal from '../components/NewUserModal';
import EditUserModal from '../components/EditUserModal';
import UserDetailModal from '../components/UserDetailModal';
import NewQuoteModal from '../components/NewQuoteModal';
import { QuoteDetailModal } from '../components/QuoteDetailModal';
import NewProductModal from '../components/NewProductModal';
import ClaimDetailModal from '../components/ClaimDetailModal';
import BulkEmailModal from '../components/BulkEmailModal';
import MarketResearchTool from '../components/MarketResearchTool';
import QuotesStatusChart from '../components/QuotesStatusChart';
import NewDocumentModal from '../components/NewDocumentModal';
import ImportQuoteModal from '../components/ImportQuoteModal';
import MonthlyRevenueChart from '../components/MonthlyRevenueChart';
import ClaimsByTypeChart from '../components/ClaimsByTypeChart';
import PoliciesByTypeChart from '../components/PoliciesByTypeChart';
import QuotesByBrokerChart from '../components/QuotesByBrokerChart';
import AdminSettingsPage from './AdminSettingsPage';
import NewPolicyModal from '../components/NewPolicyModal';
import SponsorshipBanner from '../components/SponsorshipBanner';
import LoginBannerModal from '../components/LoginBannerModal';
import LineChart from '../components/LineChart';
import PieChart from '../components/PieChart';

interface AdminDashboardProps {
  activeView: string;
  onNavigate: (view: string) => void;
  currentUser: User;
  currentCompany?: Company;
  users: User[];
  policies: InsurancePolicy[];
  quotes: Quote[];
  claims: Claim[];
  products: InsuranceProduct[];
  documents: Document[];
  invoices: Invoice[];
  conversations: ChatConversation[];
  chatMessages: ChatMessage[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  setPolicies: React.Dispatch<React.SetStateAction<InsurancePolicy[]>>;
  setQuotes: React.Dispatch<React.SetStateAction<Quote[]>>;
  setClaims: React.Dispatch<React.SetStateAction<Claim[]>>;
  setProducts: React.Dispatch<React.SetStateAction<InsuranceProduct[]>>;
  setDocuments: React.Dispatch<React.SetStateAction<Document[]>>;
  setInvoices: React.Dispatch<React.SetStateAction<Invoice[]>>;
  setCompanies: React.Dispatch<React.SetStateAction<Company[]>>;
  addAdminNotification: (notification: Omit<AdminNotification, 'id' | 'read' | 'timestamp'>) => void;
  allCompanySettings: CompanySettings[];
  setAllCompanySettings: React.Dispatch<React.SetStateAction<CompanySettings[]>>;
  sponsorshipAd: SponsorshipAd;
  t: TranslationSet;
  allAnnouncements: Announcement[];
  setAnnouncements: React.Dispatch<React.SetStateAction<Announcement[]>>;
  allLoginBanners: LoginScreenBanner[];
  setLoginBanners: React.Dispatch<React.SetStateAction<LoginScreenBanner[]>>;
  canManageCompanyAnnouncements: boolean;
  canManageCompanyBanners: boolean;
  accessLogs: AccessLog[];
  workShifts: WorkShift[];
  setWorkShifts: React.Dispatch<React.SetStateAction<WorkShift[]>>;
}

type ActiveTab = 'dashboard' | 'users' | 'documents' | 'policies' | 'quotes' | 'claims' | 'products' | 'market' | 'reports' | 'invoices' | 'settings' | 'companyAnnouncements' | 'companyBanners' | 'accessLogs';

const ITEMS_PER_PAGE = 10;

interface NewQuotePayload {
    quoteData: Omit<Quote, 'id' | 'status' | 'companyId' | 'clientName' | 'clientId'>;
    newClientData?: { name: string; email: string };
    existingClientId?: number;
}

const viewMap: { [key: string]: ActiveTab } = {
    'Dashboard': 'dashboard',
    'Usuários': 'users',
    'Documentos': 'documents',
    'Apólices': 'policies',
    'Faturas': 'invoices',
    'Cotações': 'quotes',
    'Produtos': 'products',
    'Sinistros': 'claims',
    'Pesquisa de Mercado': 'market',
    'Relatórios': 'reports',
    'Configurações': 'settings',
    'Anúncios da Empresa': 'companyAnnouncements',
    'Banners da Empresa': 'companyBanners',
    'Relatório de Acessos': 'accessLogs',
};

const reverseViewMap: { [key in ActiveTab]: string } = {
    dashboard: 'Dashboard',
    users: 'Usuários',
    documents: 'Documentos',
    policies: 'Apólices',
    invoices: 'Faturas',
    quotes: 'Cotações',
    products: 'Produtos',
    claims: 'Sinistros',
    market: 'Pesquisa de Mercado',
    reports: 'Relatórios',
    settings: 'Configurações',
    companyAnnouncements: 'Anúncios da Empresa',
    companyBanners: 'Banners da Empresa',
    accessLogs: 'Relatório de Acessos',
};

const AdminDashboard: React.FC<AdminDashboardProps> = ({
  activeView, onNavigate, currentUser, currentCompany, users, policies, quotes, claims, products, documents, invoices,
  conversations, chatMessages, setUsers, setPolicies, setQuotes, setClaims, setProducts, setDocuments, setInvoices, setCompanies, addAdminNotification,
  allCompanySettings, setAllCompanySettings, sponsorshipAd, t, allAnnouncements, setAnnouncements, allLoginBanners, setLoginBanners,
  canManageCompanyAnnouncements, canManageCompanyBanners, accessLogs, workShifts, setWorkShifts
}) => {
  
  const activeTab = viewMap[activeView] || 'dashboard';
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' } | null>(null);

  // Modals states
  const [isNewUserModalOpen, setIsNewUserModalOpen] = useState(false);
  const [isEditUserModalOpen, setIsEditUserModalOpen] = useState(false);
  const [isUserDetailModalOpen, setIsUserDetailModalOpen] = useState(false);
  const [isNewQuoteModalOpen, setIsNewQuoteModalOpen] = useState(false);
  const [isNewProductModalOpen, setIsNewProductModalOpen] = useState(false);
  const [isClaimDetailModalOpen, setIsClaimDetailModalOpen] = useState(false);
  const [isBulkEmailModalOpen, setIsBulkEmailModalOpen] = useState(false);
  const [isNewDocumentModalOpen, setIsNewDocumentModalOpen] = useState(false);
  const [isQuoteModalEditable, setIsQuoteModalEditable] = useState(false);
  const [isNewPolicyModalOpen, setIsNewPolicyModalOpen] = useState(false);

  const [userToEdit, setUserToEdit] = useState<User | null>(null);
  const [userToView, setUserToView] = useState<User | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [quoteToView, setQuoteToView] = useState<Quote | null>(null);
  const [productToEdit, setProductToEdit] = useState<InsuranceProduct | null>(null);
  const [claimToView, setClaimToView] = useState<Claim | null>(null);
  const [marketQuoteToImport, setMarketQuoteToImport] = useState<MarketQuote | null>(null);
  const [quoteToConfirmImport, setQuoteToConfirmImport] = useState<MarketQuote | null>(null);
  const [documentToDelete, setDocumentToDelete] = useState<Document | null>(null);

  // Company announcements state
  const [announcementToEdit, setAnnouncementToEdit] = useState<Announcement | null>(null);
  const [announcementToDelete, setAnnouncementToDelete] = useState<Announcement | null>(null);
  const [newAnnouncement, setNewAnnouncement] = useState<Omit<Announcement, 'id' | 'createdAt' | 'companyId'>>({
    title: '', message: '', type: 'Informativo', isActive: true,
  });

  // Company banners state
  const [isLoginBannerModalOpen, setIsLoginBannerModalOpen] = useState(false);
  const [bannerToEdit, setBannerToEdit] = useState<LoginScreenBanner | null>(null);
  const [bannerToDelete, setBannerToDelete] = useState<LoginScreenBanner | null>(null);
  const [draggedBannerId, setDraggedBannerId] = useState<string | null>(null);

  const [userSearchTerm, setUserSearchTerm] = useState('');

  // State for in-line policy editing
  const [editingPolicyId, setEditingPolicyId] = useState<string | null>(null);
  const [editedPolicyData, setEditedPolicyData] = useState<{ startDate: string, endDate: string } | null>(null);

  // Work shifts state
  const [shiftToEdit, setShiftToEdit] = useState<WorkShift | null>(null);
  const [shiftToDelete, setShiftToDelete] = useState<WorkShift | null>(null);
  const [newShift, setNewShift] = useState({ name: '', startTime: '', endTime: '' });

  // Access Logs filter state
  const [logFilters, setLogFilters] = useState({ role: 'all', date: '' });

  const [currentPages, setCurrentPages] = useState({
    users: 1, policies: 1, quotes: 1, claims: 1, products: 1, documents: 1, invoices: 1, announcements: 1, accessLogs: 1
  });
  
  const companySettings = allCompanySettings.find(s => s.companyId === currentUser.companyId);

  // --- Lógica de Limites por Plano ---
  const planLimits = useMemo(() => {
    switch(currentCompany?.plan) {
        case 'Básico': return { users: 5, policies: 15 };
        case 'Profissional': return { users: 20, policies: 100 };
        case 'Empresarial': return { users: 0, policies: 0 }; // 0 = Unlimited
        default: return { users: 5, policies: 10 };
    }
  }, [currentCompany]);

  const stats = useMemo(() => ({
    totalUsers: users.length,
    activePolicies: policies.filter(p => p.status === 'Ativa').length,
    pendingQuotes: quotes.filter(q => q.status === 'Pendente').length,
    openClaims: claims.filter(c => c.status === 'Em Análise').length,
  }), [users, policies, quotes, claims]);
  
  const quoteChartData = useMemo(() => ([
    { name: 'Aprovadas', count: quotes.filter(q => q.status === 'Aprovada').length, color: 'bg-green-500' },
    { name: 'Pendentes', count: quotes.filter(q => q.status === 'Pendente').length, color: 'bg-yellow-500' },
    { name: 'Rejeitadas', count: quotes.filter(q => q.status === 'Rejeitada').length, color: 'bg-red-500' },
  ]), [quotes]);

  const monthlyRevenueData = useMemo(() => {
    const data: { name: string; revenue: number }[] = [];
    const now = new Date();

    for (let i = 11; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthName = new Intl.DateTimeFormat('pt-BR', { month: 'short', year: '2-digit' }).format(date);
        
        const revenue = policies
            .filter(p => p.status === 'Ativa' && new Date(p.startDate) <= date)
            .reduce((sum, p) => sum + (p.premium / 12), 0); // Consider monthly portion

        data.push({ name: monthName, revenue });
    }
    return data;
  }, [policies]);

  const typeColors: { [key: string]: string } = {
    'Automóvel': '#3b82f6', 
    'Residencial': '#10b981',
    'Vida': '#8b5cf6',
    'Empresarial': '#f97316',
  };

  const claimsByTypeData = useMemo(() => {
    const counts = claims.reduce((acc, claim) => {
      acc[claim.type!] = (acc[claim.type!] || 0) + 1;
      return acc;
    }, {} as { [key: string]: number });
    return Object.entries(counts).map(([name, count]) => ({
      name,
      count,
      color: typeColors[name] || '#6b7280'
    }));
  }, [claims]);

  const policiesByTypeData = useMemo(() => {
    const counts = policies.reduce((acc, policy) => {
      acc[policy.type] = (acc[policy.type] || 0) + 1;
      return acc;
    }, {} as { [key: string]: number });
    return Object.entries(counts).map(([name, count]) => ({
      name,
      count,
      color: typeColors[name] || '#6b7280'
    }));
  }, [policies]);

  const quotesByBrokerData = useMemo(() => {
    const brokerMap = users
      .filter(u => u.role === UserRole.BROKER)
      .reduce((acc, user) => {
        acc[user.id] = user.name;
        return acc;
      }, {} as { [key: number]: string });
    
    const counts = quotes.reduce((acc, quote) => {
      if (quote.brokerId) {
        const brokerName = brokerMap[quote.brokerId] || `Corretor ID ${quote.brokerId}`;
        acc[brokerName] = (acc[brokerName] || 0) + 1;
      }
      return acc;
    }, {} as { [key: string]: number });

    return Object.entries(counts).map(([name, count]) => ({
      name,
      count,
    }));
  }, [quotes, users]);
  
  const commissionsByBrokerData = useMemo(() => {
    const brokerMap = users
      .filter(u => u.role === UserRole.BROKER)
      .reduce((acc, user) => {
        acc[user.id] = user.name;
        return acc;
      }, {} as { [key: number]: string });
    
    const sums = policies.reduce((acc, policy) => {
      if (policy.brokerId && policy.status === 'Ativa' && policy.commission) {
        const brokerName = brokerMap[policy.brokerId] || `Corretor ID ${policy.brokerId}`;
        acc[brokerName] = (acc[brokerName] || 0) + policy.commission;
      }
      return acc;
    }, {} as { [key: string]: number });

    return Object.entries(sums).map(([name, sum]) => ({ name, count: sum }));
  }, [policies, users]);

  const salesPerformanceData = useMemo(() => {
    const months: { [key: string]: number } = {};
    const now = new Date();
    // Initialize last 12 months
    for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        months[key] = 0;
    }

    policies.forEach(policy => {
        const policyDate = new Date(policy.startDate);
        const key = `${policyDate.getFullYear()}-${String(policyDate.getMonth() + 1).padStart(2, '0')}`;
        if (key in months) {
            months[key] += policy.premium;
        }
    });

    return Object.keys(months).map(key => {
        const [year, month] = key.split('-');
        const d = new Date(Number(year), Number(month) - 1, 1);
        return {
            name: d.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }),
            value: months[key]
        };
    });
  }, [policies]);

  const userRoleData = useMemo(() => {
    const roleCounts = users.reduce((acc, user) => {
        acc[user.role] = (acc[user.role] || 0) + 1;
        return acc;
    }, {} as { [key: string]: number });

    const roleColors: { [key: string]: string } = {
        [UserRole.ADMIN]: '#ef4444',
        [UserRole.BROKER]: '#3b82f6',
        [UserRole.CLIENT]: '#10b981',
        [UserRole.COLLABORATOR]: '#f97316',
    };

    return Object.entries(roleCounts).map(([name, count]) => ({
        name,
        count,
        color: roleColors[name] || '#6b7280'
    }));
  }, [users]);


  const filteredUsers = useMemo(() => {
    return users.filter(user => 
      user.name.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(userSearchTerm.toLowerCase())
    );
  }, [users, userSearchTerm]);

  const filteredAccessLogs = useMemo(() => {
    return accessLogs.filter(log => {
        const roleMatch = logFilters.role === 'all' || log.userRole === logFilters.role;
        const dateMatch = !logFilters.date || log.timestamp.startsWith(logFilters.date);
        return roleMatch && dateMatch;
    });
  }, [accessLogs, logFilters]);


  const handlePageChange = (tab: keyof typeof currentPages, page: number) => {
    setCurrentPages(prev => ({ ...prev, [tab]: page }));
  };

  const getPaginatedData = <T,>(data: T[], page: number) => {
    const startIndex = (page - 1) * ITEMS_PER_PAGE;
    return data.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  };
  
  const handleAddNewUser = (userData: Omit<User, 'id' | 'avatar'>) => {
    const nextId = users.length > 0 ? Math.max(0, ...users.map(u => typeof u.id === 'number' ? u.id : 0)) + 1 : 1;
    const newUser: User = {
      id: nextId,
      avatar: `https://i.pravatar.cc/150?u=${nextId}`,
      companyId: currentUser.companyId,
      ...userData,
    };
    setUsers(prev => [newUser, ...prev]);
    setIsNewUserModalOpen(false);
    setNotification({ message: 'Usuário adicionado com sucesso!', type: 'success' });
  };

  const handleEditUser = (updatedUser: User) => {
    setUsers(prev => prev.map(u => String(u.id) === String(updatedUser.id) ? updatedUser : u));
    setIsEditUserModalOpen(false);
    setUserToEdit(null);
    setNotification({ message: 'Usuário atualizado com sucesso!', type: 'success' });
  };
  
  const handleDeleteUser = () => {
    if (userToDelete) {
      setUsers(prev => prev.filter(u => String(u.id) !== String(userToDelete.id)));
      setUserToDelete(null);
      setNotification({ message: 'Usuário removido com sucesso!', type: 'success' });
    }
  };

  const handleUpdateQuote = (updatedQuote: Quote) => {
    setQuotes(prev => prev.map(q => String(q.id) === String(updatedQuote.id) ? updatedQuote : q));
    setQuoteToView(null);
    setIsQuoteModalEditable(false);
    setNotification({ message: 'Cotação atualizada com sucesso!', type: 'success' });
  };

  const handleSaveProduct = (productData: Omit<InsuranceProduct, 'id'>) => {
     if (productToEdit) {
      const updatedProduct = { ...productToEdit, ...productData };
      setProducts(prev => prev.map(p => String(p.id) === String(updatedProduct.id) ? updatedProduct : p));
      setNotification({ message: 'Produto atualizado com sucesso!', type: 'success' });
    } else {
      const nextId = products.length > 0 ? Math.max(0, ...products.map(p => typeof p.id === 'number' ? p.id : 0)) + 1 : 1;
      const newProduct: InsuranceProduct = {
        id: nextId,
        companyId: currentUser.companyId,
        ...productData,
      };
      setProducts(prev => [newProduct, ...prev]);
      setNotification({ message: 'Produto adicionado com sucesso!', type: 'success' });
    }
    setIsNewProductModalOpen(false);
    setProductToEdit(null);
  };

  const handleDeleteProduct = (product: InsuranceProduct) => {
    setProducts(prev => prev.filter(p => String(p.id) !== String(product.id)));
    setNotification({ message: `Produto "${product.name}" removido.`, type: 'success' });
  };
  
  const handleSaveClaim = (updatedClaim: Claim) => {
    const originalClaim = claims.find(c => String(c.id) === String(updatedClaim.id));
    
    setClaims(prev => prev.map(c => String(c.id) === String(updatedClaim.id) ? updatedClaim : c));
    setClaimToView(null);
    setNotification({ message: 'Status do sinistro atualizado!', type: 'success' });

    if (originalClaim && originalClaim.status !== updatedClaim.status && (updatedClaim.status === 'Em Análise' || updatedClaim.status === 'Negado')) {
        addAdminNotification({
            message: `O status do sinistro #${updatedClaim.id} de ${updatedClaim.clientName} foi atualizado para "${updatedClaim.status}".`,
            claimId: updatedClaim.id,
            companyId: currentUser.companyId!,
            linkTo: 'Sinistros',
        });
    }
  };
  
  const handleSaveQuote = (payload: NewQuotePayload) => {
    let finalClientId: number | undefined;
    let finalClientName: string | undefined;

    if (payload.newClientData && payload.newClientData.name && payload.newClientData.email) {
        handleAddNewUser({
            name: payload.newClientData.name,
            email: payload.newClientData.email,
            role: UserRole.CLIENT,
            password: 'password', // Default
        });
        const newUser = users.find(u => u.email === payload.newClientData.email);
        finalClientId = newUser?.id;
        finalClientName = newUser?.name;
    } else if (payload.existingClientId) {
        const existingClient = users.find(u => u.id === payload.existingClientId);
        if (existingClient) {
            finalClientId = existingClient.id;
            finalClientName = existingClient.name;
        }
    }

    if (finalClientId === undefined || finalClientName === undefined) {
        setNotification({ message: 'Erro ao encontrar ou criar cliente para a cotação.', type: 'info' });
        return;
    }
    
    setQuotes(prevQuotes => {
        const newId = `QT-${Date.now()}`;
        const newQuote: Quote = {
            id: newId,
            status: 'Pendente',
            companyId: currentUser.companyId,
            ...payload.quoteData,
            clientId: finalClientId!,
            clientName: finalClientName!,
        };
        return [newQuote, ...prevQuotes];
    });

    setIsNewQuoteModalOpen(false);
    setMarketQuoteToImport(null);
    setNotification({ message: 'Cotação criada com sucesso!', type: 'success' });
  };

  const handleSendBulkEmail = (role: UserRole | 'all', subject: string, message: string) => {
    console.log('Sending email to:', role, { subject, message });
    setIsBulkEmailModalOpen(false);
    setNotification({ message: 'E-mails enviados para a fila de processamento!', type: 'info' });
  };
  
  const handleInitiateImport = (marketQuote: MarketQuote) => {
    setQuoteToConfirmImport(marketQuote);
  };

  const handleConfirmImport = () => {
    if (quoteToConfirmImport) {
      setMarketQuoteToImport(quoteToConfirmImport);
      setIsNewQuoteModalOpen(true);
      setQuoteToConfirmImport(null); // close confirmation modal
    }
  };

  const handleAddNewDocument = (docData: Omit<Document, 'id' | 'companyId'>) => {
    const newDoc: Document = {
      id: `DOC-${Date.now()}`,
      companyId: currentUser.companyId,
      ...docData,
    };
    setDocuments(prev => [newDoc, ...prev]);
    setIsNewDocumentModalOpen(false);
    setNotification({ message: 'Documento adicionado com sucesso!', type: 'success' });
  };

  const handleDeleteDocument = () => {
    if (documentToDelete) {
      setDocuments(prev => prev.filter(d => d.id !== documentToDelete.id));
      setDocumentToDelete(null);
      setNotification({ message: 'Documento removido com sucesso!', type: 'success' });
    }
  };

  const handleToggleInvoiceStatus = (invoiceId: string) => {
    setInvoices(prev => prev.map(inv => {
      if (String(inv.id) === String(invoiceId)) {
        return { ...inv, status: inv.status === 'Paga' ? 'Pendente' : 'Paga' };
      }
      return inv;
    }));
    setNotification({ message: 'Status da fatura atualizado!', type: 'success' });
  };
  
  // Handlers for in-line policy editing
  const handleEditPolicy = (policy: InsurancePolicy) => {
    setEditingPolicyId(String(policy.id));
    setEditedPolicyData({ startDate: policy.startDate, endDate: policy.endDate });
  };

  const handleCancelEditPolicy = () => {
    setEditingPolicyId(null);
    setEditedPolicyData(null);
  };

  const handleSavePolicy = (policyData: Omit<InsurancePolicy, 'id' | 'companyId' | 'clientName'>) => {
    const client = users.find(u => u.id === policyData.clientId);
    if (!client) {
        setNotification({ message: 'Cliente não encontrado para a apólice.', type: 'info' });
        return;
    }
    const newPolicy: InsurancePolicy = {
        ...policyData,
        id: `AP-${Date.now()}`,
        clientName: client.name,
        companyId: currentUser.companyId,
    };
    setPolicies(prev => [newPolicy, ...prev]);
    setIsNewPolicyModalOpen(false);
    setNotification({ message: 'Apólice registrada com sucesso!', type: 'success' });
  };

  const handleSaveEditedPolicy = (policyId: string) => {
    if (editedPolicyData) {
      setPolicies(prevPolicies =>
        prevPolicies.map(p =>
          String(p.id) === String(policyId) ? { ...p, ...editedPolicyData } : p
        )
      );
      setNotification({ message: 'Apólice atualizada com sucesso!', type: 'success' });
    }
    handleCancelEditPolicy();
  };

  const handlePolicyDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEditedPolicyData(prev => prev ? { ...prev, [name]: value } : null);
  };

  const handleSaveAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (announcementToEdit) {
      setAnnouncements(prev => prev.map(a => a.id === announcementToEdit.id ? { ...a, ...newAnnouncement, companyId: currentUser.companyId } : a));
      setNotification({ message: 'Anúncio atualizado!', type: 'success' });
    } else {
      const announcement: Announcement = {
        id: `ann-${Date.now()}`,
        createdAt: new Date().toISOString(),
        companyId: currentUser.companyId,
        ...newAnnouncement,
      };
      setAnnouncements(prev => [announcement, ...prev]);
      setNotification({ message: 'Anúncio criado com sucesso!', type: 'success' });
    }
    setAnnouncementToEdit(null);
  };
  
  const handleDeleteAnnouncement = () => {
    if (announcementToDelete) {
      setAnnouncements(prev => prev.filter(a => a.id !== announcementToDelete.id));
      setAnnouncementToDelete(null);
      setNotification({ message: 'Anúncio removido.', type: 'success' });
    }
  };

  const handleSaveLoginBanner = (bannerData: Omit<LoginScreenBanner, 'id' | 'companyId'>) => {
    if (bannerToEdit) {
        setLoginBanners(prev => prev.map(b => b.id === bannerToEdit.id ? { ...bannerToEdit, ...bannerData, companyId: currentUser.companyId } : b));
        setNotification({ message: 'Banner atualizado!', type: 'success' });
    } else {
        const newBanner: LoginScreenBanner = {
            id: `lsb-c-${Date.now()}`,
            companyId: currentUser.companyId,
            ...bannerData,
        };
        setLoginBanners(prev => [newBanner, ...prev]);
        setNotification({ message: 'Banner criado com sucesso!', type: 'success' });
    }
    setIsLoginBannerModalOpen(false);
    setBannerToEdit(null);
  };

  const handleDeleteLoginBanner = () => {
    if (bannerToDelete) {
        setLoginBanners(prev => prev.filter(b => b.id !== bannerToDelete.id));
        setBannerToDelete(null);
        setNotification({ message: 'Banner removido.', type: 'success' });
    }
  };
  
  const handleSaveShift = (e: React.FormEvent) => {
    e.preventDefault();
    if (shiftToEdit) {
        const updatedShift = { ...shiftToEdit, ...newShift };
        setWorkShifts(prev => prev.map(s => s.id === shiftToEdit.id ? updatedShift : s));
        setNotification({ message: 'Turno atualizado!', type: 'success' });
    } else {
        const newShiftData: WorkShift = {
            id: `shift-${Date.now()}`,
            companyId: currentUser.companyId!,
            ...newShift
        };
        setWorkShifts(prev => [...prev, newShiftData]);
        setNotification({ message: 'Turno criado!', type: 'success' });
    }
    setShiftToEdit(null);
    setNewShift({ name: '', startTime: '', endTime: '' });
  };
  
  const handleDeleteShift = () => {
    if (shiftToDelete) {
        setWorkShifts(prev => prev.filter(s => s.id !== shiftToDelete.id));
        setShiftToDelete(null);
        setNotification({ message: 'Turno removido.', type: 'success' });
    }
  };
  
  useEffect(() => {
    if (shiftToEdit) {
        setNewShift({ name: shiftToEdit.name, startTime: shiftToEdit.startTime, endTime: shiftToEdit.endTime });
    } else {
        setNewShift({ name: '', startTime: '', endTime: '' });
    }
  }, [shiftToEdit]);


  const getStatusBadge = (status: Quote['status'] | Claim['status'] | InsurancePolicy['status'] | Invoice['status'] | boolean) => {
    if (typeof status === 'boolean') {
        return <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${status ? 'bg-green-100 text-green-800 dark:bg-green-700 dark:text-green-100' : 'bg-gray-100 text-gray-800 dark:bg-gray-600 dark:text-gray-200'}`}>{status ? 'Ativo' : 'Inativo'}</span>;
    }

    const styles: { [key: string]: string } = {
      'Aprovada': 'bg-green-100 text-green-800 dark:bg-green-700 dark:text-green-100',
      'Aprovado': 'bg-green-100 text-green-800 dark:bg-green-700 dark:text-green-100',
      'Ativa': 'bg-green-100 text-green-800 dark:bg-green-700 dark:text-green-100',
      'Paga': 'bg-green-100 text-green-800 dark:bg-green-700 dark:text-green-100',
      'Pendente': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-700 dark:text-yellow-100',
      'Em Análise': 'bg-blue-100 text-blue-800 dark:bg-blue-700 dark:text-blue-100',
      'Rejeitada': 'bg-red-100 text-red-800 dark:bg-red-700 dark:text-red-100',
      'Negado': 'bg-red-100 text-red-800 dark:bg-red-700 dark:text-red-100',
      'Vencida': 'bg-red-100 text-red-800 dark:bg-red-700 dark:text-red-100',
      'Cancelada': 'bg-gray-100 text-gray-800 dark:bg-gray-600 dark:text-gray-200',
    };
    return <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${styles[status]}`}>{status}</span>;
  };

  const allTabs: { id: ActiveTab; name: string; icon: React.ElementType; condition?: boolean }[] = [
    { id: 'dashboard', name: 'Dashboard', icon: HomeIcon, condition: true },
    { id: 'users', name: 'Usuários', icon: UsersIcon, condition: true },
    { id: 'documents', name: 'Documentos', icon: FolderIcon, condition: true },
    { id: 'policies', name: 'Apólices', icon: DocumentTextIcon, condition: true },
    { id: 'invoices', name: 'Faturas', icon: CreditCardIcon, condition: true },
    { id: 'quotes', name: 'Cotações', icon: CurrencyDollarIcon, condition: true },
    { id: 'products', name: 'Produtos', icon: TagIcon, condition: true },
    { id: 'claims', name: 'Sinistros', icon: ExclamationTriangleIcon, condition: true },
    { id: 'market', name: 'Pesquisa de Mercado', icon: MagnifyingGlassCircleIcon, condition: true },
    { id: 'reports', name: 'Relatórios', icon: ChartBarIcon, condition: true },
    { id: 'accessLogs', name: 'Relatório de Acessos', icon: ClipboardDocumentListIcon, condition: ['Profissional', 'Empresarial', 'Teste'].includes(currentCompany?.plan || '') },
    { id: 'companyAnnouncements', name: 'Anúncios', icon: MegaphoneIcon, condition: canManageCompanyAnnouncements },
    { id: 'companyBanners', name: 'Banners', icon: PhotoIcon, condition: canManageCompanyBanners },
    { id: 'settings', name: 'Configurações', icon: Cog6ToothIcon, condition: true },
  ];
  const tabs = allTabs.filter(tab => tab.condition);

  const TabButton: React.FC<{ id: ActiveTab, name: string, icon: React.ElementType }> = ({ id, name, icon: Icon }) => (
    <button
      onClick={() => onNavigate(reverseViewMap[id])}
      className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === id ? 'bg-blue-600 text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}`}
    >
      <Icon className="h-5 w-5 mr-2" />
      {name}
    </button>
  );

  const renderContent = () => {
    switch(activeTab) {
      case 'dashboard':
        return <QuotesStatusChart data={quoteChartData} title="Status das Cotações" />;
      case 'users':
        const paginatedUsers = getPaginatedData(filteredUsers, currentPages.users);
        const workShiftMap = workShifts.reduce((acc, shift) => {
            acc[shift.id] = shift.name;
            return acc;
        }, {} as Record<string, string>);
        return (
          <>
            <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
              <h5 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Todos os Usuários</h5>
              <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                 <div className="relative flex-grow">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                    </div>
                    <input 
                        type="text" 
                        placeholder="Buscar usuário..." 
                        value={userSearchTerm}
                        onChange={(e) => { setUserSearchTerm(e.target.value); setCurrentPages(prev => ({...prev, users: 1})) }}
                        className="block w-full rounded-md border-gray-300 pl-10 focus:border-blue-500 focus:ring-blue-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white py-2"
                        aria-label="Buscar usuário por nome ou email"
                    />
                 </div>
                 <button onClick={() => setIsBulkEmailModalOpen(true)} className="flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 whitespace-nowrap">
                    <EnvelopeIcon className="h-5 w-5 mr-2" /> Email em Massa
                 </button>
                 <button onClick={() => setIsNewUserModalOpen(true)} className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 whitespace-nowrap">
                    <PlusIcon className="h-5 w-5 mr-2" /> Adicionar
                 </button>
              </div>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Nome</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Função</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Turno</th>
                            <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ações</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {paginatedUsers.length > 0 ? paginatedUsers.map((user: User) => (
                            <tr key={user.id}>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <img className="h-10 w-10 rounded-full" src={user.avatar} alt="" />
                                        <div className="ml-4">
                                            <div className="text-sm font-medium text-gray-900 dark:text-white">{user.name}</div>
                                            <div className="text-sm text-gray-500 dark:text-gray-400">{user.email}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(user.role as any)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{user.workShiftId ? workShiftMap[user.workShiftId] || 'N/A' : 'N/A'}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <button onClick={() => { setUserToView(user); setIsUserDetailModalOpen(true); }} className="text-gray-500 hover:text-gray-800 p-2" aria-label={`Ver detalhes de ${user.name}`}><EyeIcon className="h-5 w-5"/></button>
                                    <button onClick={() => { setUserToEdit(user); setIsEditUserModalOpen(true); }} className="text-indigo-600 hover:text-indigo-900 p-2" aria-label={`Editar usuário ${user.name}`}><PencilIcon className="h-5 w-5"/></button>
                                    <button onClick={() => setUserToDelete(user)} className="text-red-600 hover:text-red-900 p-2 ml-2" aria-label={`Excluir usuário ${user.name}`}><TrashIcon className="h-5 w-5"/></button>
                                </td>
                            </tr>
                        )) : (
                            <tr><td colSpan={4} className="px-6 py-4 text-center text-sm text-gray-500 dark:text-gray-400">Nenhum usuário encontrado.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
            <Pagination currentPage={currentPages.users} totalPages={Math.ceil(filteredUsers.length / ITEMS_PER_PAGE)} onPageChange={(p) => handlePageChange('users', p)} itemsPerPage={ITEMS_PER_PAGE} totalItems={filteredUsers.length} />
          </>
        );
      case 'documents':
        const paginatedDocuments = getPaginatedData(documents, currentPages.documents);
        return (
          <>
            <div className="flex justify-between items-center mb-4">
              <h5 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Todos os Documentos</h5>
              <button onClick={() => setIsNewDocumentModalOpen(true)} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                <PlusIcon className="h-5 w-5 mr-2" /> Adicionar Documento
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Nome do Arquivo</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Cliente</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Tipo</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Data de Upload</th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ações</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {paginatedDocuments.map((doc: Document) => (
                    <tr key={doc.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{doc.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{doc.clientName}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{doc.type}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{new Date(doc.uploadDate).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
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
            </div>
            <Pagination currentPage={currentPages.documents} totalPages={Math.ceil(documents.length / ITEMS_PER_PAGE)} onPageChange={(p) => handlePageChange('documents', p)} itemsPerPage={ITEMS_PER_PAGE} totalItems={documents.length}/>
          </>
        );
      case 'policies':
        const paginatedPolicies = getPaginatedData(policies, currentPages.policies);
        return (
          <>
            <div className="flex justify-between items-center mb-4">
              <h5 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Todas as Apólices</h5>
              <button onClick={() => setIsNewPolicyModalOpen(true)} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                <PlusIcon className="h-5 w-5 mr-2" /> Nova Apólice
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Nº Apólice</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Cliente</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Comissão</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Vigência</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ações</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {paginatedPolicies.map((policy: InsurancePolicy) => (
                    <tr key={policy.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{policy.policyNumber}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{policy.clientName}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{policy.commission?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) ?? 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                         {editingPolicyId === policy.id ? (
                           <div className="flex gap-2">
                             <input type="date" name="startDate" value={editedPolicyData?.startDate} onChange={handlePolicyDateChange} className="w-full p-1 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"/>
                             <input type="date" name="endDate" value={editedPolicyData?.endDate} onChange={handlePolicyDateChange} className="w-full p-1 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"/>
                           </div>
                         ) : (
                           `${new Date(policy.startDate).toLocaleDateString('pt-BR', {timeZone: 'UTC'})} - ${new Date(policy.endDate).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}`
                         )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(policy.status as any)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        {editingPolicyId === policy.id ? (
                          <>
                            <button onClick={() => handleSaveEditedPolicy(policy.id)} className="text-green-600 hover:text-green-900 p-2">Salvar</button>
                            <button onClick={handleCancelEditPolicy} className="text-red-600 hover:text-red-900 p-2 ml-2">Cancelar</button>
                          </>
                        ) : (
                          <button onClick={() => handleEditPolicy(policy)} className="text-indigo-600 hover:text-indigo-900 p-2"><PencilIcon className="h-5 w-5"/></button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination currentPage={currentPages.policies} totalPages={Math.ceil(policies.length / ITEMS_PER_PAGE)} onPageChange={(p) => handlePageChange('policies', p)} itemsPerPage={ITEMS_PER_PAGE} totalItems={policies.length}/>
          </>
        );
      case 'invoices':
        const paginatedInvoices = getPaginatedData(invoices, currentPages.invoices);
        return (
          <>
            <h5 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4">Todas as Faturas</h5>
             <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Fatura ID</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Cliente</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Valor</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Vencimento</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ações</th>
                  </tr>
                </thead>
                 <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {paginatedInvoices.map((invoice: Invoice) => (
                    <tr key={invoice.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{invoice.id}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{invoice.clientName}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{invoice.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{new Date(invoice.dueDate).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(invoice.status as any)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                         <button onClick={() => handleToggleInvoiceStatus(invoice.id)} className="text-indigo-600 hover:text-indigo-900 p-2">
                           {invoice.status === 'Paga' ? 'Marcar como Pendente' : 'Marcar como Paga'}
                         </button>
                      </td>
                    </tr>
                  ))}
                 </tbody>
              </table>
            </div>
            <Pagination currentPage={currentPages.invoices} totalPages={Math.ceil(invoices.length / ITEMS_PER_PAGE)} onPageChange={(p) => handlePageChange('invoices', p)} itemsPerPage={ITEMS_PER_PAGE} totalItems={invoices.length}/>
          </>
        );
      case 'quotes':
        const paginatedQuotes = getPaginatedData(quotes, currentPages.quotes);
        return (
          <>
            <div className="flex justify-between items-center mb-4">
              <h5 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Todas as Cotações</h5>
              <button onClick={() => { setIsNewQuoteModalOpen(true); setMarketQuoteToImport(null); }} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                <PlusIcon className="h-5 w-5 mr-2" /> Nova Cotação
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">ID</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Cliente</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Valor</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Comissão</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ações</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {paginatedQuotes.map((quote: Quote) => (
                    <tr key={quote.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{quote.id}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{quote.clientName}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{quote.value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{quote.commission?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) ?? 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(quote.status as any)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button onClick={() => { setQuoteToView(quote); setIsQuoteModalEditable(quote.status === 'Pendente'); }} className="text-indigo-600 hover:text-indigo-900 p-2">
                          <EyeIcon className="h-5 w-5"/>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination currentPage={currentPages.quotes} totalPages={Math.ceil(quotes.length / ITEMS_PER_PAGE)} onPageChange={(p) => handlePageChange('quotes', p)} itemsPerPage={ITEMS_PER_PAGE} totalItems={quotes.length}/>
          </>
        );
      case 'products':
        const paginatedProducts = getPaginatedData(products, currentPages.products);
        return (
          <>
            <div className="flex justify-between items-center mb-4">
              <h5 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Produtos de Seguro</h5>
              <div className="flex items-center gap-2">
                <button onClick={() => setIsNewPolicyModalOpen(true)} className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
                    <PlusIcon className="h-5 w-5 mr-2" /> Nova Apólice
                </button>
                <button onClick={() => { setProductToEdit(null); setIsNewProductModalOpen(true); }} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                  <PlusIcon className="h-5 w-5 mr-2" /> Adicionar Produto
                </button>
              </div>
            </div>
             <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Nome</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Categoria</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Comissão</th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ações</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {paginatedProducts.map((p: InsuranceProduct) => (
                    <tr key={p.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{p.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{p.category}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{p.commissionRate ?? 'N/A'}%</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button onClick={() => { setProductToEdit(p); setIsNewProductModalOpen(true); }} className="text-indigo-600 hover:text-indigo-900 p-2"><PencilIcon className="h-5 w-5"/></button>
                        <button onClick={() => handleDeleteProduct(p)} className="text-red-600 hover:text-red-900 p-2 ml-2"><TrashIcon className="h-5 w-5"/></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
             <Pagination currentPage={currentPages.products} totalPages={Math.ceil(products.length / ITEMS_PER_PAGE)} onPageChange={(p) => handlePageChange('products', p)} itemsPerPage={ITEMS_PER_PAGE} totalItems={products.length}/>
          </>
        );
      case 'claims':
        const paginatedClaims = getPaginatedData(claims, currentPages.claims);
        return (
          <>
            <h5 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4">Todos os Sinistros</h5>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">ID Sinistro</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Cliente</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Data</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ações</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {paginatedClaims.map((claim: Claim) => (
                    <tr key={claim.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{claim.id}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{claim.clientName}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{new Date(claim.claimDate).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(claim.status as any)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button 
                            onClick={() => setClaimToView(claim)} 
                            className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                            aria-label={`Analisar sinistro ${claim.id}`}
                        >
                            <EyeIcon className="h-4 w-4 mr-1.5" />
                            Analisar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination currentPage={currentPages.claims} totalPages={Math.ceil(claims.length / ITEMS_PER_PAGE)} onPageChange={(p) => handlePageChange('claims', p)} itemsPerPage={ITEMS_PER_PAGE} totalItems={claims.length}/>
          </>
        );
      case 'market':
        return <MarketResearchTool onInitiateImport={handleInitiateImport} />;
      case 'reports':
        return (
          <div className="space-y-6">
            <h5 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Relatórios Gerenciais</h5>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <LineChart data={salesPerformanceData} title="Performance de Vendas (Prêmios de Novas Apólices)" isCurrency />
              <PieChart data={userRoleData} title="Distribuição de Usuários por Função" />
              <MonthlyRevenueChart data={monthlyRevenueData} />
              <ClaimsByTypeChart data={claimsByTypeData} />
              <PoliciesByTypeChart data={policiesByTypeData} />
              <QuotesByBrokerChart data={commissionsByBrokerData} title="Comissões por Corretor (Apólices Ativas)" isCurrency />
              <QuotesByBrokerChart data={quotesByBrokerData} />
            </div>
          </div>
        );
      case 'settings':
        const companyBrokers = users.filter(u => u.role === UserRole.BROKER);
        return (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    {companySettings ? <AdminSettingsPage 
                        settings={companySettings} 
                        brokers={companyBrokers} 
                        onSave={(s, updatedCompany) => {
                            setAllCompanySettings(prev => prev.map(cs => cs.companyId === s.companyId ? s : cs));
                            if (updatedCompany && currentCompany) {
                                setCompanies(prev => prev.map(c => String(c.id) === String(currentCompany.id) ? { ...c, ...updatedCompany } : c));
                            }
                            setNotification({ message: 'Configurações salvas com sucesso!', type: 'success' });
                        }} 
                        currentCompany={currentCompany}
                        companyData={{users, policies, quotes, claims, products, documents, invoices, conversations, chatMessages}}
                        currentUser={currentUser}
                    /> : <div>Carregando configurações...</div>}
                </div>
                <div className="lg:col-span-1">
                    {['Empresarial', 'Teste'].includes(currentCompany?.plan || '') && (
                     <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                        <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Turnos de Trabalho</h5>
                        <form onSubmit={handleSaveShift} className="space-y-3">
                            <input type="text" placeholder="Nome do Turno" value={newShift.name} onChange={(e) => setNewShift(p=>({...p, name: e.target.value}))} required className="input-form" />
                            <div className="flex gap-2">
                                <input type="time" placeholder="Início" value={newShift.startTime} onChange={(e) => setNewShift(p=>({...p, startTime: e.target.value}))} required className="input-form" />
                                <input type="time" placeholder="Fim" value={newShift.endTime} onChange={(e) => setNewShift(p=>({...p, endTime: e.target.value}))} required className="input-form" />
                            </div>
                            <button type="submit" className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">{shiftToEdit ? 'Salvar' : 'Adicionar'}</button>
                            {shiftToEdit && <button type="button" onClick={() => setShiftToEdit(null)} className="w-full px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Cancelar</button>}
                        </form>
                        <hr className="my-4 dark:border-gray-700"/>
                        <ul className="space-y-2 max-h-60 overflow-y-auto">
                            {workShifts.map(shift => (
                                <li key={shift.id} className="flex justify-between items-center p-2 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                    <div>
                                        <p className="font-semibold text-gray-800 dark:text-gray-100">{shift.name}</p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">{shift.startTime} - {shift.endTime}</p>
                                    </div>
                                    <div>
                                        <button onClick={() => setShiftToEdit(shift)} className="p-1 text-indigo-600"><PencilIcon className="h-4 w-4"/></button>
                                        <button onClick={() => setShiftToDelete(shift)} className="p-1 text-red-600"><TrashIcon className="h-4 w-4"/></button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                    )}
                </div>
            </div>
        );
      case 'accessLogs':
        const paginatedLogs = getPaginatedData(filteredAccessLogs, currentPages.accessLogs);
        return (
          <>
            <h5 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4">Relatório de Acessos</h5>
            <div className="flex gap-4 mb-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="flex-1">
                    <label className="text-sm">Filtrar por Função:</label>
                    <select value={logFilters.role} onChange={e => setLogFilters(f => ({...f, role: e.target.value}))} className="input-form">
                        <option value="all">Todos</option>
                        <option value={UserRole.ADMIN}>Administrador</option>
                        <option value={UserRole.BROKER}>Corretor</option>
                        <option value={UserRole.COLLABORATOR}>Colaborador</option>
                        <option value={UserRole.CLIENT}>Cliente</option>
                    </select>
                </div>
                <div className="flex-1">
                    <label className="text-sm">Filtrar por Data:</label>
                    <input type="date" value={logFilters.date} onChange={e => setLogFilters(f => ({...f, date: e.target.value}))} className="input-form" />
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                     <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Usuário</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Função</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Data e Hora</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {paginatedLogs.map((log: AccessLog) => (
                            <tr key={log.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{log.userName}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{log.userRole}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{new Date(log.timestamp).toLocaleString('pt-BR')}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <Pagination currentPage={currentPages.accessLogs} totalPages={Math.ceil(filteredAccessLogs.length / ITEMS_PER_PAGE)} onPageChange={(p) => handlePageChange('accessLogs', p)} itemsPerPage={ITEMS_PER_PAGE} totalItems={filteredAccessLogs.length}/>
          </>
        );
      case 'companyAnnouncements':
          const companyAnnouncements = allAnnouncements.filter(a => a.companyId === currentUser.companyId);
          const paginatedAnnouncements = getPaginatedData(companyAnnouncements, currentPages.announcements);
          return (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-1 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border dark:border-gray-700">
                      <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">{announcementToEdit ? 'Editar Anúncio' : 'Criar Anúncio'}</h5>
                      <form onSubmit={handleSaveAnnouncement} className="space-y-4">
                          <div>
                              <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Título</label>
                              <input type="text" id="title" value={newAnnouncement.title} onChange={(e) => setNewAnnouncement(p => ({...p, title: e.target.value}))} required className="input-form" />
                          </div>
                          <div>
                              <label htmlFor="message" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Mensagem</label>
                              <textarea id="message" rows={4} value={newAnnouncement.message} onChange={(e) => setNewAnnouncement(p => ({...p, message: e.target.value}))} required className="input-form" />
                          </div>
                          <div>
                              <label htmlFor="type" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Tipo</label>
                              <select id="type" value={newAnnouncement.type} onChange={(e) => setNewAnnouncement(p => ({...p, type: e.target.value as Announcement['type']}))} className="input-form">
                                  <option>Informativo</option>
                                  <option>Alerta</option>
                                  <option>Promoção</option>
                              </select>
                          </div>
                          <div className="flex items-start">
                              <div className="flex h-5 items-center">
                                  <input id="isActive" type="checkbox" checked={newAnnouncement.isActive} onChange={(e) => setNewAnnouncement(p => ({...p, isActive: e.target.checked}))} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                              </div>
                              <div className="ml-3 text-sm">
                                  <label htmlFor="isActive" className="font-medium text-gray-700 dark:text-gray-300">Ativo</label>
                                  <p className="text-gray-500 dark:text-gray-400">Anúncios ativos serão exibidos para os usuários da sua empresa.</p>
                              </div>
                          </div>
                          <div className="flex items-center gap-2">
                              <button type="submit" className="flex-1 inline-flex justify-center rounded-md border border-transparent bg-blue-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-blue-700">{announcementToEdit ? 'Salvar' : 'Criar'}</button>
                              {announcementToEdit && <button type="button" onClick={() => setAnnouncementToEdit(null)} className="rounded-md border border-gray-300 bg-white py-2 px-4 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 dark:bg-gray-600 dark:text-gray-200 dark:border-gray-500 dark:hover:bg-gray-500">Cancelar</button>}
                          </div>
                      </form>
                  </div>
                  <div className="lg:col-span-2">
                      <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Anúncios da Empresa</h5>
                      <div className="overflow-x-auto">
                          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                              <thead className="bg-gray-50 dark:bg-gray-700">
                                  <tr>
                                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Título</th>
                                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ações</th>
                                  </tr>
                              </thead>
                              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                  {paginatedAnnouncements.map((ann: Announcement) => (
                                      <tr key={ann.id}>
                                          <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{ann.title}</td>
                                          <td className="px-4 py-3 text-sm">{getStatusBadge(ann.isActive)}</td>
                                          <td className="px-4 py-3 text-right text-sm font-medium">
                                              <button onClick={() => setAnnouncementToEdit(ann)} className="text-indigo-600 hover:text-indigo-900 p-1"><PencilIcon className="h-5 w-5"/></button>
                                              <button onClick={() => setAnnouncementToDelete(ann)} className="text-red-600 hover:text-red-900 p-1 ml-2"><TrashIcon className="h-5 w-5"/></button>
                                          </td>
                                      </tr>
                                  ))}
                              </tbody>
                          </table>
                      </div>
                      <Pagination currentPage={currentPages.announcements} totalPages={Math.ceil(companyAnnouncements.length / ITEMS_PER_PAGE)} onPageChange={(p) => handlePageChange('announcements', p)} itemsPerPage={ITEMS_PER_PAGE} totalItems={companyAnnouncements.length}/>
                  </div>
              </div>
          );
      case 'companyBanners':
            const companyBanners = allLoginBanners.filter(b => b.companyId === currentUser.companyId);
            return (
              <>
                <div className="flex justify-between items-center mb-4">
                    <h5 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Gerenciar Banners de Login da Empresa</h5>
                    <button onClick={() => { setBannerToEdit(null); setIsLoginBannerModalOpen(true); }} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                        <PlusIcon className="h-5 w-5 mr-2" /> Novo Banner
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Título</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Tipo</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {companyBanners.map(banner => (
                                <tr key={banner.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{banner.title}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{banner.type}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(banner.isActive)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button onClick={() => { setBannerToEdit(banner); setIsLoginBannerModalOpen(true); }} className="text-indigo-600 hover:text-indigo-900 p-2"><PencilIcon className="h-5 w-5"/></button>
                                        <button onClick={() => setBannerToDelete(banner)} className="text-red-600 hover:text-red-900 p-2 ml-2"><TrashIcon className="h-5 w-5"/></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
              </>
            );
      default:
        return null;
    }
  };

  return (
    <div>
        <style>{`.input-form { display: block; width: 100%; border-radius: 0.375rem; border: 1px solid #D1D5DB; padding: 0.5rem 0.75rem; font-size: 0.875rem; } .dark .input-form { background-color: #374151; border-color: #4B5563; color: #F3F4F6; }`}</style>
      {notification && <Notification message={notification.message} type={notification.type} onClose={() => setNotification(null)} />}
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardCard 
          title={t.totalUsers} 
          value={stats.totalUsers.toString()} 
          icon={<UsersIcon className="h-8 w-8 text-white" />} 
          color="bg-blue-500" 
          onClick={() => onNavigate('Usuários')} 
          tooltipText={t.totalUsersTooltip} 
          currentValue={stats.totalUsers}
          limitValue={planLimits.users}
        />
        <DashboardCard 
          title={t.activePolicies} 
          value={stats.activePolicies.toString()} 
          icon={<DocumentTextIcon className="h-8 w-8 text-white" />} 
          color="bg-green-500" 
          onClick={() => onNavigate('Apólices')} 
          tooltipText={t.activePoliciesTooltip} 
          currentValue={stats.activePolicies}
          limitValue={planLimits.policies}
        />
        <DashboardCard 
          title={t.pendingQuotes} 
          value={stats.pendingQuotes.toString()} 
          icon={<CurrencyDollarIcon className="h-8 w-8 text-white" />} 
          color="bg-yellow-500" 
          onClick={() => onNavigate('Cotações')} 
          tooltipText={t.pendingQuotesTooltip} 
        />
        <DashboardCard 
          title={t.openClaims} 
          value={stats.openClaims.toString()} 
          icon={<ExclamationTriangleIcon className="h-8 w-8 text-white" />} 
          color="bg-red-500" 
          onClick={() => onNavigate('Sinistros')} 
          tooltipText={t.openClaimsTooltip} 
        />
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
              {renderContent()}
           </div>
        </div>
      </div>
      
      {/* Modals */}
      {isNewUserModalOpen && <NewUserModal onClose={() => setIsNewUserModalOpen(false)} onSave={handleAddNewUser} allowedRoles={[UserRole.CLIENT, UserRole.BROKER, UserRole.COLLABORATOR, UserRole.ADMIN]} defaultCompanyId={currentUser.companyId} workShifts={workShifts} companyPlan={currentCompany?.plan} />}
      {userToEdit && <EditUserModal user={userToEdit} onClose={() => setUserToEdit(null)} onSave={handleEditUser} workShifts={workShifts} companyPlan={currentCompany?.plan} />}
      {isUserDetailModalOpen && userToView && <UserDetailModal user={userToView} quotes={quotes} policies={policies} onClose={() => setIsUserDetailModalOpen(false)} />}
      {userToDelete && <ConfirmationModal title="Confirmar Exclusão" message={`Tem certeza que deseja excluir o usuário "${userToDelete.name}"?`} onClose={() => setUserToDelete(null)} onConfirm={handleDeleteUser} confirmButtonText="Excluir"/>}

      {isNewQuoteModalOpen && <NewQuoteModal onClose={() => setIsNewQuoteModalOpen(false)} onSave={handleSaveQuote} clients={users.filter(u => u.role === UserRole.CLIENT)} brokers={users.filter(u => u.role === UserRole.BROKER)} products={products} marketQuote={marketQuoteToImport} currentUser={currentUser} companySettings={companySettings} />}
      {quoteToView && <QuoteDetailModal quote={quoteToView} onClose={() => setQuoteToView(null)} isEditable={isQuoteModalEditable} onSave={handleUpdateQuote} />}
      {quoteToConfirmImport && <ImportQuoteModal quote={quoteToConfirmImport} onClose={() => setQuoteToConfirmImport(null)} onConfirm={handleConfirmImport} />}

      {isNewProductModalOpen && <NewProductModal onClose={() => { setIsNewProductModalOpen(false); setProductToEdit(null); }} onSave={handleSaveProduct} productToEdit={productToEdit} />}
      {claimToView && <ClaimDetailModal claim={claimToView} onClose={() => setClaimToView(null)} onSave={handleSaveClaim} />}
      {isBulkEmailModalOpen && <BulkEmailModal users={users} onClose={() => setIsBulkEmailModalOpen(false)} onSend={handleSendBulkEmail} />}
      {isNewDocumentModalOpen && <NewDocumentModal clients={users.filter(u => u.role === UserRole.CLIENT)} onClose={() => setIsNewDocumentModalOpen(false)} onSave={handleAddNewDocument}/>}
      {documentToDelete && <ConfirmationModal title="Excluir Documento" message={`Tem certeza que deseja excluir o documento "${documentToDelete.name}"?`} onClose={() => setDocumentToDelete(null)} onConfirm={handleDeleteDocument} confirmButtonText="Excluir" />}
      {isNewPolicyModalOpen && <NewPolicyModal onClose={() => setIsNewPolicyModalOpen(false)} onSave={handleSavePolicy} clients={users.filter(u => u.role === UserRole.CLIENT)} brokers={users.filter(u => u.role === UserRole.BROKER)} />}
      {announcementToDelete && <ConfirmationModal title="Excluir Anúncio" message={`Deseja excluir o anúncio "${announcementToDelete.title}"?`} onClose={() => setAnnouncementToDelete(null)} onConfirm={handleDeleteAnnouncement} confirmButtonText="Excluir" />}
      {isLoginBannerModalOpen && <LoginBannerModal onClose={() => { setIsLoginBannerModalOpen(false); setBannerToEdit(null); }} onSave={handleSaveLoginBanner} bannerToEdit={bannerToEdit} />}
      {bannerToDelete && <ConfirmationModal title="Excluir Banner" message={`Deseja excluir o banner "${bannerToDelete.title}"?`} onClose={() => setBannerToDelete(null)} onConfirm={handleDeleteLoginBanner} confirmButtonText="Excluir" />}
      {shiftToDelete && <ConfirmationModal title="Excluir Turno" message={`Deseja excluir o turno "${shiftToDelete.name}"?`} onClose={() => setShiftToDelete(null)} onConfirm={handleDeleteShift} confirmButtonText="Excluir" />}

    </div>
  );
};

export default AdminDashboard;
