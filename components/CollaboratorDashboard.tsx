
import React, { useState, useMemo } from 'react';
import { User, Document, Claim, SponsorshipAd, TranslationSet } from '../types';
import DashboardCard from '../components/DashboardCard';
import { 
    FolderIcon, 
    ExclamationTriangleIcon,
    EyeIcon,
    ArrowDownTrayIcon
} from '@heroicons/react/24/outline';
import Pagination from '../components/Pagination';
import SponsorshipBanner from '../components/SponsorshipBanner';

interface CollaboratorDashboardProps {
  currentUser: User;
  documents: Document[];
  claims: Claim[];
  activeView: string;
  onNavigate: (view: string) => void;
  sponsorshipAd: SponsorshipAd;
  t: TranslationSet;
}

const ITEMS_PER_PAGE = 10;

const CollaboratorDashboard: React.FC<CollaboratorDashboardProps> = ({ 
    currentUser, documents, claims, activeView, onNavigate, sponsorshipAd, t
}) => {

  const viewMap: { [key: string]: string } = {
    'Dashboard': 'dashboard',
    'Analisar Documentos': 'documents',
    'Processar Sinistros': 'claims',
  };

  const activeTab = viewMap[activeView] || 'dashboard';

  const [currentPages, setCurrentPages] = useState({ documents: 1, claims: 1 });

  const stats = useMemo(() => ({
    pendingDocuments: documents.length, // assuming all are pending for collaborator
    pendingClaims: claims.filter(c => c.status === 'Em Análise').length,
  }), [documents, claims]);

  const handlePageChange = (tab: keyof typeof currentPages, page: number) => {
    setCurrentPages(prev => ({ ...prev, [tab]: page }));
  };

  const getPaginatedData = <T,>(data: T[], page: number) => {
    const startIndex = (page - 1) * ITEMS_PER_PAGE;
    return data.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  };
  
  const getStatusBadge = (status: Claim['status']) => {
    const styles: { [key: string]: string } = {
      'Em Análise': 'bg-blue-100 text-blue-800 dark:bg-blue-700 dark:text-blue-100',
      'Aprovado': 'bg-green-100 text-green-800 dark:bg-green-700 dark:text-green-100',
      'Negado': 'bg-red-100 text-red-800 dark:bg-red-700 dark:text-red-100',
    };
    return <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${styles[status]}`}>{status}</span>;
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
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Nome do Arquivo</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Cliente</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Data de Upload</th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ações</th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {paginatedDocuments.map((doc: Document) => (
                  <tr key={doc.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{doc.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{doc.clientName}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{new Date(doc.uploadDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <a href={doc.fileUrl} download={doc.name} className="inline-flex items-center text-indigo-600 hover:text-indigo-900 p-2"><ArrowDownTrayIcon className="h-5 w-5 mr-1" /> Analisar</a>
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
            <h4 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">Sinistros para Processar</h4>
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
                {paginatedClaims.map((c: Claim) => (
                  <tr key={c.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{c.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{c.clientName}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{new Date(c.claimDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(c.status)}</td>
                     <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button className="text-indigo-600 hover:text-indigo-900 p-2">Analisar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination currentPage={currentPages.claims} totalPages={Math.ceil(claims.length / ITEMS_PER_PAGE)} onPageChange={(p) => handlePageChange('claims', p)} itemsPerPage={ITEMS_PER_PAGE} totalItems={claims.length}/>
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
      </div>

      <div className="mt-8">
        {renderContent()}
      </div>
    </div>
  );
};

export default CollaboratorDashboard;
