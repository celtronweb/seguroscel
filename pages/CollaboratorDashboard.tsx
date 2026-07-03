
import React, { useState, useMemo, useEffect } from 'react';
import { User, Document, Claim, SponsorshipAd, TranslationSet, Company, InsuranceProduct, Announcement, LoginScreenBanner, WorkShift, Quote, InsurancePolicy, UserRole } from '../types';
import DashboardCard from '../components/DashboardCard';
import { 
    FolderIcon, 
    ExclamationTriangleIcon,
    EyeIcon,
    ArrowDownTrayIcon,
    HomeIcon,
    UsersIcon,
    TagIcon,
    MegaphoneIcon,
    PhotoIcon,
    Cog6ToothIcon,
    PlusIcon,
    PencilIcon,
    TrashIcon,
    DocumentTextIcon,
    CurrencyDollarIcon,
    ClockIcon
} from '@heroicons/react/24/outline';
import Pagination from '../components/Pagination';
import SponsorshipBanner from '../components/SponsorshipBanner';
import Notification from '../components/Notification';
import NewUserModal from '../components/NewUserModal';
import EditUserModal from '../components/EditUserModal';
import NewProductModal from '../components/NewProductModal';
import ConfirmationModal from '../components/ConfirmationModal';
import LoginBannerModal from '../components/LoginBannerModal';
import { QuoteDetailModal } from '../components/QuoteDetailModal';
import ClaimDetailModal from '../components/ClaimDetailModal';

interface CollaboratorDashboardProps {
  currentUser: User;
  currentCompany?: Company;
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  documents: Document[];
  setDocuments: React.Dispatch<React.SetStateAction<Document[]>>;
  claims: Claim[];
  setClaims: React.Dispatch<React.SetStateAction<Claim[]>>;
  quotes: Quote[];
  setQuotes: React.Dispatch<React.SetStateAction<Quote[]>>;
  policies: InsurancePolicy[];
  setPolicies: React.Dispatch<React.SetStateAction<InsurancePolicy[]>>;
  products: InsuranceProduct[];
  setProducts: React.Dispatch<React.SetStateAction<InsuranceProduct[]>>;
  announcements: Announcement[];
  setAnnouncements: React.Dispatch<React.SetStateAction<Announcement[]>>;
  loginBanners: LoginScreenBanner[];
  setLoginBanners: React.Dispatch<React.SetStateAction<LoginScreenBanner[]>>;
  workShifts: WorkShift[];
  setWorkShifts: React.Dispatch<React.SetStateAction<WorkShift[]>>;
  activeView: string;
  onNavigate: (view: string) => void;
  sponsorshipAd: SponsorshipAd;
  t: TranslationSet;
  canManageCompanyAnnouncements: boolean;
  canManageCompanyBanners: boolean;
}

const ITEMS_PER_PAGE = 10;

const CollaboratorDashboard: React.FC<CollaboratorDashboardProps> = ({ 
    currentUser, currentCompany, users, setUsers, documents, setDocuments, claims, setClaims, 
    quotes, setQuotes, policies, setPolicies, products, setProducts, announcements, setAnnouncements, 
    loginBanners, setLoginBanners, workShifts, setWorkShifts, activeView, onNavigate, sponsorshipAd, t,
    canManageCompanyAnnouncements, canManageCompanyBanners
}) => {

  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' } | null>(null);
  const [userSearchTerm, setUserSearchTerm] = useState('');
  
  // Modals States
  const [isNewUserModalOpen, setIsNewUserModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<User | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  
  const [isNewProductModalOpen, setIsNewProductModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<InsuranceProduct | null>(null);
  const [productToDelete, setProductToDelete] = useState<InsuranceProduct | null>(null);

  const [announcementToEdit, setAnnouncementToEdit] = useState<Announcement | null>(null);
  const [announcementToDelete, setAnnouncementToDelete] = useState<Announcement | null>(null);
  const [newAnnouncement, setNewAnnouncement] = useState<Omit<Announcement, 'id' | 'createdAt' | 'companyId'>>({
    title: '', message: '', type: 'Informativo', isActive: true,
  });

  const [isLoginBannerModalOpen, setIsLoginBannerModalOpen] = useState(false);
  const [bannerToEdit, setBannerToEdit] = useState<LoginScreenBanner | null>(null);
  const [bannerToDelete, setBannerToDelete] = useState<LoginScreenBanner | null>(null);
  
  const [quoteToView, setQuoteToView] = useState<Quote | null>(null);
  const [claimToView, setClaimToView] = useState<Claim | null>(null);

  const viewMap: { [key: string]: string } = {
    'Dashboard': 'dashboard',
    'Analisar Documentos': 'documents',
    'Processar Sinistros': 'claims',
    'Usuários': 'users',
    'Produtos': 'products',
    'Anúncios da Empresa': 'companyAnnouncements',
    'Banners da Empresa': 'companyBanners',
    'Configurações': 'settings',
    'Cotações': 'quotes',
    'Apólices': 'policies'
  };

  const activeTab = viewMap[activeView] || 'dashboard';

  const [currentPages, setCurrentPages] = useState({ documents: 1, claims: 1, users: 1, products: 1, announcements: 1, banners: 1, quotes: 1, policies: 1 });

  const filteredUsers = useMemo(() => {
    return users.filter(user => 
      user.name.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(userSearchTerm.toLowerCase())
    );
  }, [users, userSearchTerm]);

  const planLimits = useMemo(() => {
    switch(currentCompany?.plan) {
        case 'Básico': return { users: 5, policies: 15 };
        case 'Profissional': return { users: 20, policies: 100 };
        case 'Empresarial': return { users: 0, policies: 0 };
        default: return { users: 5, policies: 10 };
    }
  }, [currentCompany]);

  const stats = useMemo(() => ({
    pendingDocuments: documents.length,
    pendingClaims: claims.filter(c => c.status === 'Em Análise').length,
    totalUsers: users.length,
    activeProducts: products.length,
    activePolicies: policies.filter(p => p.status === 'Ativa').length,
  }), [documents, claims, users, products, policies]);

  const handlePageChange = (tab: keyof typeof currentPages, page: number) => {
    setCurrentPages(prev => ({ ...prev, [tab]: page }));
  };

  const getPaginatedData = <T,>(data: T[], page: number) => {
    const startIndex = (page - 1) * ITEMS_PER_PAGE;
    return data.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  };
  
  const getStatusBadge = (status: any) => {
    if (typeof status === 'boolean') {
         return <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${status ? 'bg-green-100 text-green-800 dark:bg-green-700 dark:text-green-100' : 'bg-gray-100 text-gray-800 dark:bg-gray-600 dark:text-gray-200'}`}>{status ? 'Ativo' : 'Inativo'}</span>;
    }
    const styles: { [key: string]: string } = {
      'Em Análise': 'bg-blue-100 text-blue-800 dark:bg-blue-700 dark:text-blue-100',
      'Aprovado': 'bg-green-100 text-green-800 dark:bg-green-700 dark:text-green-100',
      'Negado': 'bg-red-100 text-red-800 dark:bg-red-700 dark:text-red-100',
      'Aprovada': 'bg-green-100 text-green-800 dark:bg-green-700 dark:text-green-100',
      'Pendente': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-700 dark:text-yellow-100',
      'Rejeitada': 'bg-red-100 text-red-800 dark:bg-red-700 dark:text-red-100',
      'Ativa': 'bg-green-100 text-green-800 dark:bg-green-700 dark:text-green-100',
      'Cancelada': 'bg-gray-100 text-gray-800 dark:bg-gray-600 dark:text-gray-200',
      'Vencida': 'bg-red-100 text-red-800 dark:bg-red-700 dark:text-red-100',
    };
    return <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${styles[status] || 'bg-gray-100'}`}>{status}</span>;
  };

  // Handlers
  const handleAddNewUser = (userData: Omit<User, 'id' | 'avatar'>) => {
    const newId = Math.max(0, ...users.map((u) => u.id)) + 1;
    const newUser: User = {
      id: newId,
      avatar: `https://i.pravatar.cc/150?u=${newId}`,
      companyId: currentUser.companyId,
      ...userData,
    };
    setUsers(prev => [newUser, ...prev]);
    setIsNewUserModalOpen(false);
    setNotification({ message: 'Usuário adicionado com sucesso!', type: 'success' });
  };

  const handleEditUser = (updatedUser: User) => {
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    setIsNewUserModalOpen(false);
    setUserToEdit(null);
    setNotification({ message: 'Usuário atualizado com sucesso!', type: 'success' });
  };

  const handleDeleteUser = () => {
      if (userToDelete) {
          setUsers(prev => prev.filter(u => u.id !== userToDelete.id));
          setUserToDelete(null);
          setNotification({ message: 'Usuário removido.', type: 'success' });
      }
  }
  
  const handleSaveProduct = (productData: Omit<InsuranceProduct, 'id'>) => {
      if (productToEdit) {
          setProducts(prev => prev.map(p => p.id === productToEdit.id ? { ...productToEdit, ...productData } : p));
          setNotification({ message: 'Produto atualizado!', type: 'success' });
      } else {
          const newId = Math.max(0, ...products.map(p => p.id)) + 1;
          setProducts(prev => [{ id: newId, companyId: currentUser.companyId, ...productData }, ...prev]);
          setNotification({ message: 'Produto adicionado!', type: 'success' });
      }
      setIsNewProductModalOpen(false);
      setProductToEdit(null);
  };

  const handleDeleteProduct = () => {
      if (productToDelete) {
          setProducts(prev => prev.filter(p => p.id !== productToDelete.id));
          setProductToDelete(null);
          setNotification({ message: 'Produto removido.', type: 'success' });
      }
  }
  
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
      setNotification({ message: 'Anúncio criado!', type: 'success' });
    }
    setAnnouncementToEdit(null);
  };

  const handleDeleteAnnouncement = () => {
      if (announcementToDelete) {
          setAnnouncements(prev => prev.filter(a => a.id !== announcementToDelete.id));
          setAnnouncementToDelete(null);
          setNotification({ message: 'Anúncio removido.', type: 'success' });
      }
  }
  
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
  }
  
  const handleUpdateQuote = (updatedQuote: Quote) => {
      setQuotes(prev => prev.map(q => q.id === updatedQuote.id ? updatedQuote : q));
      setQuoteToView(null);
      setNotification({ message: 'Cotação atualizada com sucesso!', type: 'success' });
  };
  
  const handleSaveClaim = (updatedClaim: Claim) => {
    setClaims(prev => prev.map(c => c.id === updatedClaim.id ? updatedClaim : c));
    setClaimToView(null);
    setNotification({ message: 'Status do sinistro atualizado!', type: 'success' });
  };


  const renderContent = () => {
    switch(activeTab) {
      case 'documents':
        const paginatedDocuments = getPaginatedData(documents, currentPages.documents);
        return (
          <div className="overflow-x-auto bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
            <h4 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">Documentos para Análise</h4>
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Nome do Arquivo</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Cliente</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Data</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ações</th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {paginatedDocuments.map((doc: Document) => (
                  <tr key={doc.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{doc.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{doc.clientName}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{new Date(doc.uploadDate).toLocaleDateString('pt-BR')}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <a href={doc.fileUrl} download={doc.name} className="text-indigo-600 hover:text-indigo-900"><ArrowDownTrayIcon className="h-5 w-5 inline mr-1"/> Baixar</a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination currentPage={currentPages.documents} totalPages={Math.ceil(documents.length / ITEMS_PER_PAGE)} onPageChange={(p) => handlePageChange('documents', p)} itemsPerPage={ITEMS_PER_PAGE} totalItems={documents.length}/>
          </div>
        );
      case 'claims':
        const paginatedClaims = getPaginatedData(claims, currentPages.claims);
        return (
          <div className="overflow-x-auto bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
            <h4 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">Sinistros</h4>
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Cliente</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ações</th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {paginatedClaims.map((c: Claim) => (
                  <tr key={c.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{c.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{c.clientName}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(c.status)}</td>
                     <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button onClick={() => setClaimToView(c)} className="text-indigo-600 hover:text-indigo-900">Analisar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination currentPage={currentPages.claims} totalPages={Math.ceil(claims.length / ITEMS_PER_PAGE)} onPageChange={(p) => handlePageChange('claims', p)} itemsPerPage={ITEMS_PER_PAGE} totalItems={claims.length}/>
          </div>
        );
      case 'users':
        const paginatedUsers = getPaginatedData(filteredUsers, currentPages.users);
        return (
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
              <div className="flex justify-between items-center mb-4">
                  <h4 className="text-xl font-semibold text-gray-700 dark:text-gray-200">Gerenciar Usuários</h4>
                  <button onClick={() => setIsNewUserModalOpen(true)} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                      <PlusIcon className="h-5 w-5 mr-2"/> Adicionar
                  </button>
              </div>
              <div className="mb-4">
                  <input type="text" placeholder="Buscar usuário..." value={userSearchTerm} onChange={(e) => setUserSearchTerm(e.target.value)} className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600"/>
              </div>
               <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nome</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Função</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {paginatedUsers.map((user: User) => (
                            <tr key={user.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{user.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{user.email}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{user.role}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <button onClick={() => { setUserToEdit(user); setIsNewUserModalOpen(false); }} className="text-indigo-600 hover:text-indigo-900 mr-3"><PencilIcon className="h-5 w-5"/></button>
                                    <button onClick={() => setUserToDelete(user)} className="text-red-600 hover:text-red-900"><TrashIcon className="h-5 w-5"/></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                </div>
                <Pagination currentPage={currentPages.users} totalPages={Math.ceil(filteredUsers.length / ITEMS_PER_PAGE)} onPageChange={(p) => handlePageChange('users', p)} itemsPerPage={ITEMS_PER_PAGE} totalItems={filteredUsers.length}/>
          </div>
        );
      case 'products':
        const paginatedProducts = getPaginatedData(products, currentPages.products);
        return (
             <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
                <div className="flex justify-between items-center mb-4">
                    <h4 className="text-xl font-semibold text-gray-700 dark:text-gray-200">Produtos</h4>
                     <button onClick={() => { setProductToEdit(null); setIsNewProductModalOpen(true); }} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                      <PlusIcon className="h-5 w-5 mr-2"/> Adicionar
                  </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nome</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Categoria</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                             {paginatedProducts.map((product: InsuranceProduct) => (
                                <tr key={product.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{product.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{product.category}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button onClick={() => { setProductToEdit(product); setIsNewProductModalOpen(true); }} className="text-indigo-600 hover:text-indigo-900 mr-3"><PencilIcon className="h-5 w-5"/></button>
                                        <button onClick={() => setProductToDelete(product)} className="text-red-600 hover:text-red-900"><TrashIcon className="h-5 w-5"/></button>
                                    </td>
                                </tr>
                             ))}
                        </tbody>
                    </table>
                </div>
                <Pagination currentPage={currentPages.products} totalPages={Math.ceil(products.length / ITEMS_PER_PAGE)} onPageChange={(p) => handlePageChange('products', p)} itemsPerPage={ITEMS_PER_PAGE} totalItems={products.length}/>
             </div>
        );
      case 'companyAnnouncements':
          const companyAnnouncements = announcements.filter(a => a.companyId === currentUser.companyId);
          const paginatedAnnouncements = getPaginatedData(companyAnnouncements, currentPages.announcements);
          return (
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                 <div className="lg:col-span-1 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border dark:border-gray-700">
                      <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">{announcementToEdit ? 'Editar Anúncio' : 'Criar Anúncio'}</h5>
                      <form onSubmit={handleSaveAnnouncement} className="space-y-4">
                          <input type="text" placeholder="Título" value={newAnnouncement.title} onChange={(e) => setNewAnnouncement(p => ({...p, title: e.target.value}))} required className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700"/>
                          <textarea rows={4} placeholder="Mensagem" value={newAnnouncement.message} onChange={(e) => setNewAnnouncement(p => ({...p, message: e.target.value}))} required className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700"/>
                          <select value={newAnnouncement.type} onChange={(e) => setNewAnnouncement(p => ({...p, type: e.target.value as any}))} className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700">
                              <option>Informativo</option><option>Alerta</option><option>Promoção</option>
                          </select>
                          <div className="flex items-center"><input id="isActiveAnn" type="checkbox" checked={newAnnouncement.isActive} onChange={(e) => setNewAnnouncement(p => ({...p, isActive: e.target.checked}))} className="h-4 w-4"/><label htmlFor="isActiveAnn" className="ml-2 text-sm text-gray-700 dark:text-gray-300">Ativo</label></div>
                          <div className="flex gap-2">
                             <button type="submit" className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">{announcementToEdit ? 'Salvar' : 'Criar'}</button>
                             {announcementToEdit && <button type="button" onClick={() => setAnnouncementToEdit(null)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md">Cancelar</button>}
                          </div>
                      </form>
                  </div>
                  <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
                      <h4 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">Anúncios</h4>
                       <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-700">
                                <tr>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Título</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                {paginatedAnnouncements.map((ann: Announcement) => (
                                    <tr key={ann.id}>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{ann.title}</td>
                                        <td className="px-4 py-2">{getStatusBadge(ann.isActive)}</td>
                                        <td className="px-4 py-2 text-right">
                                            <button onClick={() => setAnnouncementToEdit(ann)} className="text-indigo-600 hover:text-indigo-900 mr-3"><PencilIcon className="h-5 w-5"/></button>
                                            <button onClick={() => setAnnouncementToDelete(ann)} className="text-red-600 hover:text-red-900"><TrashIcon className="h-5 w-5"/></button>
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
        const companyBanners = loginBanners.filter(b => b.companyId === currentUser.companyId);
        const paginatedBanners = getPaginatedData(companyBanners, currentPages.banners);
         return (
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
                <div className="flex justify-between items-center mb-4">
                    <h4 className="text-xl font-semibold text-gray-700 dark:text-gray-200">Banners de Login</h4>
                     <button onClick={() => { setBannerToEdit(null); setIsLoginBannerModalOpen(true); }} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                      <PlusIcon className="h-5 w-5 mr-2"/> Adicionar
                  </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Título</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {paginatedBanners.map((banner: LoginScreenBanner) => (
                                <tr key={banner.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{banner.title}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(banner.isActive)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button onClick={() => { setBannerToEdit(banner); setIsLoginBannerModalOpen(true); }} className="text-indigo-600 hover:text-indigo-900 mr-3"><PencilIcon className="h-5 w-5"/></button>
                                        <button onClick={() => setBannerToDelete(banner)} className="text-red-600 hover:text-red-900"><TrashIcon className="h-5 w-5"/></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                 <Pagination currentPage={currentPages.banners} totalPages={Math.ceil(companyBanners.length / ITEMS_PER_PAGE)} onPageChange={(p) => handlePageChange('banners', p)} itemsPerPage={ITEMS_PER_PAGE} totalItems={companyBanners.length}/>
            </div>
         );
      case 'settings':
           return (
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                    <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
                        <ClockIcon className="h-5 w-5 mr-2"/>
                        Turnos de Trabalho
                    </h5>
                     <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                        Visualize os turnos de trabalho disponíveis na empresa. Apenas administradores podem gerenciar os horários.
                     </p>
                     <ul className="space-y-2">
                        {workShifts.map(shift => (
                            <li key={shift.id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-md border border-gray-200 dark:border-gray-600">
                                <div>
                                    <p className="font-semibold text-gray-800 dark:text-gray-100">{shift.name}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{shift.startTime} - {shift.endTime}</p>
                                </div>
                            </li>
                        ))}
                        {workShifts.length === 0 && (
                            <li className="text-center text-gray-500 dark:text-gray-400 italic py-2">Nenhum turno cadastrado.</li>
                        )}
                    </ul>
                </div>
           );
      case 'quotes':
        const paginatedQuotes = getPaginatedData(quotes, currentPages.quotes);
        return (
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
                <h4 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">Cotações</h4>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Valor</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {paginatedQuotes.map((quote: Quote) => (
                                <tr key={quote.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{quote.id}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{quote.clientName}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{quote.value.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(quote.status)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button onClick={() => setQuoteToView(quote)} className="text-indigo-600 hover:text-indigo-900">Editar</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <Pagination currentPage={currentPages.quotes} totalPages={Math.ceil(quotes.length / ITEMS_PER_PAGE)} onPageChange={(p) => handlePageChange('quotes', p)} itemsPerPage={ITEMS_PER_PAGE} totalItems={quotes.length}/>
            </div>
        );
      case 'policies':
          const paginatedPolicies = getPaginatedData(policies, currentPages.policies);
          return (
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
                <h4 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">Apólices</h4>
                <div className="overflow-x-auto">
                     <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nº Apólice</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            </tr>
                        </thead>
                         <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {paginatedPolicies.map((policy: InsurancePolicy) => (
                                <tr key={policy.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{policy.policyNumber}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{policy.clientName}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(policy.status)}</td>
                                </tr>
                            ))}
                         </tbody>
                     </table>
                </div>
                <Pagination currentPage={currentPages.policies} totalPages={Math.ceil(policies.length / ITEMS_PER_PAGE)} onPageChange={(p) => handlePageChange('policies', p)} itemsPerPage={ITEMS_PER_PAGE} totalItems={policies.length}/>
            </div>
          );
      case 'dashboard':
      default:
        return (
            <>
                <SponsorshipBanner ad={sponsorshipAd} />
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                    <h4 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">Resumo de Tarefas</h4>
                    <p className="text-gray-600 dark:text-gray-400">
                        Selecione uma das opções no menu para começar a trabalhar.
                    </p>
                </div>
            </>
        );
    }
  };

  return (
    <div>
      <h3 className="text-3xl font-medium text-gray-700 dark:text-gray-200">{t.collaboratorDashboard}</h3>
      <p className="mt-1 text-gray-500 dark:text-gray-400">{t.welcomeBack} {currentUser.name}.</p>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardCard 
            title={t.documentsForAnalysis} 
            value={stats.pendingDocuments.toString()} 
            icon={<FolderIcon className="h-8 w-8 text-white" />} 
            color="bg-blue-500" 
            onClick={() => onNavigate('Analisar Documentos')}
            tooltipText={t.documentsForAnalysisTooltip}
        />
        <DashboardCard 
            title={t.claimsInAnalysis} 
            value={stats.pendingClaims.toString()}
            icon={<ExclamationTriangleIcon className="h-8 w-8 text-white" />} 
            color="bg-red-500"
            onClick={() => onNavigate('Processar Sinistros')}
            tooltipText={t.claimsInAnalysisTooltip}
        />
         <DashboardCard 
            title="Total de Usuários" 
            value={stats.totalUsers.toString()}
            icon={<UsersIcon className="h-8 w-8 text-white" />} 
            color="bg-green-500"
            onClick={() => onNavigate('Usuários')}
            currentValue={stats.totalUsers}
            limitValue={planLimits.users}
        />
         <DashboardCard 
            title="Apólices Ativas" 
            value={stats.activePolicies.toString()}
            icon={<DocumentTextIcon className="h-8 w-8 text-white" />} 
            color="bg-yellow-500"
            onClick={() => onNavigate('Apólices')}
            currentValue={stats.activePolicies}
            limitValue={planLimits.policies}
        />
      </div>

      <div className="mt-8">
        {renderContent()}
      </div>
      
       {/* Modals */}
      {isNewUserModalOpen && <NewUserModal onClose={() => setIsNewUserModalOpen(false)} onSave={handleAddNewUser} allowedRoles={[UserRole.CLIENT, UserRole.BROKER, UserRole.COLLABORATOR]} defaultCompanyId={currentUser.companyId} workShifts={workShifts} companyPlan={currentCompany?.plan} currentUser={currentUser} brokers={users.filter(u => u.role === UserRole.BROKER)} />}
      {userToEdit && <EditUserModal user={userToEdit} onClose={() => setUserToEdit(null)} onSave={handleEditUser} workShifts={workShifts} companyPlan={currentCompany?.plan} brokers={users.filter(u => u.role === UserRole.BROKER)} />}
      {userToDelete && <ConfirmationModal title="Confirmar Exclusão" message={`Tem certeza que deseja excluir o usuário "${userToDelete.name}"?`} onClose={() => setUserToDelete(null)} onConfirm={handleDeleteUser} confirmButtonText="Excluir"/>}
      
      {isNewProductModalOpen && <NewProductModal onClose={() => { setIsNewProductModalOpen(false); setProductToEdit(null); }} onSave={handleSaveProduct} productToEdit={productToEdit} />}
      {productToDelete && <ConfirmationModal title="Excluir Produto" message={`Tem certeza que deseja excluir o produto "${productToDelete.name}"?`} onClose={() => setProductToDelete(null)} onConfirm={handleDeleteProduct} confirmButtonText="Excluir"/>}
      
      {announcementToDelete && <ConfirmationModal title="Excluir Anúncio" message={`Deseja excluir o anúncio "${announcementToDelete.title}"?`} onClose={() => setAnnouncementToDelete(null)} onConfirm={handleDeleteAnnouncement} confirmButtonText="Excluir" />}
      {isLoginBannerModalOpen && <LoginBannerModal onClose={() => { setIsLoginBannerModalOpen(false); setBannerToEdit(null); }} onSave={handleSaveLoginBanner} bannerToEdit={bannerToEdit} />}
      {bannerToDelete && <ConfirmationModal title="Excluir Banner" message={`Deseja excluir o banner "${bannerToDelete.title}"?`} onClose={() => setBannerToDelete(null)} onConfirm={handleDeleteLoginBanner} confirmButtonText="Excluir" />}
      
      {quoteToView && <QuoteDetailModal quote={quoteToView} onClose={() => setQuoteToView(null)} isEditable={true} onSave={handleUpdateQuote} />}
      {claimToView && <ClaimDetailModal claim={claimToView} onClose={() => setClaimToView(null)} onSave={handleSaveClaim} />}

    </div>
  );
};

export default CollaboratorDashboard;
