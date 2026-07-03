import React, { useState, useEffect, useRef } from 'react';
import { 
  User, Company, UserRole, TranslationSet, ThemeSettings, SiteContent, 
  CompanyRequest, LoginScreenBanner, SponsorshipAd, AdminNotification, 
  InsurancePolicy, Quote, Claim, InsuranceProduct, Document, Invoice, 
  Announcement, ChatConversation, ChatMessage, Plan, WorkShift, AccessLog 
} from './types';
import LoginScreen from './components/LoginScreen';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import AdminDashboard from './pages/AdminDashboard';
import BrokerDashboard from './pages/BrokerDashboard';
import ClientDashboard from './pages/ClientDashboard';
import CollaboratorDashboard from './pages/CollaboratorDashboard';
import ChatPage from './pages/ChatPage';
import WelcomeScreen from './components/WelcomeScreen';
import LoadingSpinner from './components/LoadingSpinner';
import PublicHeader from './components/public/PublicHeader';
import PublicFooter from './components/public/PublicFooter';
import TermsOfServicePage from './pages/public/TermsOfServicePage';
import PrivacyPolicyPage from './pages/public/PrivacyPolicyPage';
import CareersPage from './pages/public/CareersPage';
import useCachedState from './hooks/useCachedState';
import ProfileModal from './components/ProfileModal';
// Import Firebase Hook (substitute useCachedState with useFirestore when configured)
import useFirestore from './hooks/useFirestore';
import { APP_DATA_SOURCE } from './config';
import { auth } from './firebaseConfig';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { db } from './firebaseConfig';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export const translations: Record<string, TranslationSet> = {
  'pt-BR': {
    aboutUs: 'Quem Somos',
    contact: 'Contato',
    careers: 'Carreiras',
    dashboard: 'Dashboard',
    collaboratorDashboard: 'Painel do Colaborador',
    totalUsers: 'Total de Usuários',
    totalUsersTooltip: 'Número total de usuários cadastrados no sistema.',
    activePolicies: 'Apólices Ativas',
    activePoliciesTooltip: 'Número de apólices atualmente vigentes.',
    pendingQuotes: 'Cotações Pendentes',
    pendingQuotesTooltip: 'Cotações que aguardam aprovação ou resposta.',
    openClaims: 'Sinistros Abertos',
    openClaimsTooltip: 'Sinistros que estão em análise ou pendentes.',
    myDocuments: 'Meus Documentos',
    myDocumentsTooltip: 'Documentos enviados e recebidos.',
    totalClients: 'Total de Clientes',
    totalClientsTooltip: 'Número de clientes atendidos.',
    claimsInAnalysis: 'Sinistros em Análise',
    claimsInAnalysisTooltip: 'Sinistros aguardando processamento.',
    myPanel: 'Meu Painel',
    welcomeBack: 'Bem-vindo de volta,',
    myQuotes: 'Minhas Cotações',
    myPolicies: 'Minhas Apólices',
    myInvoices: 'Minhas Faturas',
    myClaims: 'Meus Sinistros',
    documentsForAnalysis: 'Documentos para Análise',
    documentsForAnalysisTooltip: 'Documentos enviados por clientes que precisam de revisão.',
    totalCompanies: 'Total de Empresas',
    totalCompaniesTooltip: 'Número de empresas cadastradas na plataforma.',
    totalGlobalUsers: 'Usuários Globais',
    totalGlobalUsersTooltip: 'Total de usuários em todas as empresas.',
    monthlyRecurringRevenue: 'Receita Recorrente Mensal',
    monthlyRecurringRevenueTooltip: 'Soma das mensalidades de todas as empresas.',
    totalPremiumsVolume: 'Volume Total de Prêmios',
    totalPremiumsVolumeTooltip: 'Soma dos prêmios de todas as apólices ativas.',
    totalCommissions: 'Total de Comissões',
    totalCommissionsTooltip: 'Total de comissões geradas.',
  },
  'en-US': {
    aboutUs: 'About Us',
    contact: 'Contact',
    careers: 'Careers',
    dashboard: 'Dashboard',
    collaboratorDashboard: 'Collaborator Dashboard',
    totalUsers: 'Total Users',
    totalUsersTooltip: 'Total number of registered users.',
    activePolicies: 'Active Policies',
    activePoliciesTooltip: 'Number of currently active policies.',
    pendingQuotes: 'Pending Quotes',
    pendingQuotesTooltip: 'Quotes awaiting approval or response.',
    openClaims: 'Open Claims',
    openClaimsTooltip: 'Claims currently under analysis or pending.',
    myDocuments: 'My Documents',
    myDocumentsTooltip: 'Sent and received documents.',
    totalClients: 'Total Clients',
    totalClientsTooltip: 'Number of clients served.',
    claimsInAnalysis: 'Claims in Analysis',
    claimsInAnalysisTooltip: 'Claims awaiting processing.',
    myPanel: 'My Panel',
    welcomeBack: 'Welcome back,',
    myQuotes: 'My Quotes',
    myPolicies: 'My Policies',
    myInvoices: 'My Invoices',
    myClaims: 'My Claims',
    documentsForAnalysis: 'Documents for Analysis',
    documentsForAnalysisTooltip: 'Documents sent and received documents.',
    totalCompanies: 'Total Companies',
    totalCompaniesTooltip: 'Number of companies registered on the platform.',
    totalGlobalUsers: 'Global Users',
    totalGlobalUsersTooltip: 'Total users across all companies.',
    monthlyRecurringRevenue: 'Monthly Recurring Revenue',
    monthlyRecurringRevenueTooltip: 'Sum of monthly fees from all companies.',
    totalPremiumsVolume: 'Total Premiums Volume',
    totalPremiumsVolumeTooltip: 'Sum of premiums from all active policies.',
    totalCommissions: 'Total Commissions',
    totalCommissionsTooltip: 'Total commissions generated.',
  }
};

// --- Mock Data ---
const initialCompanies: Company[] = [
  {
    id: 1,
    name: 'Seguro Total',
    logo: 'https://placehold.co/100x100/3B82F6/FFFFFF/png?text=ST',
    plan: 'Profissional',
    subscriptionStatus: 'Ativa',
    monthlyFee: 499.90,
    nextPaymentDate: '2023-12-15',
    creationDate: '2023-01-10',
    cnpj: '12.345.678/0001-90',
    phone: '(11) 3333-4444',
    address: 'Av. Paulista, 1000, São Paulo - SP',
    responsibleName: 'Carlos Silva',
    responsibleCpf: '123.456.789-00',
    loginBannersEnabled: true,
  }
];

const initialUsers: User[] = [
  { id: 1, name: 'Admin Seguro Total', email: 'admin@segurototal.com', role: UserRole.ADMIN, avatar: 'https://i.pravatar.cc/150?u=1', companyId: 1, password: btoa('admin') },
  { id: 2, name: 'Beatriz Corretora', email: 'beatriz.c@segurototal.com', role: UserRole.BROKER, avatar: 'https://i.pravatar.cc/150?u=2', companyId: 1, password: btoa('broker'), salesGoal: 50000, brokerContactEmail: 'beatriz@segurototal.com', workShiftId: 'shift-1' },
  { id: 3, name: 'Ana Souza (Cliente)', email: 'ana.s@email.com', role: UserRole.CLIENT, avatar: 'https://i.pravatar.cc/150?u=3', companyId: 1, brokerId: 2, password: btoa('client') },
  { id: 4, name: 'Carlos Colaborador', email: 'carlos.ops@segurototal.com', role: UserRole.COLLABORATOR, avatar: 'https://i.pravatar.cc/150?u=4', companyId: 1, password: btoa('colab'), workShiftId: 'shift-2' },
  { id: 99, name: 'Super Admin', email: 'superadmin@webcelseguros.com', role: UserRole.SUPER_ADMIN, avatar: 'https://i.pravatar.cc/150?u=99', password: btoa('super') },
];

const initialPolicies: InsurancePolicy[] = [
  { id: 'AP-001', policyNumber: 'Auto-2023-001', type: 'Automóvel', clientId: 3, status: 'Ativa', startDate: '2023-01-01', endDate: '2024-01-01', premium: 2500, brokerId: 2, commission: 250, clientName: 'Ana Souza (Cliente)', companyId: 1 },
];

const initialQuotes: Quote[] = [
  { id: 'QT-001', status: 'Pendente', companyId: 1, clientName: 'Ana Souza (Cliente)', clientId: 3, value: 1500, commission: 150, dueDate: '2023-11-30', productType: 'Seguro Residencial', creationDate: '2023-11-01', brokerId: 2 },
];

const initialClaims: Claim[] = [
    { id: 'SIN-001', status: 'Em Análise', companyId: 1, clientName: 'Ana Souza (Cliente)', clientId: 3, claimDate: '2023-10-15', type: 'Automóvel', policyNumber: 'Auto-2023-001', description: 'Colisão leve no parachoque traseiro.' },
];

const initialProducts: InsuranceProduct[] = [
    { id: 1, name: 'Seguro Auto Total', category: 'Automóvel', commissionRate: 15, companyId: 1, description: 'Cobertura completa para seu veículo.', basePremium: 2000 },
    { id: 2, name: 'Residência Segura', category: 'Residencial', commissionRate: 10, companyId: 1, description: 'Proteção contra incêndio, roubo e danos elétricos.', basePremium: 500 },
];

const initialWorkShifts: WorkShift[] = [
  { id: 'shift-1', companyId: 1, name: 'Manhã', startTime: '08:00', endTime: '16:00' },
  { id: 'shift-2', companyId: 1, name: 'Tarde', startTime: '13:00', endTime: '21:00' },
];

const initialDocuments: Document[] = [];
const initialInvoices: Invoice[] = [
    { id: 'FAT-001', clientName: 'Ana Souza (Cliente)', amount: 2500, dueDate: '2023-12-10', status: 'Pendente', clientId: 3, companyId: 1, policyNumber: 'Auto-2023-001' }
];
const initialConversations: ChatConversation[] = [];
const initialMessages: ChatMessage[] = [];
const initialAnnouncements: Announcement[] = [];
const initialCompanyRequests: CompanyRequest[] = [];
const initialPlans: Plan[] = [
    { id: 'p1', name: 'Básico', monthlyFee: 199.90, features: ['Até 5 usuários', 'Gestão de apólices básica'] },
    { id: 'p2', name: 'Profissional', monthlyFee: 499.90, features: ['Até 20 usuários', 'Relatórios avançados', 'Gestão de sinistros'] },
    { id: 'p3', name: 'Empresarial', monthlyFee: 999.90, features: ['Usuários ilimitados', 'API', 'Suporte dedicado'] },
    { id: 'p4', name: 'Teste', monthlyFee: 0, features: ['Todas as funcionalidades por 30 dias'] },
];

const initialSiteContent: SiteContent = {
    aboutUs: "A WebcelSeguros é uma plataforma líder em gestão de seguros, conectando corretoras, seguradoras e clientes de forma eficiente e transparente. Nossa missão é simplificar o mercado de seguros através da tecnologia.",
    usefulLinks: [
        { id: 'ul-1', title: 'SUSEP', url: 'https://www.gov.br/susep' },
        { id: 'ul-2', title: 'Tabela FIPE', url: 'https://veiculos.fipe.org.br/' }
    ],
    contactEmail: "contato@webcelseguros.com",
    contactPhone: "(11) 99999-9999",
    contactAddress: "Av. Tecnologia, 500 - São Paulo, SP",
    socials: {
        twitter: "#",
        linkedin: "#",
        facebook: "#"
    },
    termsOfService: "Termos de serviço da WebcelSeguros...",
    privacyPolicy: "Política de privacidade da WebcelSeguros...",
    careers: "Junte-se ao nosso time! Envie seu currículo para rh@webcelseguros.com. Vagas abertas para Desenvolvedor Frontend e Analista de Suporte."
};

const initialThemeSettings: ThemeSettings = {
    primaryColor: '#3B82F6',
    backgroundImageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop',
    logoUrl: ''
};

const initialSponsorshipAd: SponsorshipAd = {
    isActive: true,
    title: 'Parceiro Oficial: TechSolutions',
    description: 'Soluções em tecnologia para sua corretora crescer mais.',
    imageUrl: 'https://placehold.co/600x400/1e293b/ffffff?text=TechSolutions',
    linkUrl: 'https://example.com'
};

const initialLoginBanners: LoginScreenBanner[] = [
    {
        id: 'lsb-1',
        type: 'announcement',
        title: 'Nova Funcionalidade: Chat em Tempo Real',
        message: 'Agora você pode conversar diretamente com seus clientes através da plataforma.',
        isActive: true,
        companyId: 1
    }
];

export default function App() {
  // To enable Firebase: 
  // 1. Fill in firebaseConfig.ts
  // 2. Set ENABLE_FIREBASE = true in hooks/useFirestore.ts
  // 3. Replace useCachedState with useFirestore here if desired, but useFirestore handles the fallback automatically.
  
  const [companies, setCompanies] = useFirestore<Company>('companies', initialCompanies);
  const [users, setUsers] = useFirestore<User>('users', initialUsers);
  const [policies, setPolicies] = useFirestore<InsurancePolicy>('policies', initialPolicies);
  const [quotes, setQuotes] = useFirestore<Quote>('quotes', initialQuotes);
  const [claims, setClaims] = useFirestore<Claim>('claims', initialClaims);
  const [products, setProducts] = useFirestore<InsuranceProduct>('products', initialProducts);
  const [documents, setDocuments] = useFirestore<Document>('documents', initialDocuments);
  const [invoices, setInvoices] = useFirestore<Invoice>('invoices', initialInvoices);
  const [announcements, setAnnouncements] = useFirestore<Announcement>('announcements', initialAnnouncements);
  const [loginBanners, setLoginBanners] = useFirestore<LoginScreenBanner>('loginBanners', initialLoginBanners);
  const [companyRequests, setCompanyRequests] = useFirestore<CompanyRequest>('companyRequests', initialCompanyRequests);
  
  // Single objects can stick with useCachedState or specific Firestore doc hooks (omitted for brevity)
  const [siteContent, setSiteContent] = useFirestore<SiteContent & { id: string }>('siteContent', [{ ...initialSiteContent, id: 'main' }]);
  const [sponsorshipAd, setSponsorshipAd] = useFirestore<SponsorshipAd & { id: string }>('sponsorshipAd', [{ ...initialSponsorshipAd, id: 'main' }]);
  const [themeSettings, setThemeSettings] = useFirestore<ThemeSettings & { id: string }>('themeSettings', [{ ...initialThemeSettings, id: 'main' }]);
  
  const [conversations, setConversations] = useFirestore<ChatConversation>('conversations', initialConversations);
  const [chatMessages, setChatMessages] = useFirestore<ChatMessage>('chatMessages', initialMessages);
  const [plans, setPlans] = useFirestore<Plan>('plans', initialPlans);
  
  const [companySettings, setCompanySettings] = useFirestore<any>('companySettings', [
    { 
        id: 1,
        companyId: 1, 
        notifications: { onNewClaim: true, onQuoteAccepted: true }, 
        automation: {},
        paymentSettings: {
            enabledMethods: {
                creditCard: true,
                debitCard: true,
                pix: true,
                boleto: true
            },
            bankAccount: {
                bankName: 'Banco do Brasil',
                agency: '1234-5',
                accountNumber: '98765-4',
                accountType: 'Corrente',
                pixKey: '12.345.678/0001-90',
                pixKeyType: 'CPF/CNPJ'
            }
        }
    }
  ]);
  
  const [adminNotifications, setAdminNotifications] = useFirestore<AdminNotification>('adminNotifications', []);
  const [workShifts, setWorkShifts] = useFirestore<WorkShift>('workShifts', initialWorkShifts);
  const [accessLogs, setAccessLogs] = useFirestore<AccessLog>('accessLogs', []);

  // UI State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [activeView, setActiveView] = useState('Dashboard');
  const [darkMode, setDarkMode] = useState(false);
  const [locale, setLocale] = useState('pt-BR');
  const [isLoading, setIsLoading] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const [directLoginCompany, setDirectLoginCompany] = useState<Company | null>(null);

  const sendEmail = async (to: string, subject: string, body: string) => {
      try {
          const response = await fetch('/api/send-email', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ to, subject, body }),
          });
          
          const result = await response.json();
          
          if (!response.ok) {
              console.error('Falha ao enviar e-mail:', result.error || 'Erro desconhecido');
              return { success: false, error: result.error || 'Erro no servidor' };
          }
          
          console.log(`E-mail enviado com sucesso para ${to}:`, result.message);
          return { success: true, message: result.message };
      } catch (err) {
          const errMsg = err instanceof Error ? err.message : String(err);
          console.error('Erro de rede ao enviar e-mail:', errMsg);
          return { success: false, error: errMsg };
      }
  };

  const [publicPage, setPublicPage] = useState<string | null>(null);
  const [isFooterMinimized, setIsFooterMinimized] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // References for tracking previous data states (for real-time notifications)
  const isFirstRender = useRef(true);
  const prevClaimsLen = useRef(claims.length);
  const prevQuotesLen = useRef(quotes.length);
  const prevMsgsLen = useRef(chatMessages.length);

  const t = translations[locale];

  // Logic to detect new items and generate notifications
  useEffect(() => {
    if (isFirstRender.current) {
        // Skip notification on initial load
        isFirstRender.current = false;
        prevClaimsLen.current = claims.length;
        prevQuotesLen.current = quotes.length;
        prevMsgsLen.current = chatMessages.length;
        return;
    }

    if (currentUser && (currentUser.role === UserRole.ADMIN || currentUser.role === UserRole.SUPER_ADMIN || currentUser.role === UserRole.BROKER)) {
        // 1. New Claims Detection
        if (claims.length > prevClaimsLen.current) {
            // Check if the new claim belongs to this company (or all for SuperAdmin)
            const newClaim = claims[0]; // Assuming useFirestore unshifts new items or we just detect increase
            // Better logic: Find the claim created after our last check timestamp, but simple length diff is acceptable for MVP demo
            const relevantClaim = claims.find(c => (currentUser.role === UserRole.SUPER_ADMIN || c.companyId === currentUser.companyId));
            
            if (relevantClaim) {
                const notif: AdminNotification = {
                    id: `notif-c-${Date.now()}`,
                    read: false,
                    timestamp: new Date().toISOString(),
                    message: `Novo sinistro registrado!`,
                    companyId: currentUser.companyId || 0,
                    linkTo: 'Sinistros',
                    claimId: relevantClaim.id
                };
                // Avoid duplicate if re-render happens fast, check if we just added one similar
                setAdminNotifications(prev => [notif, ...prev]);
            }
        }

        // 2. New Quotes Detection
        if (quotes.length > prevQuotesLen.current) {
             const relevantQuote = quotes.find(q => (currentUser.role === UserRole.SUPER_ADMIN || q.companyId === currentUser.companyId) && q.status === 'Pendente');
             if (relevantQuote) {
                const notif: AdminNotification = {
                    id: `notif-q-${Date.now()}`,
                    read: false,
                    timestamp: new Date().toISOString(),
                    message: `Nova cotação solicitada!`,
                    companyId: currentUser.companyId || 0,
                    linkTo: 'Cotações'
                };
                setAdminNotifications(prev => [notif, ...prev]);
             }
        }

        // 3. New Messages Detection
        if (chatMessages.length > prevMsgsLen.current) {
            const lastMsg = chatMessages[chatMessages.length - 1]; // chatMessages usually appended
            // Only notify if sender is NOT current user
            if (lastMsg && lastMsg.senderId !== currentUser.id) {
                 // Check if relevant conversation
                 const conv = conversations.find(c => c.id === lastMsg.conversationId);
                 if (conv && (currentUser.role === UserRole.SUPER_ADMIN || conv.companyId === currentUser.companyId)) {
                     const notif: AdminNotification = {
                        id: `notif-m-${Date.now()}`,
                        read: false,
                        timestamp: new Date().toISOString(),
                        message: `Nova mensagem de ${lastMsg.senderName}`,
                        companyId: currentUser.companyId || 0,
                        linkTo: 'Mensagens'
                    };
                    setAdminNotifications(prev => [notif, ...prev]);
                 }
            }
        }
    }

    // Update refs
    prevClaimsLen.current = claims.length;
    prevQuotesLen.current = quotes.length;
    prevMsgsLen.current = chatMessages.length;

  }, [claims, quotes, chatMessages, currentUser]);


  // Check URL for public page navigation (e.g., ?page=careers)
  useEffect(() => {
      const params = new URLSearchParams(window.location.search);
      const page = params.get('page');
      if (page) {
          setPublicPage(page);
      }
  }, []);

  // Separate effect for companyId to be more resilient to companies loading
  useEffect(() => {
      const params = new URLSearchParams(window.location.search);
      const companyIdParam = params.get('companyId');
      const companyNameParam = params.get('companyName') || params.get('company'); // Support both variations
      const pageParam = params.get('page');
      
      if (companies.length > 0) {
          let company: Company | undefined;
          
          if (companyIdParam) {
              const idToFind = String(companyIdParam).trim();
              company = companies.find(c => String(c.id) === idToFind);
          } else if (companyNameParam) {
              const nameToFind = companyNameParam.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
              company = companies.find(c => {
                  const companyNameClean = c.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
                  return companyNameClean === nameToFind;
              });
          }

          if (company) {
              setDirectLoginCompany(company);
              // Clean up URL without refresh to avoid looping or stale params
              const newUrl = window.location.pathname + (pageParam ? `?page=${pageParam}` : '');
              window.history.replaceState({}, '', newUrl);
              console.log(`[App] Empresa detectada via URL: ${company.name}`);
          }
      }
  }, [companies]);

  useEffect(() => {
      if (darkMode) {
          document.documentElement.classList.add('dark');
      } else {
          document.documentElement.classList.remove('dark');
      }
  }, [darkMode]);
  
  useEffect(() => {
    if (themeSettings && themeSettings[0] && themeSettings[0].primaryColor) {
      document.documentElement.style.setProperty('--color-primary', themeSettings[0].primaryColor);
    }
  }, [themeSettings]);

  const [isAuthReady, setIsAuthReady] = useState(false);

  const [loginError, setLoginError] = useState<string | null>(null);

  // Use a ref for users to avoid re-subscribing to onAuthStateChanged when users change
  const usersRef = useRef(users);
  useEffect(() => {
    usersRef.current = users;
  }, [users]);

  // Firebase Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          setLoginError(null);
          
          let foundUser: User | undefined;

          if (APP_DATA_SOURCE === 'firebase' && db) {
            // Check if user exists in Firestore
            const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
            if (userDoc.exists()) {
              foundUser = userDoc.data() as User;
            }
          } else {
            // Check in the users state (which might be from API or local)
            foundUser = usersRef.current.find(u => u.id === firebaseUser.uid || u.email === firebaseUser.email);
          }

          if (foundUser) {
            setCurrentUser(foundUser);
          } else {
            // If it's the super admin email, auto-create the super admin user
            if (firebaseUser.email === 'celtronweb@gmail.com') {
              const superAdmin: User = {
                id: firebaseUser.uid,
                name: firebaseUser.displayName || 'Super Admin',
                email: firebaseUser.email,
                role: UserRole.SUPER_ADMIN,
                avatar: firebaseUser.photoURL || `https://i.pravatar.cc/150?u=${firebaseUser.uid}`,
              };
              
              if (APP_DATA_SOURCE === 'firebase' && db) {
                await setDoc(doc(db, 'users', firebaseUser.uid), superAdmin);
              } else {
                setUsers(prev => {
                    // Avoid double adding
                    if (prev.some(u => u.id === superAdmin.id)) return prev;
                    return [...prev, superAdmin];
                });
              }
              setCurrentUser(superAdmin);
            } else {
              // New user from Google, default to CLIENT
              const newUser: User = {
                id: firebaseUser.uid,
                name: firebaseUser.displayName || 'Novo Usuário',
                email: firebaseUser.email || '',
                role: UserRole.CLIENT,
                avatar: firebaseUser.photoURL || `https://i.pravatar.cc/150?u=${firebaseUser.uid}`,
                companyId: 1, // Default company
              };
              
              if (APP_DATA_SOURCE === 'firebase' && db) {
                await setDoc(doc(db, 'users', firebaseUser.uid), newUser);
              } else {
                setUsers(prev => {
                    // Avoid double adding
                    if (prev.some(u => u.id === newUser.id)) return prev;
                    return [...prev, newUser];
                });
              }
              setCurrentUser(newUser);
            }
          }
        } else {
          setCurrentUser(null);
        }
      } catch (error) {
        console.error("Erro no listener de autenticação:", error);
      } finally {
        setIsAuthReady(true);
      }
    });
    return () => unsubscribe();
  }, [setUsers]); // Removed users from dependencies

  const handleGoogleLogin = async () => {
    console.log("Iniciando login com Google...");
    setIsLoading(true);
    setLoginError(null);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      console.log("Login com Google bem-sucedido:", result.user.email);
    } catch (error: any) {
      console.error("Erro no login com Google:", error);
      // Se for erro de domínio não autorizado, avisar o usuário
      if (error.code === 'auth/unauthorized-domain') {
        setLoginError("Este domínio ainda não foi autorizado no Firebase Console. Por favor, adicione os domínios dinâmicos do AI Studio nas configurações de autenticação do Firebase.");
      } else {
        setLoginError(`Erro ao entrar com Google: ${error.message}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = (email: string, pass: string, companyId?: number) => {
      setIsLoading(true);
      setLoginError(null);
      setTimeout(() => {
          const user = users.find(u => 
              u.email === email && 
              atob(u.password || '') === pass &&
              (u.role === UserRole.SUPER_ADMIN || u.companyId === companyId)
          );

          if (user) {
              setCurrentUser(user);
              setShowWelcome(true);
              setPublicPage(null); // Exit public pages on login
              
              // Reset notification refs on login to avoid blast of old notifications
              isFirstRender.current = true;

              // Log access
              const newLog: AccessLog = {
                  id: `log-${Date.now()}`,
                  userName: user.name,
                  userRole: user.role,
                  timestamp: new Date().toISOString()
              };
              setAccessLogs(prev => [newLog, ...prev]);
              
              setTimeout(() => {
                  setShowWelcome(false);
                  setIsLoading(false);
              }, 2000);
          } else {
              setLoginError("E-mail ou senha incorretos para o portal selecionado.");
              setIsLoading(false);
          }
      }, 800);
      return true; // Just for the form submit logic, actual auth handled above
  };

  const handleLogout = async () => {
      await signOut(auth);
      setCurrentUser(null);
      setActiveView('Dashboard');
      setSidebarOpen(false);
  };

  const handlePublicNavigate = (page: string | null) => {
      setPublicPage(page);
      window.history.pushState({}, '', page ? `?page=${page}` : '/');
  };

  const handleCompanyRequest = (requestData: any) => {
      const newRequest: CompanyRequest = {
          id: `req-${Date.now()}`,
          requestDate: new Date().toISOString(),
          status: 'Pendente',
          ...requestData
      };
      setCompanyRequests(prev => [newRequest, ...prev]);
      return true;
  };
  
  const handleSendMessage = (payload: any) => {
     const { conversationId, participants, messageText, attachment } = payload;
     
     // Generate ID locally if creating new
     const targetConversationId = conversationId || `conv-${Date.now()}`;
     
     const newMessage: ChatMessage = {
         id: `msg-${Date.now()}`,
         conversationId: targetConversationId,
         senderId: currentUser!.id,
         senderName: currentUser!.name,
         senderAvatar: currentUser!.avatar,
         text: messageText,
         timestamp: new Date().toISOString(),
         attachment: attachment
     };

     // Update messages immediately
     setChatMessages(prev => [...prev, newMessage]);

     // Update conversations (create or update last message) atomically
     setConversations(prev => {
         const existingIndex = prev.findIndex(c => c.id === targetConversationId);
         
         if (existingIndex >= 0) {
             // Update existing
             const updated = [...prev];
             updated[existingIndex] = {
                 ...updated[existingIndex],
                 lastMessage: newMessage,
                 unreadCount: updated[existingIndex].unreadCount
             };
             return updated;
         } else {
             // Create new
             if (participants) {
                 const newConv: ChatConversation = {
                     id: targetConversationId,
                     participants: participants,
                     unreadCount: 0,
                     companyId: currentUser?.companyId,
                     isSuperAdminChat: participants.some((p: any) => p.id === 99),
                     lastMessage: newMessage
                 };
                 return [newConv, ...prev];
             }
             return prev;
         }
     });
  };

  const handleSaveProfile = (updatedUser: User) => {
      setUsers(prev => prev.map(u => String(u.id) === String(updatedUser.id) ? updatedUser : u));
      setCurrentUser(updatedUser);
      setIsProfileModalOpen(false);
  };

  const renderPublicPage = () => {
      const currentSiteContent = siteContent[0] || initialSiteContent;
      const currentThemeSettings = themeSettings[0] || initialThemeSettings;

      switch (publicPage) {
          case 'terms':
              return <TermsOfServicePage siteContent={currentSiteContent} themeSettings={currentThemeSettings} locale={locale} setLocale={setLocale} t={t} onPublicNavigate={handlePublicNavigate} />;
          case 'privacy':
              return <PrivacyPolicyPage siteContent={currentSiteContent} themeSettings={currentThemeSettings} locale={locale} setLocale={setLocale} t={t} onPublicNavigate={handlePublicNavigate} />;
          case 'careers':
              return <CareersPage siteContent={currentSiteContent} themeSettings={currentThemeSettings} locale={locale} setLocale={setLocale} t={t} onPublicNavigate={handlePublicNavigate} />;
          default:
              return (
                <div className="min-h-screen flex flex-col bg-gray-900" style={{ backgroundImage: `url('${currentThemeSettings.backgroundImageUrl || ''}')`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
                    <div className="absolute inset-0 bg-black/60 z-0"></div>
                    <div className="relative z-10 flex flex-col min-h-screen">
                        <PublicHeader locale={locale} setLocale={setLocale} t={t} themeSettings={currentThemeSettings} onPublicNavigate={handlePublicNavigate} />
                        <main className="flex-grow flex items-center justify-center p-4">
                            <LoginScreen 
                                onLogin={handleLogin} 
                                onGoogleLogin={handleGoogleLogin}
                                onCompanyRequest={handleCompanyRequest}
                                companies={companies}
                                loginBanners={loginBanners}
                                directLoginCompany={directLoginCompany}
                                onClearDirectLogin={() => setDirectLoginCompany(null)}
                                themeSettings={currentThemeSettings}
                                loginError={loginError}
                            />
                        </main>
                        <PublicFooter 
                            siteContent={currentSiteContent} 
                            onPublicNavigate={handlePublicNavigate} 
                            isMinimized={isFooterMinimized}
                            onToggleMinimize={() => setIsFooterMinimized(!isFooterMinimized)}
                        />
                    </div>
                </div>
              );
      }
  };

  if (isLoading) return <LoadingSpinner />;
  if (showWelcome && currentUser) return <WelcomeScreen user={currentUser} />;

  if (!isAuthReady) {
    return <LoadingSpinner />;
  }

  if (!currentUser) {
      return renderPublicPage();
  }

  // Authenticated View
  const currentCompany = companies.find(c => c.id === currentUser.companyId);
  const currentThemeSettings = themeSettings[0] || initialThemeSettings;
  const currentSiteContent = siteContent[0] || initialSiteContent;
  const currentSponsorshipAd = sponsorshipAd[0];

  const unreadMessagesCount = conversations.reduce((acc, conv) => {
      // Simple logic: if last message wasn't from me, it's unread (needs better logic in real app)
      return acc + (conv.lastMessage && conv.lastMessage.senderId !== currentUser.id ? 1 : 0);
  }, 0);

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans transition-colors duration-200 overflow-hidden">
      <Sidebar 
        user={currentUser} 
        isOpen={isSidebarOpen} 
        setSidebarOpen={setSidebarOpen} 
        activeView={activeView} 
        onNavigate={setActiveView}
        companyRequests={companyRequests}
        unreadMessagesCount={unreadMessagesCount}
        isChatEnabled={true}
        canManageCompanyAnnouncements={currentUser.role === UserRole.ADMIN}
        canManageCompanyBanners={currentUser.role === UserRole.ADMIN && currentCompany?.loginBannersEnabled}
        companyPlan={currentCompany?.plan}
        themeSettings={currentThemeSettings}
      />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header 
            user={currentUser} 
            companyName={currentCompany?.name}
            activeView={activeView}
            onLogout={handleLogout} 
            toggleSidebar={() => setSidebarOpen(!isSidebarOpen)}
            onOpenProfile={() => setIsProfileModalOpen(true)}
            darkMode={darkMode}
            toggleDarkMode={() => setDarkMode(!darkMode)}
            notifications={adminNotifications}
            onNavigate={setActiveView}
            locale={locale}
            setLocale={setLocale}
            t={t}
        />
        
        <main className="flex-1 overflow-y-auto bg-gray-100 dark:bg-gray-900 flex flex-col relative">
             <div className="flex-1 p-4 md:p-6 lg:p-8">
                {activeView === 'Mensagens' ? (
                    <ChatPage 
                        currentUser={currentUser} 
                        users={users} 
                        conversations={conversations} 
                        messages={chatMessages}
                        onSendMessage={handleSendMessage}
                    />
                ) : (
                    <>
                        {currentUser.role === UserRole.SUPER_ADMIN && (
                            <SuperAdminDashboard 
                                activeView={activeView} 
                                onNavigate={setActiveView}
                                companies={companies} setCompanies={setCompanies}
                                users={users} setUsers={setUsers}
                                policies={policies} setPolicies={setPolicies}
                                quotes={quotes} setQuotes={setQuotes}
                                claims={claims} setClaims={setClaims}
                                documents={documents} setDocuments={setDocuments}
                                invoices={invoices} setInvoices={setInvoices}
                                products={products} setProducts={setProducts}
                                companySettings={companySettings} setCompanySettings={setCompanySettings}
                                adminNotifications={adminNotifications} setAdminNotifications={setAdminNotifications}
                                announcements={announcements} setAnnouncements={setAnnouncements}
                                sponsorshipAd={currentSponsorshipAd} setSponsorshipAd={(val) => setSponsorshipAd([val as any])}
                                loginBanners={loginBanners} setLoginBanners={setLoginBanners}
                                companyRequests={companyRequests} setCompanyRequests={setCompanyRequests}
                                siteContent={currentSiteContent} setSiteContent={(val) => setSiteContent([val as any])}
                                conversations={conversations} chatMessages={chatMessages}
                                plans={plans} setPlans={setPlans}
                                t={t}
                                themeSettings={currentThemeSettings} setThemeSettings={(val) => setThemeSettings([val as any])}
                                onSendEmail={sendEmail}
                            />
                        )}
                        {currentUser.role === UserRole.ADMIN && (
                            <AdminDashboard 
                                activeView={activeView} 
                                onNavigate={setActiveView}
                                currentUser={currentUser}
                                currentCompany={currentCompany}
                                users={users.filter(u => u.companyId === currentUser.companyId)}
                                policies={policies.filter(p => p.companyId === currentUser.companyId)}
                                quotes={quotes.filter(q => q.companyId === currentUser.companyId)}
                                claims={claims.filter(c => c.companyId === currentUser.companyId)}
                                products={products.filter(p => p.companyId === currentUser.companyId)}
                                documents={documents.filter(d => d.companyId === currentUser.companyId)}
                                invoices={invoices.filter(i => i.companyId === currentUser.companyId)}
                                conversations={conversations} chatMessages={chatMessages}
                                setUsers={setUsers} setPolicies={setPolicies} setQuotes={setQuotes} setClaims={setClaims} setProducts={setProducts} setDocuments={setDocuments} setInvoices={setInvoices} setCompanies={setCompanies}
                                addAdminNotification={(n) => setAdminNotifications(prev => [...prev, { ...n, id: `notif-${Date.now()}`, read: false, timestamp: new Date().toISOString() }])}
                                allCompanySettings={companySettings} setAllCompanySettings={setCompanySettings}
                                sponsorshipAd={currentSponsorshipAd} t={t}
                                allAnnouncements={announcements} setAnnouncements={setAnnouncements}
                                allLoginBanners={loginBanners} setLoginBanners={setLoginBanners}
                                canManageCompanyAnnouncements={true}
                                canManageCompanyBanners={currentCompany?.loginBannersEnabled || false}
                                accessLogs={accessLogs.filter(l => users.some(u => u.name === l.userName && u.companyId === currentUser.companyId))}
                                workShifts={workShifts.filter(s => s.companyId === currentUser.companyId)} setWorkShifts={setWorkShifts}
                            />
                        )}
                        {currentUser.role === UserRole.BROKER && (
                            <BrokerDashboard 
                                currentUser={currentUser}
                                clients={users.filter(u => u.companyId === currentUser.companyId && u.role === UserRole.CLIENT && u.brokerId === currentUser.id)}
                                allCompanyClients={users.filter(u => u.companyId === currentUser.companyId && u.role === UserRole.CLIENT)}
                                quotes={quotes.filter(q => q.companyId === currentUser.companyId && (q.brokerId === currentUser.id || users.find(u=>u.id === q.clientId)?.brokerId === currentUser.id))}
                                policies={policies.filter(p => p.companyId === currentUser.companyId && p.brokerId === currentUser.id)}
                                claims={claims.filter(c => c.companyId === currentUser.companyId && policies.find(p => p.policyNumber === c.policyNumber)?.brokerId === currentUser.id)}
                                products={products.filter(p => p.companyId === currentUser.companyId)}
                                setQuotes={setQuotes} setUsers={setUsers} setClaims={setClaims}
                                addAdminNotification={(n) => setAdminNotifications(prev => [...prev, { ...n, id: `notif-${Date.now()}`, read: false, timestamp: new Date().toISOString() }])}
                                activeView={activeView} onNavigate={setActiveView} sponsorshipAd={currentSponsorshipAd} t={t}
                            />
                        )}
                        {currentUser.role === UserRole.CLIENT && (
                            <ClientDashboard 
                                currentUser={currentUser}
                                policies={policies.filter(p => p.clientId === currentUser.id)}
                                quotes={quotes.filter(q => q.clientId === currentUser.id)}
                                claims={claims.filter(c => c.clientId === currentUser.id)}
                                documents={documents.filter(d => d.clientId === currentUser.id)}
                                invoices={invoices.filter(i => i.clientId === currentUser.id)}
                                setQuotes={setQuotes} setDocuments={setDocuments} setClaims={setClaims}
                                setInvoices={setInvoices}
                                addAdminNotification={(n) => setAdminNotifications(prev => [...prev, { ...n, id: `notif-${Date.now()}`, read: false, timestamp: new Date().toISOString() }])}
                                activeView={activeView} onNavigate={setActiveView} sponsorshipAd={currentSponsorshipAd} t={t}
                                companySettings={companySettings.find(cs => cs.companyId === currentUser.companyId)}
                            />
                        )}
                        {currentUser.role === UserRole.COLLABORATOR && (
                            <CollaboratorDashboard 
                                currentUser={currentUser}
                                currentCompany={currentCompany}
                                users={users.filter(u => u.companyId === currentUser.companyId)} setUsers={setUsers}
                                documents={documents.filter(d => d.companyId === currentUser.companyId)} setDocuments={setDocuments}
                                claims={claims.filter(c => c.companyId === currentUser.companyId)} setClaims={setClaims}
                                quotes={quotes.filter(q => q.companyId === currentUser.companyId)} setQuotes={setQuotes}
                                policies={policies.filter(p => p.companyId === currentUser.companyId)} setPolicies={setPolicies}
                                products={products.filter(p => p.companyId === currentUser.companyId)} setProducts={setProducts}
                                announcements={announcements} setAnnouncements={setAnnouncements}
                                loginBanners={loginBanners} setLoginBanners={setLoginBanners}
                                workShifts={workShifts.filter(s => s.companyId === currentUser.companyId)} setWorkShifts={setWorkShifts}
                                activeView={activeView} onNavigate={setActiveView} sponsorshipAd={currentSponsorshipAd} t={t}
                                canManageCompanyAnnouncements={false}
                                canManageCompanyBanners={false}
                            />
                        )}
                    </>
                )}
             </div>
             <PublicFooter 
                siteContent={currentSiteContent} 
                onPublicNavigate={handlePublicNavigate}
                isMinimized={isFooterMinimized}
                onToggleMinimize={() => setIsFooterMinimized(!isFooterMinimized)}
             />
             {isProfileModalOpen && currentUser && (
                <ProfileModal 
                    user={currentUser} 
                    onClose={() => setIsProfileModalOpen(false)} 
                    onSave={handleSaveProfile} 
                />
             )}
        </main>
      </div>
    </div>
  );
}