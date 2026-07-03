
export interface TranslationSet {
  aboutUs: string;
  contact: string;
  careers: string;
  dashboard: string;
  collaboratorDashboard: string;
  totalUsers: string;
  totalUsersTooltip: string;
  activePolicies: string;
  activePoliciesTooltip: string;
  pendingQuotes: string;
  pendingQuotesTooltip: string;
  openClaims: string;
  openClaimsTooltip: string;
  myDocuments: string;
  myDocumentsTooltip: string;
  totalClients: string;
  totalClientsTooltip: string;
  claimsInAnalysis: string;
  claimsInAnalysisTooltip: string;
  myPanel: string;
  welcomeBack: string;
  myQuotes: string;
  myPolicies: string;
  myInvoices: string;
  myClaims: string;
  documentsForAnalysis: string;
  documentsForAnalysisTooltip: string;
  totalCompanies: string;
  totalCompaniesTooltip: string;
  totalGlobalUsers: string;
  totalGlobalUsersTooltip: string;
  monthlyRecurringRevenue: string;
  monthlyRecurringRevenueTooltip: string;
  totalPremiumsVolume: string;
  totalPremiumsVolumeTooltip: string;
  totalCommissions: string;
  totalCommissionsTooltip: string;
}

export enum UserRole {
  SUPER_ADMIN = 'Super Admin',
  ADMIN = 'Admin',
  BROKER = 'Corretor',
  CLIENT = 'Cliente',
  COLLABORATOR = 'Colaborador'
}

export interface WorkShift {
  id: string;
  companyId: number;
  name: string;
  startTime: string;
  endTime: string;
}

export interface User {
  id: string | number;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  companyId?: number;
  password?: string;
  phone?: string;
  salesGoal?: number;
  workShiftId?: string;
  brokerId?: string | number;
  brokerContactEmail?: string;
}

export interface Company {
  id: number;
  name: string;
  logo: string;
  plan: string;
  subscriptionStatus: 'Ativa' | 'Atrasada' | 'Cancelada';
  monthlyFee: number;
  nextPaymentDate: string;
  creationDate: string;
  cnpj: string;
  phone: string;
  address: string;
  responsibleName: string;
  responsibleCpf: string;
  loginBannersEnabled?: boolean;
  trialExpiresAt?: string;
}

export interface CompanyRequest {
  id: string;
  companyName: string;
  responsibleName: string;
  requestDate: string;
  status: 'Pendente' | 'Aprovada' | 'Rejeitada';
  cnpj: string;
  phone: string;
  address: string;
  responsibleCpf: string;
  responsibleEmail: string;
}

export interface LoginScreenBanner {
  id: string;
  type: 'announcement' | 'sponsorship' | 'advertisement';
  title: string;
  message: string;
  imageUrl?: string;
  linkUrl?: string;
  isActive: boolean;
  companyId?: number;
}

export interface ThemeSettings {
  primaryColor: string;
  backgroundImageUrl: string;
  logoUrl: string;
}

export interface AdminNotification {
  id: string;
  read: boolean;
  timestamp: string;
  message: string;
  claimId?: string;
  companyId: number;
  linkTo?: string;
}

export interface InsurancePolicy {
  id: string;
  policyNumber: string;
  type: 'Automóvel' | 'Residencial' | 'Vida' | 'Empresarial';
  clientId: string | number;
  status: 'Ativa' | 'Vencida' | 'Cancelada';
  startDate: string;
  endDate: string;
  premium: number;
  brokerId?: string | number;
  commission?: number;
  clientName?: string;
  companyId?: number;
}

export interface Quote {
  id: string;
  status: 'Aprovada' | 'Pendente' | 'Rejeitada';
  companyId?: number;
  clientName: string;
  clientId: string | number;
  value: number;
  commission?: number;
  dueDate: string;
  productType: string;
  creationDate: string;
  insurerName?: string;
  brokerId?: string | number;
}

export interface Claim {
  id: string;
  status: 'Em Análise' | 'Aprovado' | 'Negado';
  companyId?: number;
  clientName: string;
  claimDate: string;
  clientId: string | number;
  type?: string;
  policyNumber: string;
  description: string;
  notes?: string;
  brokerId?: string | number;
}

export interface InsuranceProduct {
  id: number;
  name: string;
  category: 'Automóvel' | 'Residencial' | 'Vida' | 'Empresarial' | 'Outros';
  commissionRate?: number;
  companyId?: number;
  description: string;
  basePremium: number;
}

export interface MarketQuote {
  id: string;
  insurerName: string;
  productName: string;
  productType: string;
  coverage: number;
  price: number;
  features: string[];
}

export interface Document {
  id: string;
  companyId?: number;
  name: string;
  clientName: string;
  type: 'CNH' | 'Comprovante de Residência' | 'Apólice Assinada' | 'Outro';
  uploadDate: string;
  fileUrl: string;
  clientId: string | number;
}

export interface Invoice {
  id: string;
  clientName: string;
  amount: number;
  dueDate: string;
  status: 'Paga' | 'Pendente' | 'Vencida';
  clientId: string | number;
  companyId: number;
  policyNumber: string;
}

export interface BankAccount {
  bankName: string;
  agency: string;
  accountNumber: string;
  accountType: 'Corrente' | 'Poupança';
  pixKey: string;
  pixKeyType: 'CPF/CNPJ' | 'Email' | 'Telefone' | 'Aleatória';
}

export interface PaymentSettings {
  enabledMethods: {
    creditCard: boolean;
    debitCard: boolean;
    pix: boolean;
    boleto: boolean;
  };
  bankAccount: BankAccount;
  gatewayApiKey?: string; // Simulação de chave de API
}

export interface CompanySettings {
  companyId: number;
  emailNotifications?: {
    onNewClaim: boolean;
    onQuoteAccepted: boolean;
  };
  notifications: {
    onNewClaim: boolean;
    onQuoteAccepted: boolean;
  };
  automation: {
    defaultBrokerId?: number;
  };
  paymentSettings?: PaymentSettings;
  contactEmail?: string;
  contactPhone?: string;
  address?: string;
}

export interface SponsorshipAd {
  isActive: boolean;
  imageUrl: string;
  title: string;
  description: string;
  linkUrl: string;
}

export interface ChatAttachment {
    type: 'image' | 'audio' | 'document';
    fileName: string;
    fileUrl: string;
    size?: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string | number;
  senderName: string;
  senderAvatar: string;
  text: string;
  timestamp: string;
  attachment?: ChatAttachment;
}

export interface ChatConversation {
  id: string;
  participants: { id: string | number; name: string; avatar: string }[];
  lastMessage?: ChatMessage;
  unreadCount: number;
  isSuperAdminChat?: boolean;
  companyId?: number;
}

export interface Announcement {
  id: string;
  createdAt: string;
  companyId?: number;
  title: string;
  message: string;
  type: 'Informativo' | 'Alerta' | 'Promoção';
  isActive: boolean;
}

export interface AccessLog {
  id: string;
  userName: string;
  userRole: string;
  timestamp: string;
}

export interface UsefulLink {
  id: string;
  title: string;
  url: string;
}

export interface SiteContent {
  aboutUs: string;
  usefulLinks: UsefulLink[];
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  socials: {
    twitter: string;
    linkedin: string;
    facebook: string;
  };
  termsOfService: string;
  privacyPolicy: string;
  careers: string;
}

export interface Plan {
  id: string;
  name: string;
  monthlyFee: number;
  features: string[];
  userLimit?: number;
  policyLimit?: number;
}
