import React from 'react';
import { User, UserRole, CompanyRequest, ThemeSettings } from '../types';
import {
  ChartBarIcon,
  UsersIcon,
  DocumentTextIcon,
  CurrencyDollarIcon,
  HomeIcon,
  ShieldCheckIcon,
  XMarkIcon,
  ExclamationTriangleIcon,
  CreditCardIcon,
  TagIcon,
  MagnifyingGlassCircleIcon,
  BuildingOffice2Icon,
  FolderIcon,
  Cog6ToothIcon,
  GlobeAmericasIcon,
  UserGroupIcon,
  MegaphoneIcon,
  StarIcon,
  InboxArrowDownIcon,
  PresentationChartBarIcon,
  ChatBubbleOvalLeftEllipsisIcon,
  PhotoIcon,
  EyeDropperIcon,
  ClipboardDocumentListIcon,
} from '@heroicons/react/24/outline';

interface SidebarProps {
  user: User;
  isOpen: boolean;
  setSidebarOpen: (isOpen: boolean) => void;
  activeView: string;
  onNavigate: (view: string) => void;
  companyRequests: CompanyRequest[];
  unreadMessagesCount: number;
  isChatEnabled: boolean;
  canManageCompanyAnnouncements: boolean;
  canManageCompanyBanners: boolean;
  companyPlan?: string;
  themeSettings: ThemeSettings;
}

// FIX: Define an interface for the navigation link objects to ensure type safety.
interface NavLinkInfo {
  icon: React.ReactNode;
  text: string;
  count?: number;
}

const NavLink: React.FC<{ icon: React.ReactNode; text: string; active?: boolean; onClick: () => void; count?: number }> = ({ icon, text, active, onClick, count }) => (
  <button
    onClick={onClick}
    className={`group flex items-center justify-between px-4 py-3 rounded-md transition-all duration-200 w-full text-left ${
      active ? 'bg-gray-700 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'
    }`}
    aria-current={active ? 'page' : undefined}
  >
    <div className="flex items-center">
      <div className={`${active ? 'text-[var(--color-primary-light)]' : 'text-gray-400 group-hover:text-[var(--color-primary-light)]'} transition-colors duration-200`}>
          {icon}
      </div>
      <span className="mx-4 font-medium">{text}</span>
    </div>
    {count > 0 && <span className="bg-red-500 text-white text-xs font-bold rounded-full px-2 py-0.5 animate-pulse">{count}</span>}
  </button>
);

const Sidebar: React.FC<SidebarProps> = ({ user, isOpen, setSidebarOpen, activeView, onNavigate, companyRequests, unreadMessagesCount, isChatEnabled, canManageCompanyAnnouncements, canManageCompanyBanners, companyPlan, themeSettings }) => {
  
  const pendingRequestsCount = companyRequests.filter(r => r.status === 'Pendente').length;

  const getNavLinks = (): NavLinkInfo[] => {
    const commonLinks: NavLinkInfo[] = [
      { icon: <HomeIcon className="h-6 w-6" />, text: 'Dashboard' },
    ];

    if (isChatEnabled) {
      commonLinks.push({ icon: <ChatBubbleOvalLeftEllipsisIcon className="h-6 w-6" />, text: 'Mensagens', count: unreadMessagesCount });
    }

    switch (user.role) {
      case UserRole.SUPER_ADMIN:
        return [
          ...commonLinks,
          { icon: <InboxArrowDownIcon className="h-6 w-6" />, text: 'Solicitações', count: pendingRequestsCount },
          { icon: <BuildingOffice2Icon className="h-6 w-6" />, text: 'Empresas' },
          { icon: <GlobeAmericasIcon className="h-6 w-6" />, text: 'Usuários Globais' },
          { icon: <DocumentTextIcon className="h-6 w-6" />, text: 'Apólices Globais' },
          { icon: <CurrencyDollarIcon className="h-6 w-6" />, text: 'Cotações Globais' },
          { icon: <ExclamationTriangleIcon className="h-6 w-6" />, text: 'Sinistros Globais' },
          { icon: <CreditCardIcon className="h-6 w-6" />, text: 'Planos' },
          { icon: <MegaphoneIcon className="h-6 w-6" />, text: 'Anúncios' },
          { icon: <PresentationChartBarIcon className="h-6 w-6" />, text: 'Banners de Login' },
          { icon: <EyeDropperIcon className="h-6 w-6" />, text: 'Aparência' },
          { icon: <StarIcon className="h-6 w-6" />, text: 'Patrocínio' },
          { icon: <GlobeAmericasIcon className="h-6 w-6" />, text: 'Conteúdo do Site' },
          { icon: <Cog6ToothIcon className="h-6 w-6" />, text: 'Configurações' },
        ];
      case UserRole.ADMIN:
        const adminLinks: NavLinkInfo[] = [
          ...commonLinks,
          { icon: <UsersIcon className="h-6 w-6" />, text: 'Usuários' },
          { icon: <FolderIcon className="h-6 w-6" />, text: 'Documentos' },
          { icon: <DocumentTextIcon className="h-6 w-6" />, text: 'Apólices' },
          { icon: <ClipboardDocumentListIcon className="h-6 w-6" />, text: 'Faturas' },
          { icon: <CurrencyDollarIcon className="h-6 w-6" />, text: 'Cotações' },
          { icon: <TagIcon className="h-6 w-6" />, text: 'Produtos' },
          { icon: <ExclamationTriangleIcon className="h-6 w-6" />, text: 'Sinistros' },
          { icon: <MagnifyingGlassCircleIcon className="h-6 w-6" />, text: 'Pesquisa de Mercado' },
          { icon: <ChartBarIcon className="h-6 w-6" />, text: 'Relatórios' },
        ];

        if (companyPlan && ['Profissional', 'Empresarial', 'Teste'].includes(companyPlan)) {
          adminLinks.push({ icon: <ClipboardDocumentListIcon className="h-6 w-6" />, text: 'Relatório de Acessos' });
        }
        
        if (canManageCompanyAnnouncements) {
          adminLinks.push({ icon: <MegaphoneIcon className="h-6 w-6" />, text: 'Anúncios da Empresa' });
        }
        if (canManageCompanyBanners) {
          adminLinks.push({ icon: <PhotoIcon className="h-6 w-6" />, text: 'Banners da Empresa' });
        }
        
        adminLinks.push({ icon: <Cog6ToothIcon className="h-6 w-6" />, text: 'Configurações' });
        
        return adminLinks;
      case UserRole.BROKER:
        return [
          ...commonLinks,
          { icon: <UserGroupIcon className="h-6 w-6" />, text: 'Clientes' },
          { icon: <CurrencyDollarIcon className="h-6 w-6" />, text: 'Cotações' },
          { icon: <DocumentTextIcon className="h-6 w-6" />, text: 'Apólices' },
          { icon: <ExclamationTriangleIcon className="h-6 w-6" />, text: 'Sinistros' },
          { icon: <TagIcon className="h-6 w-6" />, text: 'Produtos' },
        ];
      case UserRole.CLIENT:
        return [
          ...commonLinks,
          { icon: <DocumentTextIcon className="h-6 w-6" />, text: 'Minhas Apólices' },
          { icon: <CurrencyDollarIcon className="h-6 w-6" />, text: 'Minhas Cotações' },
          { icon: <ClipboardDocumentListIcon className="h-6 w-6" />, text: 'Minhas Faturas' },
          { icon: <ExclamationTriangleIcon className="h-6 w-6" />, text: 'Meus Sinistros' },
          { icon: <FolderIcon className="h-6 w-6" />, text: 'Meus Documentos' },
        ];
      case UserRole.COLLABORATOR:
        return [
          ...commonLinks,
          { icon: <FolderIcon className="h-6 w-6" />, text: 'Analisar Documentos' },
          { icon: <ExclamationTriangleIcon className="h-6 w-6" />, text: 'Processar Sinistros' },
        ];
      default:
        return commonLinks;
    }
  };
  
  const navLinks = getNavLinks();

  const handleNavigation = (view: string) => {
    onNavigate(view);
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  return (
    <>
      <div className={`fixed inset-0 bg-black bg-opacity-50 z-20 transition-opacity lg:hidden ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={() => setSidebarOpen(false)}></div>
      <aside className={`flex-shrink-0 w-64 bg-gray-800 text-white flex flex-col transition-transform duration-300 ease-in-out fixed lg:static h-full z-30 ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div className="flex items-center justify-between h-20 px-4 border-b border-gray-700">
          <div className="flex items-center space-x-3">
              {themeSettings.logoUrl ? (
                <img src={themeSettings.logoUrl} alt="WebcelSeguros Logo" className="h-10 max-w-[150px] object-contain" />
              ) : (
                <>
                  <svg className="h-9 w-9" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <title>WebcelSeguros Logo Icon</title>
                      <defs>
                          <linearGradient id="shield-gradient-final" x1="0.5" y1="0" x2="0.5" y2="1">
                              <stop offset="0%" stopColor="#3B82F6"/>
                              <stop offset="100%" stopColor="#1D4ED8"/>
                          </linearGradient>
                      </defs>
                      <path d="M22 4L4 10V24C4 33.94 12.18 41.37 22 44C31.82 41.37 40 33.94 40 24V10L22 4Z" fill="url(#shield-gradient-final)"/>
                      <path d="M20 16V23H13V25H20V32H24V25H31V23H24V16H20Z" fill="white"/>
                  </svg>
                  <span className="font-bold text-xl tracking-tight text-white">WebcelSeguros</span>
                </>
              )}
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-400 hover:text-white" aria-label="Fechar menu lateral">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        <nav className="flex-1 px-2 py-4 space-y-2 overflow-y-auto">
          {navLinks.map((link, index) => (
            <NavLink 
              key={index} 
              icon={link.icon} 
              text={link.text} 
              active={activeView === link.text} 
              onClick={() => handleNavigation(link.text)} 
              count={link.count}
            />
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;