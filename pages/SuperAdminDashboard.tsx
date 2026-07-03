import React, { useState, useMemo, useEffect } from 'react';
// FIX: Import the 'InsuranceProduct' type to resolve 'Cannot find name' error.
import { Company, User, InsurancePolicy, Quote, Claim, UserRole, Document, Invoice, InsuranceProduct, CompanySettings, AdminNotification, Announcement, SponsorshipAd, CompanyRequest, SiteContent, LoginScreenBanner, ChatConversation, ChatMessage, Plan, ThemeSettings } from '../types';
import DashboardCard from '../components/DashboardCard';
// FIX: Added XMarkIcon to the import list.
// FIX: Import CreditCardIcon from '@heroicons/react/24/outline' to resolve 'Cannot find name' error.
// FIX: Import ArrowTopRightOnSquareIcon to resolve 'Cannot find name' error.
import { BuildingOffice2Icon, PlusIcon, PencilIcon, TrashIcon, UsersIcon, GlobeAmericasIcon, Cog6ToothIcon, HomeIcon, CurrencyDollarIcon, DocumentTextIcon, ExclamationTriangleIcon, BanknotesIcon, ChartPieIcon, MegaphoneIcon, EyeIcon, StarIcon, PhotoIcon, LinkIcon, ChatBubbleBottomCenterTextIcon, IdentificationIcon, InboxArrowDownIcon, CheckCircleIcon, XCircleIcon, XMarkIcon, ArrowDownTrayIcon, ArrowPathIcon, CreditCardIcon, EyeDropperIcon, ArrowTopRightOnSquareIcon, CircleStackIcon, MagnifyingGlassCircleIcon } from '@heroicons/react/24/outline';
import NewCompanyModal from '../components/NewCompanyModal';
import ConfirmationModal from '../components/ConfirmationModal';
import Notification from '../components/Notification';
import Pagination from '../components/Pagination';
import NewUserModal from '../components/NewUserModal';
import EditUserModal from '../components/EditUserModal';
import SuperAdminSettingsPage from './SuperAdminSettingsPage';
import CompanyDetailModal from '../components/CompanyDetailModal';
import SponsorshipBanner from '../components/SponsorshipBanner';
import SiteSettingsPage from './SiteSettingsPage';
// FIX: Import TranslationSet from types.ts to break circular dependency.
import { TranslationSet } from '../types';
import LoginBannerModal from '../components/LoginBannerModal';
import LineChart from '../components/LineChart';
import PieChart from '../components/PieChart';

// Helper to avoid circular dependency with App.tsx
const encryptPassword = (password: string) => btoa(password);

declare var JSZip: any;

const shadeColor = (color: string, percent: number) => {
    if (!color || color.length < 7) return '#000000'; // Return a default if color is invalid
    let R = parseInt(color.substring(1, 3), 16);
    let G = parseInt(color.substring(3, 5), 16);
    let B = parseInt(color.substring(5, 7), 16);

    R = parseInt(String(R * (100 + percent) / 100));
    G = parseInt(String(G * (100 + percent) / 100));
    B = parseInt(String(B * (100 + percent) / 100));

    R = (R < 255) ? R : 255;
    G = (G < 255) ? G : 255;
    B = (B < 255) ? B : 255;

    const RR = ((R.toString(16).length === 1) ? "0" + R.toString(16) : R.toString(16));
    const GG = ((G.toString(16).length === 1) ? "0" + G.toString(16) : G.toString(16));
    const BB = ((B.toString(16).length === 1) ? "0" + B.toString(16) : B.toString(16));

    return "#" + RR + GG + BB;
};


// --- Sponsorship Settings Component ---
interface SponsorshipSettingsPageProps {
  sponsorshipAd: SponsorshipAd;
  onSave: (updatedAd: SponsorshipAd) => void;
}

const SponsorshipSettingsPage: React.FC<SponsorshipSettingsPageProps> = ({ sponsorshipAd, onSave }) => {
  const [formData, setFormData] = useState<SponsorshipAd>(sponsorshipAd);
  
  useEffect(() => {
    setFormData(sponsorshipAd);
  }, [sponsorshipAd]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, isActive: e.target.checked }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Form Section */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-6">Configurações do Banner de Patrocínio</h5>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Is Active Toggle */}
          <div className="flex items-center justify-between bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg">
            <label htmlFor="isActive" className="font-medium text-gray-900 dark:text-gray-100">Exibir Banner de Patrocínio</label>
            <div className="relative inline-block w-10 mr-2 align-middle select-none transition duration-200 ease-in">
                <input 
                    type="checkbox" 
                    name="isActive" 
                    id="isActive" 
                    checked={formData.isActive}
                    onChange={handleToggle}
                    className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer"
                />
                <label htmlFor="isActive" className="toggle-label block overflow-hidden h-6 rounded-full bg-gray-300 dark:bg-gray-600 cursor-pointer"></label>
            </div>
          </div>
          
          {/* Image URL */}
          <div>
            <label htmlFor="imageUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">URL da Imagem</label>
            <div className="relative">
              <PhotoIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="text" id="imageUrl" name="imageUrl" value={formData.imageUrl} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="https://exemplo.com/imagem.png" />
            </div>
          </div>

          {/* Title */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Título</label>
            <div className="relative">
              <IdentificationIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="text" id="title" name="title" value={formData.title} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="Título chamativo do anúncio" />
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Descrição</label>
            <div className="relative">
              <ChatBubbleBottomCenterTextIcon className="h-5 w-5 text-gray-400 absolute left-3 top-4 -translate-y-1/2" />
              <textarea id="description" name="description" rows={3} value={formData.description} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="Descrição curta e impactante" />
            </div>
          </div>

          {/* Link URL */}
          <div>
            <label htmlFor="linkUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">URL do Link</label>
            <div className="relative">
              <LinkIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="text" id="linkUrl" name="linkUrl" value={formData.linkUrl} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="https://exemplo.com/saiba-mais" />
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Salvar Alterações</button>
          </div>
        </form>
      </div>
      
      {/* Preview Section */}
      <div>
        <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-6">Pré-visualização em Tempo Real</h5>
        <SponsorshipBanner ad={formData} />
      </div>
    </div>
  );
};
// --- End of Sponsorship Settings Component ---

// --- Appearance Settings Component ---
interface AppearanceSettingsPageProps {
  themeSettings: ThemeSettings;
  onSave: (updatedSettings: ThemeSettings) => void;
}

const AppearanceSettingsPage: React.FC<AppearanceSettingsPageProps> = ({ themeSettings, onSave }) => {
  const [formData, setFormData] = useState<ThemeSettings>(themeSettings);

  useEffect(() => {
    setFormData(themeSettings);
  }, [themeSettings]);
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({...prev, [e.target.name]: e.target.value }));
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };
  
  const previewStyle = {
    '--color-primary': formData.primaryColor,
    backgroundImage: `url('${formData.backgroundImageUrl}')`
  } as any;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Form Section */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-6">Personalizar Aparência da Plataforma</h5>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="primaryColor" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Cor Primária</label>
            <div className="flex items-center gap-4">
                <input type="color" id="primaryColor" name="primaryColor" value={formData.primaryColor} onChange={handleChange} className="h-10 w-10 p-1 border-none rounded-md cursor-pointer bg-transparent" />
                <input type="text" value={formData.primaryColor} onChange={handleChange} name="primaryColor" className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
            </div>
          </div>
           <div>
            <label htmlFor="backgroundImageUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">URL da Imagem de Fundo (Login)</label>
             <input type="text" id="backgroundImageUrl" name="backgroundImageUrl" value={formData.backgroundImageUrl} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
          </div>
           <div>
            <label htmlFor="logoUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">URL da Logo (deixe em branco para usar a padrão)</label>
             <input type="text" id="logoUrl" name="logoUrl" value={formData.logoUrl} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="https://exemplo.com/logo.png" />
          </div>
           <div className="flex justify-end">
            <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Salvar Alterações</button>
          </div>
        </form>
      </div>
      {/* Preview Section */}
      <div>
        <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-6">Pré-visualização da Tela de Login</h5>
        <div className="relative w-full h-[500px] bg-cover bg-center rounded-lg shadow-lg overflow-hidden border-4 border-gray-300 dark:border-gray-600" style={previewStyle}>
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <div className="w-full max-w-xs bg-black/20 backdrop-blur-md rounded-xl p-6 text-white border border-white/10">
                    <div className="flex items-center justify-center mb-4 h-10">
                        {formData.logoUrl ? (
                            <img src={formData.logoUrl} alt="WebSeguros Logo" className="h-full object-contain" />
                        ) : (
                            <h3 className="text-xl font-bold text-center">WebSeguros</h3>
                        )}
                    </div>
                    <div className="space-y-3">
                        <input type="email" placeholder="Email" className="w-full p-2 bg-white/10 border border-white/20 rounded-md placeholder-gray-300" readOnly />
                        <input type="password" placeholder="Senha" className="w-full p-2 bg-white/10 border border-white/20 rounded-md placeholder-gray-300" readOnly />
                        <button className="w-full py-2 font-semibold text-white rounded-md" style={{ backgroundColor: 'var(--color-primary)' }}>Entrar</button>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};


interface SuperAdminDashboardProps {
  activeView: string;
  onNavigate: (view: string) => void;
  companies: Company[];
  setCompanies: React.Dispatch<React.SetStateAction<Company[]>>;
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  policies: InsurancePolicy[];
  setPolicies: React.Dispatch<React.SetStateAction<InsurancePolicy[]>>;
  quotes: Quote[];
  setQuotes: React.Dispatch<React.SetStateAction<Quote[]>>;
  claims: Claim[];
  setClaims: React.Dispatch<React.SetStateAction<Claim[]>>;
  documents: Document[];
  setDocuments: React.Dispatch<React.SetStateAction<Document[]>>;
  invoices: Invoice[];
  setInvoices: React.Dispatch<React.SetStateAction<Invoice[]>>;
  products: InsuranceProduct[];
  setProducts: React.Dispatch<React.SetStateAction<InsuranceProduct[]>>;
  companySettings: CompanySettings[];
  setCompanySettings: React.Dispatch<React.SetStateAction<CompanySettings[]>>;
  adminNotifications: AdminNotification[];
  setAdminNotifications: React.Dispatch<React.SetStateAction<AdminNotification[]>>;
  announcements: Announcement[];
  setAnnouncements: React.Dispatch<React.SetStateAction<Announcement[]>>;
  sponsorshipAd: SponsorshipAd;
  setSponsorshipAd: React.Dispatch<React.SetStateAction<SponsorshipAd>>;
  loginBanners: LoginScreenBanner[];
  setLoginBanners: React.Dispatch<React.SetStateAction<LoginScreenBanner[]>>;
  companyRequests: CompanyRequest[];
  setCompanyRequests: React.Dispatch<React.SetStateAction<CompanyRequest[]>>;
  siteContent: SiteContent;
  setSiteContent: React.Dispatch<React.SetStateAction<SiteContent>>;
  conversations: ChatConversation[];
  chatMessages: ChatMessage[];
  plans: Plan[];
  setPlans: React.Dispatch<React.SetStateAction<Plan[]>>;
  t: TranslationSet;
  themeSettings: ThemeSettings;
  setThemeSettings: React.Dispatch<React.SetStateAction<ThemeSettings>>;
  onSendEmail?: (to: string, subject: string, body: string) => Promise<{ success: boolean; message?: string; error?: string }>;
}

const ITEMS_PER_PAGE = 10;

// FIX: Add CompanyDataForBackup interface definition to resolve 'Cannot find name' error.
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

const SuperAdminDashboard: React.FC<SuperAdminDashboardProps> = ({ 
    activeView, onNavigate, companies, setCompanies, users, setUsers, 
    policies, setPolicies, quotes, setQuotes, claims, setClaims,
    documents, setDocuments, invoices, setInvoices, products, setProducts, companySettings, setCompanySettings,
    adminNotifications, setAdminNotifications, announcements, setAnnouncements,
    sponsorshipAd, setSponsorshipAd, loginBanners, setLoginBanners, 
    companyRequests, setCompanyRequests, siteContent, setSiteContent, 
    conversations, chatMessages, plans, setPlans, t, themeSettings, setThemeSettings, onSendEmail
}) => {
  const [isNewCompanyModalOpen, setIsNewCompanyModalOpen] = useState(false);
  const [companyToEdit, setCompanyToEdit] = useState<Company | null>(null);
  const [companyToDelete, setCompanyToDelete] = useState<Company | null>(null);
  const [companyToView, setCompanyToView] = useState<Company | null>(null);
  
  const [isNewUserModalOpen, setIsNewUserModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<User | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' } | null>(null);
  
  const [requestToProcess, setRequestToProcess] = useState<{request: CompanyRequest, action: 'approve' | 'reject'} | null>(null);

  // Announcements state
  const [announcementToEdit, setAnnouncementToEdit] = useState<Announcement | null>(null);
  const [announcementToDelete, setAnnouncementToDelete] = useState<Announcement | null>(null);
  const [newAnnouncement, setNewAnnouncement] = useState<Omit<Announcement, 'id' | 'createdAt'>>({
      title: '',
      message: '',
      type: 'Informativo',
      isActive: true,
  });
  
  // Login Banners state
  const [isLoginBannerModalOpen, setIsLoginBannerModalOpen] = useState(false);
  const [bannerToEdit, setBannerToEdit] = useState<LoginScreenBanner | null>(null);
  const [bannerToDelete, setBannerToDelete] = useState<LoginScreenBanner | null>(null);
  const [draggedBannerId, setDraggedBannerId] = useState<string | null>(null);
  
  const [isBackingUpId, setIsBackingUpId] = useState<number | null>(null);
  const [companySearch, setCompanySearch] = useState('');
  
  // Plans state
  const [planToEdit, setPlanToEdit] = useState<Plan | null>(null);
  const [planToDelete, setPlanToDelete] = useState<Plan | null>(null);
  const [newPlan, setNewPlan] = useState({ name: '', monthlyFee: '', features: '' });

  const [currentPages, setCurrentPages] = useState({
    companies: 1,
    users: 1,
    policies: 1,
    quotes: 1,
    claims: 1,
    announcements: 1,
    requests: 1,
    loginBanners: 1,
  });
  
  const [selectedCompanyId, setSelectedCompanyId] = useState<'all' | number>('all');

  const viewMap: { [key: string]: string } = {
    'Dashboard': 'dashboard',
    'Empresas': 'companies',
    'Usuários Globais': 'users',
    'Apólices Globais': 'policies',
    'Cotações Globais': 'quotes',
    'Sinistros Globais': 'claims',
    'Relatórios': 'reports',
    'Anúncios': 'announcements',
    'Banners de Login': 'loginBanners',
    'Patrocínio': 'sponsorship',
    'Conteúdo do Site': 'siteContent',
    'Solicitações': 'requests',
    'Planos': 'plans',
    'Aparência': 'appearance',
    'Configurações': 'settings',
  };
  
  const activeTab = viewMap[activeView] || 'dashboard';

  const stats = useMemo(() => ({
    totalCompanies: companies.length,
    totalUsers: users.length,
    monthlyRecurringRevenue: companies.filter(c => c.subscriptionStatus === 'Ativa').reduce((sum, c) => sum + c.monthlyFee, 0),
    totalPremiumsVolume: policies.filter(p => p.status === 'Ativa').reduce((sum, p) => sum + p.premium, 0),
  }), [companies, users, policies]);
  
  const companyGrowthData = useMemo(() => {
    const months: { [key: string]: number } = {};
    const now = new Date();
    // Initialize last 12 months
    for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        months[key] = 0;
    }

    companies.forEach(company => {
        const companyDate = new Date(company.creationDate);
        const key = `${companyDate.getFullYear()}-${String(companyDate.getMonth() + 1).padStart(2, '0')}`;
        if (key in months) {
            months[key] += 1;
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
  }, [companies]);

  const planDistributionData = useMemo(() => {
    const planCounts = companies.reduce((acc, company) => {
        acc[company.plan] = (acc[company.plan] || 0) + 1;
        return acc;
    }, {} as { [key: string]: number });
    
    const planColors: { [key: string]: string } = {
        'Básico': '#3b82f6',
        'Profissional': '#8b5cf6',
        'Empresarial': '#10b981',
        'Teste': '#f97316',
    };

    return Object.entries(planCounts).map(([name, count]) => ({
        name,
        count,
        color: planColors[name] || '#6b7280'
    }));
  }, [companies]);

  const filteredData = useMemo(() => {
    if (selectedCompanyId === 'all') {
      return { users, policies, quotes, claims };
    }
    return {
      users: users.filter(u => u.companyId === selectedCompanyId),
      policies: policies.filter(p => p.companyId === selectedCompanyId),
      quotes: quotes.filter(q => q.companyId === selectedCompanyId),
      claims: claims.filter(c => c.companyId === selectedCompanyId),
    };
  }, [selectedCompanyId, users, policies, quotes, claims]);
  
  const handlePageChange = (tab: keyof typeof currentPages, page: number) => {
    setCurrentPages(prev => ({ ...prev, [tab]: page }));
  };

  const getPaginatedData = <T,>(data: T[], page: number) => {
    const startIndex = (page - 1) * ITEMS_PER_PAGE;
    return data.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  };

  const handleSaveCompany = (companyData: Omit<Company, 'id' | 'creationDate'>) => {
    if (companyToEdit) {
      // Edit existing company
      const updatedCompany = { ...companyToEdit, ...companyData };
      setCompanies(prev => prev.map(c => String(c.id) === String(updatedCompany.id) ? updatedCompany : c));
      setNotification({ message: 'Empresa atualizada com sucesso!', type: 'success' });
    } else {
      // Add new company
      const nextId = companies.length > 0 ? Math.max(0, ...companies.map(c => typeof c.id === 'number' ? c.id : 0)) + 1 : 1;
      const newCompany: Company = {
        id: nextId,
        creationDate: new Date().toISOString(),
        ...companyData,
      };
      setCompanies(prev => [newCompany, ...prev]);

      // NEW: Create an initial Admin user for the new company if none exists
      if (companyData.responsibleName && (companyData as any).responsibleEmail) {
          const nextUserId = users.length > 0 ? Math.max(0, ...users.map(u => typeof u.id === 'number' ? u.id : 0)) + 1 : 1;
          const initialAdminUser: User = {
              id: nextUserId,
              name: companyData.responsibleName,
              email: (companyData as any).responsibleEmail,
              role: UserRole.ADMIN,
              avatar: `https://i.pravatar.cc/150?u=${nextId}`,
              companyId: nextId,
              password: encryptPassword('123456'), // Default password
          };
          setUsers(prev => [initialAdminUser, ...prev]);
          
          if (onSendEmail) {
            onSendEmail(
              (companyData as any).responsibleEmail,
              `Bem-vindo à WebcelSeguros! Sua empresa ${companyData.name} foi ativada.`,
              `Olá ${companyData.responsibleName},\n\nParabéns! Sua empresa foi criada em nossa plataforma.\n\nAcesse agora:\n${window.location.origin}/?companyId=${nextId}\n\nSeu usuário administrador: ${(companyData as any).responsibleEmail}\nSenha temporária: 123456\n\nAtenciosamente,\nEquipe WebcelSeguros`
            ).then(res => {
              if (!res.success) {
                setNotification({ message: `Empresa criada, mas erro ao enviar e-mail: ${res.error}`, type: 'warning' });
              }
            });
          }

          setNotification({ 
              message: `Empresa "${companyData.name}" criada! E-mail de ativação solicitado para ${(companyData as any).responsibleEmail}. Link: ?companyId=${nextId}`, 
              type: 'success' 
          });
      } else {
          setNotification({ message: `Empresa "${companyData.name}" adicionada! Link direto: ?companyId=${nextId}`, type: 'success' });
      }
    }
    setIsNewCompanyModalOpen(false);
    setCompanyToEdit(null);
  };

  const handleDeleteCompany = () => {
    if (companyToDelete) {
      setCompanies(prev => prev.filter(c => String(c.id) !== String(companyToDelete.id)));
      setUsers(prev => prev.filter(u => u.companyId !== companyToDelete.id)); // Cascade delete users
      setCompanyToDelete(null);
      setNotification({ message: 'Empresa e todos os seus usuários foram removidos!', type: 'success' });
    }
  };
  
   const handleAddNewUser = (userData: Omit<User, 'id' | 'avatar'>) => {
    const nextId = users.length > 0 ? Math.max(0, ...users.map(u => typeof u.id === 'number' ? u.id : 0)) + 1 : 1;
    const newUser: User = {
      id: nextId,
      avatar: `https://i.pravatar.cc/150?u=${nextId}`,
      ...userData,
    };
    setUsers(prev => [newUser, ...prev]);
    setIsNewUserModalOpen(false);
    setNotification({ message: 'Usuário adicionado com sucesso!', type: 'success' });
  };

  const handleEditUser = (updatedUser: User) => {
    setUsers(prev => prev.map(u => String(u.id) === String(updatedUser.id) ? updatedUser : u));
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
  
  const handleSaveSponsorship = (updatedAd: SponsorshipAd) => {
    setSponsorshipAd(updatedAd);
    setNotification({ message: 'Configurações de patrocínio salvas!', type: 'success' });
  };
  
  const handleSaveSiteContent = (updatedContent: SiteContent) => {
    setSiteContent(updatedContent);
    setNotification({ message: 'Conteúdo do site salvo com sucesso!', type: 'success' });
  }

  const handleProcessRequest = () => {
      if (!requestToProcess) return;

      const { request, action } = requestToProcess;
      if (action === 'approve') {
          // Add new company
          const nextCompanyId = companies.length > 0 ? Math.max(0, ...companies.map(c => typeof c.id === 'number' ? c.id : 0)) + 1 : 1;
          const newCompany: Company = {
            id: nextCompanyId,
            creationDate: new Date().toISOString(),
            name: request.companyName,
            cnpj: request.cnpj,
            phone: request.phone,
            address: request.address,
            responsibleName: request.responsibleName,
            responsibleCpf: request.responsibleCpf,
            logo: `https://placehold.co/100x100/CCCCCC/FFFFFF/png?text=${request.companyName.substring(0,2).toUpperCase()}`,
            plan: 'Teste', // Start with a trial plan
            subscriptionStatus: 'Ativa',
            monthlyFee: 0,
            nextPaymentDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30-day trial
            loginBannersEnabled: true,
            trialExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          };
          setCompanies(prev => [newCompany, ...prev]);

          // Add admin user for that company
          const nextUserId = users.length > 0 ? Math.max(0, ...users.map(u => typeof u.id === 'number' ? u.id : 0)) + 1 : 1;
          const newAdminUser: User = {
              id: nextUserId,
              name: request.responsibleName,
              email: request.responsibleEmail,
              role: UserRole.ADMIN,
              avatar: `https://i.pravatar.cc/150?u=${request.responsibleEmail}`,
              companyId: newCompany.id,
              password: encryptPassword('123456'), // Default password
          };
          setUsers(prev => [newAdminUser, ...prev]);
          
          setCompanyRequests(prev => prev.map(r => String(r.id) === String(request.id) ? { ...r, status: 'Aprovada' } : r));
          
          // Send welcome email
          if (onSendEmail) {
            onSendEmail(
              request.responsibleEmail,
              `Bem-vindo à WebcelSeguros! Sua empresa ${request.companyName} foi ativada.`,
              `Olá ${request.responsibleName},\n\nParabéns! Sua empresa foi ativada em nossa plataforma.\n\nAcesse agora:\n${window.location.origin}/?companyId=${nextCompanyId}\n\nSeu usuário administrador: ${request.responsibleEmail}\nSenha temporária: 123456\n\nAtenciosamente,\nEquipe WebcelSeguros`
            ).then(res => {
              if (!res.success) {
                setNotification({ message: `Empresa aprovada, mas erro no e-mail: ${res.error}`, type: 'warning' });
              }
            });
          }

          setNotification({ message: `Empresa ${request.companyName} aprovada! E-mail de boas-vindas solicitado para ${request.responsibleEmail}.`, type: 'success' });
      } else {
          setCompanyRequests(prev => prev.map(r => String(r.id) === String(request.id) ? { ...r, status: 'Rejeitada' } : r));
          setNotification({ message: `Solicitação da empresa ${request.companyName} foi rejeitada.`, type: 'info' });
      }
      setRequestToProcess(null);
  }
  
  const handleSaveAnnouncement = (e: React.FormEvent) => {
      e.preventDefault();
      if (announcementToEdit) {
          // Update
          setAnnouncements(prev => prev.map(a => String(a.id) === String(announcementToEdit.id) ? { ...a, ...newAnnouncement, companyId: undefined } : a));
          setNotification({ message: 'Anúncio atualizado!', type: 'success' });
      } else {
          // Create
          const announcement: Announcement = {
              id: `ann-global-${Date.now()}`,
              createdAt: new Date().toISOString(),
              ...newAnnouncement,
          };
          setAnnouncements(prev => [announcement, ...prev]);
          setNotification({ message: 'Anúncio global criado!', type: 'success' });
      }
      setNewAnnouncement({ title: '', message: '', type: 'Informativo', isActive: true });
      setAnnouncementToEdit(null);
  };

  const handleDeleteAnnouncement = () => {
      if (announcementToDelete) {
          setAnnouncements(prev => prev.filter(a => String(a.id) !== String(announcementToDelete.id)));
          setAnnouncementToDelete(null);
          setNotification({ message: 'Anúncio removido.', type: 'success' });
      }
  };
  
  const handleSaveLoginBanner = (bannerData: Omit<LoginScreenBanner, 'id' | 'companyId'>) => {
    if (bannerToEdit) {
        setLoginBanners(prev => prev.map(b => String(b.id) === String(bannerToEdit.id) ? { ...bannerToEdit, ...bannerData, companyId: undefined } : b));
        setNotification({ message: 'Banner atualizado!', type: 'success' });
    } else {
        const newBanner: LoginScreenBanner = {
            id: `lsb-global-${Date.now()}`,
            ...bannerData,
        };
        setLoginBanners(prev => [newBanner, ...prev]);
        setNotification({ message: 'Banner global criado!', type: 'success' });
    }
    setIsLoginBannerModalOpen(false);
    setBannerToEdit(null);
  };

  const handleDeleteLoginBanner = () => {
    if (bannerToDelete) {
        setLoginBanners(prev => prev.filter(b => String(b.id) !== String(bannerToDelete.id)));
        setBannerToDelete(null);
        setNotification({ message: 'Banner removido.', type: 'success' });
    }
  };
  
  const handleSavePlan = (e: React.FormEvent) => {
    e.preventDefault();
    const planData = {
        name: newPlan.name,
        monthlyFee: parseFloat(newPlan.monthlyFee),
        features: newPlan.features.split(',').map(f => f.trim()),
    };

    if (planToEdit) {
        setPlans(prev => prev.map(p => String(p.id) === String(planToEdit.id) ? {...planToEdit, ...planData} : p));
        setNotification({ message: 'Plano atualizado!', type: 'success' });
    } else {
        const newPlanData = { ...planData, id: `plan-${Date.now()}` };
        setPlans(prev => [...prev, newPlanData]);
        setNotification({ message: 'Plano criado!', type: 'success' });
    }
    setPlanToEdit(null);
    setNewPlan({ name: '', monthlyFee: '', features: '' });
  };
  
  const handleDeletePlan = () => {
    if (planToDelete) {
        // Check if any company is using this plan
        const isPlanInUse = companies.some(c => c.plan === planToDelete.name);
        if (isPlanInUse) {
            setNotification({ message: `Não é possível excluir o plano "${planToDelete.name}" pois ele está em uso.`, type: 'info' });
        } else {
            setPlans(prev => prev.filter(p => String(p.id) !== String(planToDelete.id)));
            setNotification({ message: 'Plano removido.', type: 'success' });
        }
        setPlanToDelete(null);
    }
  };
  
  useEffect(() => {
    if (planToEdit) {
        setNewPlan({
            name: planToEdit.name,
            monthlyFee: planToEdit.monthlyFee.toString(),
            features: planToEdit.features.join(', '),
        });
    } else {
        setNewPlan({ name: '', monthlyFee: '', features: '' });
    }
  }, [planToEdit]);

  const handleSaveTheme = (updatedSettings: ThemeSettings) => {
    setThemeSettings(updatedSettings);
    // Persist to document root for immediate effect
    document.documentElement.style.setProperty('--color-primary', updatedSettings.primaryColor);
    document.documentElement.style.setProperty('--color-primary-dark', shadeColor(updatedSettings.primaryColor, -15));
    document.documentElement.style.setProperty('--color-primary-light', shadeColor(updatedSettings.primaryColor, 30));
    setNotification({ message: 'Aparência atualizada com sucesso!', type: 'success' });
  };
  

  const getStatusBadge = (status: Company['subscriptionStatus'] | Quote['status'] | Claim['status'] | CompanyRequest['status'] | boolean) => {
    if (typeof status === 'boolean') {
        return <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${status ? 'bg-green-100 text-green-800 dark:bg-green-700 dark:text-green-100' : 'bg-gray-100 text-gray-800 dark:bg-gray-600 dark:text-gray-200'}`}>{status ? 'Ativo' : 'Inativo'}</span>;
    }
    const styles: { [key: string]: string } = {
      'Ativa': 'bg-green-100 text-green-800 dark:bg-green-700 dark:text-green-100',
      'Aprovada': 'bg-green-100 text-green-800 dark:bg-green-700 dark:text-green-100',
      'Aprovado': 'bg-green-100 text-green-800 dark:bg-green-700 dark:text-green-100',
      'Atrasada': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-700 dark:text-yellow-100',
      'Pendente': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-700 dark:text-yellow-100',
      'Em Análise': 'bg-blue-100 text-blue-800 dark:bg-blue-700 dark:text-blue-100',
      'Cancelada': 'bg-red-100 text-red-800 dark:bg-red-700 dark:text-red-100',
      'Rejeitada': 'bg-red-100 text-red-800 dark:bg-red-700 dark:text-red-100',
      'Negado': 'bg-red-100 text-red-800 dark:bg-red-700 dark:text-red-100',
    };
    return <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${styles[status]}`}>{status}</span>;
  };
  
  const getCompanyDataForBackup = (companyId: number): CompanyDataForBackup => {
      const company = companies.find(c => c.id === companyId);
      if (!company) return { users: [], policies: [], quotes: [], claims: [], products: [], documents: [], invoices: [], conversations: [], chatMessages: [] };

      return {
          users: users.filter(u => u.companyId === companyId),
          policies: policies.filter(p => p.companyId === companyId),
          quotes: quotes.filter(q => q.companyId === companyId),
          claims: claims.filter(c => c.companyId === companyId),
          products: products.filter(p => p.companyId === companyId),
          documents: documents.filter(d => d.companyId === companyId),
          invoices: invoices.filter(i => i.companyId === companyId),
          conversations: conversations.filter(c => c.companyId === companyId),
          chatMessages: chatMessages.filter(m => {
              const conv = conversations.find(c => c.id === m.conversationId);
              return conv?.companyId === companyId;
          }),
      };
  };

  const handleCreateCompanyBackup = async (companyId: number) => {
    setIsBackingUpId(companyId);

    const companyData = getCompanyDataForBackup(companyId);
    const company = companies.find(c => c.id === companyId);

    if (company) {
        try {
          const zip = new JSZip();
          zip.file('data.json', JSON.stringify({ company, settings: companySettings.find(cs => cs.companyId === companyId), ...companyData }, null, 2));
          
          const content = await zip.generateAsync({ type: 'blob' });
          const url = URL.createObjectURL(content);
          const a = document.createElement('a');
          a.href = url;
          a.download = `backup_${company.name.replace(/\s/g, '_')}_${new Date().toISOString().split('T')[0]}.zip`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);

          setNotification({ message: `Backup da empresa ${company.name} gerado!`, type: 'success' });
        } catch (error) {
            console.error("Backup failed", error);
            setNotification({ message: 'Falha ao gerar o backup.', type: 'info' });
        }
    }
    setIsBackingUpId(null);
  }


  const filteredCompaniesList = useMemo(() => {
    const search = companySearch.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    if (!search) return companies;
    return companies.filter(c => 
        c.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(search) ||
        String(c.id).includes(search) ||
        (c.cnpj && c.cnpj.includes(search))
    );
  }, [companies, companySearch]);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <div>Resumo do dashboard do Super Admin.</div>;
      case 'companies':
        const paginatedCompanies = getPaginatedData(filteredCompaniesList, currentPages.companies);
        return (
          <>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <div className="w-full md:w-96 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <MagnifyingGlassCircleIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                      type="text"
                      placeholder="Buscar empresa por nome, ID ou CNPJ..."
                      value={companySearch}
                      onChange={(e) => {
                          setCompanySearch(e.target.value);
                          setCurrentPages(p => ({...p, companies: 1}));
                      }}
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md leading-5 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
              </div>
              <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500 dark:text-gray-400">{filteredCompaniesList.length} empresas encontradas</span>
                  <button onClick={() => { setCompanyToEdit(null); setIsNewCompanyModalOpen(true); }} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 shadow-sm transition-all focus:ring-2 focus:ring-blue-500">
                    <PlusIcon className="h-5 w-5 mr-2" /> Adicionar Empresa
                  </button>
              </div>
            </div>
            <div className="overflow-x-auto border dark:border-gray-700 rounded-lg">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Empresa</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Plano</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Ações</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {paginatedCompanies.length > 0 ? paginatedCompanies.map((company: Company) => (
                    <tr key={company.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <img className="h-10 w-10 rounded-lg object-contain bg-gray-100 dark:bg-gray-700 p-1" src={company.logo} alt={company.name} />
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">{company.name}</div>
                            <div className="flex items-center space-x-2 mt-1">
                              <a href={`?companyId=${company.id}`} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-500 hover:underline flex items-center">
                                Acessar Login <ArrowTopRightOnSquareIcon className="h-3 w-3 ml-1"/>
                              </a>
                              <button 
                                onClick={() => {
                                  const url = `${window.location.origin}${window.location.pathname}?companyId=${company.id}`;
                                  navigator.clipboard.writeText(url);
                                  setNotification({ message: 'Link copiado!', type: 'success' });
                                }}
                                className="text-[10px] text-gray-500 hover:text-blue-600 flex items-center bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded border border-gray-200 dark:border-gray-600 transition-colors"
                              >
                                <LinkIcon className="h-3 w-3 mr-1"/> Copiar
                              </button>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{company.plan}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(company.subscriptionStatus)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button onClick={() => handleCreateCompanyBackup(company.id)} className="p-2 text-gray-500 hover:text-gray-800" disabled={isBackingUpId === company.id}>
                            {isBackingUpId === company.id ? <ArrowPathIcon className="h-5 w-5 animate-spin"/> : <ArrowDownTrayIcon className="h-5 w-5"/>}
                          </button>
                          <button onClick={() => setCompanyToView(company)} className="p-2 text-gray-500 hover:text-gray-800"><EyeIcon className="h-5 w-5"/></button>
                          <button onClick={() => { setCompanyToEdit(company); setIsNewCompanyModalOpen(true); }} className="p-2 text-indigo-600 hover:text-indigo-900"><PencilIcon className="h-5 w-5"/></button>
                          <button onClick={() => setCompanyToDelete(company)} className="p-2 text-red-600 hover:text-red-900 ml-2"><TrashIcon className="h-5 w-5"/></button>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={4} className="px-6 py-10 text-center text-gray-500 dark:text-gray-400">
                        Nenhuma empresa encontrada com este critério de busca.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
             <Pagination currentPage={currentPages.companies} totalPages={Math.ceil(filteredCompaniesList.length / ITEMS_PER_PAGE)} onPageChange={(p) => handlePageChange('companies', p)} itemsPerPage={ITEMS_PER_PAGE} totalItems={filteredCompaniesList.length}/>
          </>
        );
      case 'users':
        const paginatedUsers = getPaginatedData(filteredData.users, currentPages.users);
        return (
          <>
            <div className="flex justify-between items-center mb-4">
              <select onChange={(e) => setSelectedCompanyId(e.target.value === 'all' ? 'all' : Number(e.target.value))} className="p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                <option value="all">Todas as Empresas</option>
                {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
               <button onClick={() => setIsNewUserModalOpen(true)} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                <PlusIcon className="h-5 w-5 mr-2" /> Adicionar Usuário
              </button>
            </div>
            {/* User table */}
             <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Usuário</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Empresa</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Função</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {/* FIX: Add explicit type 'User' to 'user' parameter to resolve property access errors. */}
                  {paginatedUsers.map((user: User) => (
                    <tr key={user.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <img className="h-10 w-10 rounded-full" src={user.avatar} alt={user.name} />
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">{user.name}</div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">{user.email}</div>
                          </div>
                        </div>
                      </td>
                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{companies.find(c=>c.id === user.companyId)?.name || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{user.role}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button onClick={() => { setUserToEdit(user); setIsNewUserModalOpen(false); }} className="p-2 text-indigo-600 hover:text-indigo-900"><PencilIcon className="h-5 w-5"/></button>
                        <button onClick={() => setUserToDelete(user)} className="p-2 text-red-600 hover:text-red-900 ml-2"><TrashIcon className="h-5 w-5"/></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
             <Pagination currentPage={currentPages.users} totalPages={Math.ceil(filteredData.users.length / ITEMS_PER_PAGE)} onPageChange={(p) => handlePageChange('users', p)} itemsPerPage={ITEMS_PER_PAGE} totalItems={filteredData.users.length}/>
          </>
        );
      // Other cases for policies, quotes, claims (simplified)
      case 'policies':
      case 'quotes':
      case 'claims':
        return <div>Visualização global de {activeTab} em desenvolvimento.</div>;
      case 'Relatórios':
        return (
          <div className="space-y-6">
            <h5 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Relatórios da Plataforma</h5>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
               <LineChart data={companyGrowthData} title="Crescimento de Empresas (Novas por Mês)" />
               <PieChart data={planDistributionData} title="Distribuição de Planos" />
            </div>
          </div>
        );
      case 'announcements':
          const paginatedAnnouncements = getPaginatedData(announcements, currentPages.announcements);
          return (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-1 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border dark:border-gray-700">
                      <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">{announcementToEdit ? 'Editar Anúncio' : 'Criar Anúncio Global'}</h5>
                      <form onSubmit={handleSaveAnnouncement} className="space-y-4">
                          <input type="text" placeholder="Título" value={newAnnouncement.title} onChange={(e) => setNewAnnouncement(p => ({...p, title: e.target.value}))} required className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"/>
                          <textarea rows={4} placeholder="Mensagem" value={newAnnouncement.message} onChange={(e) => setNewAnnouncement(p => ({...p, message: e.target.value}))} required className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"/>
                          <select value={newAnnouncement.type} onChange={(e) => setNewAnnouncement(p => ({...p, type: e.target.value as Announcement['type']}))} className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                              <option>Informativo</option><option>Alerta</option><option>Promoção</option>
                          </select>
                          <div className="flex items-center"><input id="isActiveGlobal" type="checkbox" checked={newAnnouncement.isActive} onChange={(e) => setNewAnnouncement(p => ({...p, isActive: e.target.checked}))} className="h-4 w-4 rounded border-gray-300 text-blue-600"/><label htmlFor="isActiveGlobal" className="ml-2 text-sm text-gray-700 dark:text-gray-300">Ativo</label></div>
                          <button type="submit" className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">{announcementToEdit ? 'Salvar' : 'Criar'}</button>
                          {announcementToEdit && <button type="button" onClick={() => setAnnouncementToEdit(null)} className="w-full px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Cancelar</button>}
                      </form>
                  </div>
                  <div className="lg:col-span-2">
                      <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Anúncios Globais</h5>
                      <div className="overflow-x-auto">
                        {/* Table */}
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                          <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Título</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                              <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {/* FIX: Add explicit type 'Announcement' to 'ann' parameter to resolve property access errors. */}
                            {paginatedAnnouncements.map((ann: Announcement) => (
                              <tr key={ann.id}>
                                <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{ann.title}</td>
                                <td className="px-4 py-3">{getStatusBadge(ann.isActive)}</td>
                                <td className="px-4 py-3 text-right">
                                  <button onClick={() => setAnnouncementToEdit(ann)} className="p-1 text-indigo-600"><PencilIcon className="h-5 w-5"/></button>
                                  <button onClick={() => setAnnouncementToDelete(ann)} className="p-1 text-red-600 ml-2"><TrashIcon className="h-5 w-5"/></button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <Pagination currentPage={currentPages.announcements} totalPages={Math.ceil(announcements.length / ITEMS_PER_PAGE)} onPageChange={(p) => handlePageChange('announcements', p)} itemsPerPage={ITEMS_PER_PAGE} totalItems={announcements.length} />
                  </div>
              </div>
          );
      case 'loginBanners':
        const paginatedBanners = getPaginatedData(loginBanners, currentPages.loginBanners);
        return (
          <>
            <div className="flex justify-between items-center mb-4">
              <h5 className="text-lg font-semibold">Banners da Tela de Login</h5>
              <button onClick={() => { setBannerToEdit(null); setIsLoginBannerModalOpen(true); }} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                <PlusIcon className="h-5 w-5 mr-2" /> Novo Banner
              </button>
            </div>
             <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Título</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipo</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {/* FIX: Add explicit type 'LoginScreenBanner' to 'banner' parameter to resolve property access errors. */}
                    {paginatedBanners.map((banner: LoginScreenBanner) => (
                      <tr key={banner.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{banner.title}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{banner.type}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(banner.isActive)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                          <button onClick={() => { setBannerToEdit(banner); setIsLoginBannerModalOpen(true); }} className="p-2 text-indigo-600"><PencilIcon className="h-5 w-5"/></button>
                          <button onClick={() => setBannerToDelete(banner)} className="p-2 text-red-600 ml-2"><TrashIcon className="h-5 w-5"/></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
               <Pagination currentPage={currentPages.loginBanners} totalPages={Math.ceil(loginBanners.length / ITEMS_PER_PAGE)} onPageChange={(p) => handlePageChange('loginBanners', p)} itemsPerPage={ITEMS_PER_PAGE} totalItems={loginBanners.length}/>
          </>
        );
      case 'sponsorship':
        return <SponsorshipSettingsPage sponsorshipAd={sponsorshipAd} onSave={handleSaveSponsorship} />;
      case 'siteContent':
        return <SiteSettingsPage siteContent={siteContent} onSave={handleSaveSiteContent} />;
      case 'requests':
        const paginatedRequests = getPaginatedData(companyRequests, currentPages.requests);
        return (
          <>
            <h5 className="text-lg font-semibold">Solicitações de Cadastro</h5>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Empresa</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Responsável</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
                    </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {/* FIX: Add explicit type 'CompanyRequest' to 'req' parameter to resolve property access errors. */}
                    {paginatedRequests.map((req: CompanyRequest) => (
                        <tr key={req.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{req.companyName}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{req.responsibleName}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{new Date(req.requestDate).toLocaleDateString('pt-BR')}</td>
                            <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(req.status)}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                {req.status === 'Pendente' && (
                                    <>
                                        <button onClick={() => setRequestToProcess({request: req, action: 'approve'})} className="text-green-600 hover:text-green-900"><CheckCircleIcon className="h-5 w-5 inline-block mr-1"/> Aprovar</button>
                                        <button onClick={() => setRequestToProcess({request: req, action: 'reject'})} className="text-red-600 hover:text-red-900 ml-4"><XCircleIcon className="h-5 w-5 inline-block mr-1"/> Rejeitar</button>
                                    </>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <Pagination currentPage={currentPages.requests} totalPages={Math.ceil(companyRequests.length / ITEMS_PER_PAGE)} onPageChange={(p) => handlePageChange('requests', p)} itemsPerPage={ITEMS_PER_PAGE} totalItems={companyRequests.length}/>
          </>
        );
      case 'plans':
        return (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border dark:border-gray-700">
                 <h5 className="text-lg font-semibold mb-4">{planToEdit ? 'Editar Plano' : 'Novo Plano'}</h5>
                 <form onSubmit={handleSavePlan} className="space-y-3">
                    <input type="text" placeholder="Nome do Plano" value={newPlan.name} onChange={e => setNewPlan(p=>({...p, name: e.target.value}))} required className="w-full p-2 border rounded-md dark:bg-gray-700"/>
                    <input type="number" placeholder="Taxa Mensal" value={newPlan.monthlyFee} onChange={e => setNewPlan(p=>({...p, monthlyFee: e.target.value}))} required className="w-full p-2 border rounded-md dark:bg-gray-700"/>
                    <textarea placeholder="Funcionalidades (separadas por vírgula)" value={newPlan.features} onChange={e => setNewPlan(p=>({...p, features: e.target.value}))} required className="w-full p-2 border rounded-md dark:bg-gray-700"/>
                    <button type="submit" className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">{planToEdit ? 'Salvar' : 'Adicionar'}</button>
                    {planToEdit && <button type="button" onClick={() => setPlanToEdit(null)} className="w-full px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Cancelar</button>}
                 </form>
              </div>
              <div className="lg:col-span-2">
                <h5 className="text-lg font-semibold mb-4">Planos Atuais</h5>
                <div className="overflow-x-auto">
                   <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                     <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th className="px-4 py-2 text-left">Nome</th><th className="px-4 py-2 text-left">Preço</th><th className="px-4 py-2 text-right">Ações</th>
                        </tr>
                     </thead>
                     <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {plans.map(p => (
                            <tr key={p.id}>
                                <td className="px-4 py-2 font-medium">{p.name}</td>
                                <td className="px-4 py-2">{p.monthlyFee.toLocaleString('pt-BR', {style:'currency', currency:'BRL'})}</td>
                                <td className="px-4 py-2 text-right">
                                    <button onClick={() => setPlanToEdit(p)} className="text-indigo-600 p-1"><PencilIcon className="h-5 w-5"/></button>
                                    <button onClick={() => setPlanToDelete(p)} className="text-red-600 p-1 ml-2"><TrashIcon className="h-5 w-5"/></button>
                                </td>
                            </tr>
                        ))}
                     </tbody>
                   </table>
                </div>
              </div>
            </div>
        );
      case 'appearance':
        return <AppearanceSettingsPage themeSettings={themeSettings} onSave={handleSaveTheme} />;
      case 'settings':
        return <SuperAdminSettingsPage onSave={() => setNotification({ message: 'Configurações salvas!', type: 'success' })} onSendEmail={onSendEmail} />;
      default:
        return <div>Selecione uma opção no menu.</div>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Painel Super Admin</h2>
          <p className="text-gray-500 dark:text-gray-400">Visão geral de todas as empresas e usuários do sistema.</p>
        </div>
        <div className="flex items-center space-x-2">
            <button 
                onClick={() => window.location.reload()} 
                className="flex items-center px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                title="Recarregar a página"
            >
                <ArrowPathIcon className="h-5 w-5 mr-2" />
                Recarregar
            </button>
            <button 
                onClick={() => {
                    // Trigger a manual save for all collections by just calling the setters with current values
                    setCompanies(prev => [...prev]);
                    setUsers(prev => [...prev]);
                    setPolicies(prev => [...prev]);
                    setQuotes(prev => [...prev]);
                    setClaims(prev => [...prev]);
                    setDocuments(prev => [...prev]);
                    setInvoices(prev => [...prev]);
                    setProducts(prev => [...prev]);
                    setCompanySettings(prev => [...prev]);
                    setAdminNotifications(prev => [...prev]);
                    setAnnouncements(prev => [...prev]);
                    setSponsorshipAd(prev => ({...prev}));
                    setLoginBanners(prev => [...prev]);
                    setCompanyRequests(prev => [...prev]);
                    setSiteContent(prev => ({...prev}));
                    setPlans(prev => [...prev]);
                }} 
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md"
                title="Sincronizar todos os dados com o servidor"
            >
                <CircleStackIcon className="h-5 w-5 mr-2" />
                Sincronizar Agora
            </button>
        </div>
      </div>

      {notification && <Notification message={notification.message} type={notification.type} onClose={() => setNotification(null)} />}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardCard title={t.totalCompanies} value={stats.totalCompanies.toString()} icon={<BuildingOffice2Icon className="h-8 w-8 text-white" />} color="bg-indigo-500" onClick={() => onNavigate('Empresas')} tooltipText={t.totalCompaniesTooltip} />
        <DashboardCard title={t.totalGlobalUsers} value={stats.totalUsers.toString()} icon={<GlobeAmericasIcon className="h-8 w-8 text-white" />} color="bg-blue-500" onClick={() => onNavigate('Usuários Globais')} tooltipText={t.totalGlobalUsersTooltip} />
        <DashboardCard title={t.monthlyRecurringRevenue} value={stats.monthlyRecurringRevenue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} icon={<BanknotesIcon className="h-8 w-8 text-white" />} color="bg-green-500" tooltipText={t.monthlyRecurringRevenueTooltip} />
        <DashboardCard title={t.totalPremiumsVolume} value={(stats.totalPremiumsVolume / 1000).toFixed(0) + 'k'} icon={<ChartPieIcon className="h-8 w-8 text-white" />} color="bg-purple-500" tooltipText={t.totalPremiumsVolumeTooltip} />
      </div>
      <div className="mt-8 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        {renderContent()}
      </div>

      {isNewCompanyModalOpen && <NewCompanyModal onClose={() => { setIsNewCompanyModalOpen(false); setCompanyToEdit(null); }} onSave={handleSaveCompany} companyToEdit={companyToEdit} plans={plans} />}
      {companyToDelete && <ConfirmationModal title="Confirmar Exclusão" message={`Tem certeza que deseja excluir a empresa "${companyToDelete.name}"? Todos os dados associados (usuários, apólices, etc.) serão perdidos.`} onClose={() => setCompanyToDelete(null)} onConfirm={handleDeleteCompany} confirmButtonText="Excluir"/>}
      {companyToView && <CompanyDetailModal company={companyToView} users={users.filter(u=>u.companyId===companyToView.id)} policies={policies.filter(p=>p.companyId===companyToView.id)} quotes={quotes.filter(q=>q.companyId===companyToView.id)} claims={claims.filter(c=>c.companyId===companyToView.id)} onClose={()=>setCompanyToView(null)} />}
      
      {isNewUserModalOpen && <NewUserModal onClose={() => setIsNewUserModalOpen(false)} onSave={handleAddNewUser} allowedRoles={[UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.BROKER, UserRole.CLIENT]} companies={companies} />}
      {userToEdit && <EditUserModal user={userToEdit} onClose={() => setUserToEdit(null)} onSave={handleEditUser} companies={companies} />}
      {userToDelete && <ConfirmationModal title="Confirmar Exclusão" message={`Tem certeza que deseja excluir o usuário "${userToDelete.name}"?`} onClose={() => setUserToDelete(null)} onConfirm={handleDeleteUser} confirmButtonText="Excluir"/>}
      
      {requestToProcess && <ConfirmationModal title={`Confirmar ${requestToProcess.action === 'approve' ? 'Aprovação' : 'Rejeição'}`} message={`Deseja ${requestToProcess.action === 'approve' ? 'aprovar' : 'rejeitar'} a solicitação da empresa "${requestToProcess.request.companyName}"?`} onClose={() => setRequestToProcess(null)} onConfirm={handleProcessRequest} confirmButtonText={requestToProcess.action === 'approve' ? 'Aprovar' : 'Rejeitar'} />}
      {announcementToDelete && <ConfirmationModal title="Excluir Anúncio" message={`Deseja excluir o anúncio "${announcementToDelete.title}"?`} onClose={() => setAnnouncementToDelete(null)} onConfirm={handleDeleteAnnouncement} confirmButtonText="Excluir" />}
      
      {isLoginBannerModalOpen && <LoginBannerModal onClose={() => {setIsLoginBannerModalOpen(false); setBannerToEdit(null);}} onSave={handleSaveLoginBanner} bannerToEdit={bannerToEdit} />}
      {bannerToDelete && <ConfirmationModal title="Excluir Banner" message={`Deseja excluir o banner "${bannerToDelete.title}"?`} onClose={() => setBannerToDelete(null)} onConfirm={handleDeleteLoginBanner} confirmButtonText="Excluir" />}

      {planToDelete && <ConfirmationModal title="Excluir Plano" message={`Deseja excluir o plano "${planToDelete.name}"?`} onClose={() => setPlanToDelete(null)} onConfirm={handleDeletePlan} confirmButtonText="Excluir" />}
    </div>
  );
};

export default SuperAdminDashboard;