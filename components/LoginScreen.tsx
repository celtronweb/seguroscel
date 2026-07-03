import React, { useState, useEffect } from 'react';
import { Company, CompanyRequest, LoginScreenBanner, ThemeSettings } from '../types';
import { 
    ShieldCheckIcon, 
    EnvelopeIcon, 
    KeyIcon, 
    BuildingOffice2Icon, 
    UserCircleIcon, 
    ArrowLeftIcon, 
    ArrowRightIcon, 
    MapPinIcon, 
    IdentificationIcon, 
    PhoneIcon, 
    ChevronUpDownIcon, 
    CloudIcon, 
    ServerIcon, 
    CircleStackIcon,
    CheckCircleIcon,
    ExclamationCircleIcon,
    MagnifyingGlassCircleIcon
} from '@heroicons/react/24/solid';
import LoginBannerDisplay from './LoginBannerDisplay';
import { APP_DATA_SOURCE, getDataSourceLabel } from '../config';

interface LoginScreenProps {
  onLogin: (email: string, password: string, companyId?: number) => void;
  onGoogleLogin: () => void;
  onCompanyRequest: (requestData: Omit<CompanyRequest, 'id' | 'requestDate' | 'status'>) => boolean;
  companies: Company[];
  loginBanners: LoginScreenBanner[];
  directLoginCompany: Company | null;
  onClearDirectLogin: () => void;
  themeSettings: ThemeSettings;
  loginError?: string | null;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, onGoogleLogin, onCompanyRequest, companies, loginBanners, directLoginCompany, onClearDirectLogin, themeSettings, loginError }) => {
  const [view, setView] = useState<'select' | 'login' | 'recover' | 'request'>('select');
  const [portalType, setPortalType] = useState<'company' | 'superadmin' | null>(null);
  
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);

  const [password, setPassword] = useState('');
  const [companyId, setCompanyId] = useState<string>(companies[0]?.id.toString() || '');
  
  // Sync companyId when companies load if it's currently empty
  useEffect(() => {
      if (!companyId && companies.length > 0) {
          setCompanyId(companies[0].id.toString());
      }
  }, [companies, companyId]);

  const [companySearch, setCompanySearch] = useState('');
  const [isSearchingCompany, setIsSearchingCompany] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryEmailError, setRecoveryEmailError] = useState('');
  const [recoveryMessage, setRecoveryMessage] = useState('');
  
  const [requestData, setRequestData] = useState({
    companyName: '',
    cnpj: '',
    phone: '',
    address: '',
    responsibleName: '',
    responsibleCpf: '',
    responsibleEmail: '',
  });
  const [requestEmailError, setRequestEmailError] = useState('');
  const [requestMessage, setRequestMessage] = useState('');
  
  const [showContent, setShowContent] = useState(false);

  const validateEmailFormat = (email: string) => {
    const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return re.test(email);
  };

  useEffect(() => {
    if (directLoginCompany) {
        setView('login');
        setPortalType('company');
        setCompanyId(directLoginCompany.id.toString());
    } else {
        setView('select');
        setPortalType(null);
    }
  }, [directLoginCompany]);

  useEffect(() => {
    const timer = setTimeout(() => setShowContent(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const switchView = (newView: typeof view) => {
    setShowContent(false);
    setTimeout(() => {
      setView(newView);
      setError('');
      setRecoveryMessage('');
      setRequestMessage('');
      setEmailError('');
      setRecoveryEmailError('');
      setRequestEmailError('');
      setEmailTouched(false);
      setShowContent(true);
    }, 300);
  };

  const handleSelectPortal = (type: 'company' | 'superadmin') => {
    setPortalType(type);
    switchView('login');
  };

  const handleBackToSelect = () => {
    onClearDirectLogin();
    setPortalType(null);
    switchView('select');
  };

  // Login Email Logic
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setEmail(val);
    setEmailTouched(true);
    if (val && !validateEmailFormat(val)) {
        setEmailError('Por favor, insira um e-mail válido.');
    } else {
        setEmailError('');
    }
  };

  // Recovery Email Logic
  const handleRecoveryEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setRecoveryEmail(val);
    if (val && !validateEmailFormat(val)) {
        setRecoveryEmailError('Formato de e-mail inválido.');
    } else {
        setRecoveryEmailError('');
    }
  };

  // Request Email Logic
  const handleRequestEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setRequestData(prev => ({ ...prev, responsibleEmail: val }));
    if (val && !validateEmailFormat(val)) {
        setRequestEmailError('O e-mail do responsável é inválido.');
    } else {
        setRequestEmailError('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailError || !validateEmailFormat(email)) {
        setEmailError('Verifique o e-mail antes de entrar.');
        return;
    }

    setError('');
    onLogin(email, password, portalType === 'company' ? (companyId ? Number(companyId) : undefined) : undefined);
  };
  
  const handleRecoverPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (recoveryEmailError || !validateEmailFormat(recoveryEmail)) return;
    setRecoveryMessage(`Se uma conta existir para ${recoveryEmail}, um e-mail de recuperação foi enviado.`);
    setError('');
  }
  
  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (requestEmailError || !validateEmailFormat(requestData.responsibleEmail)) return;
    setError('');
    const success = onCompanyRequest(requestData);
    if (success) {
      setRequestMessage('Sua solicitação foi enviada com sucesso! Nossa equipe entrará em contato em breve.');
      setRequestData({
        companyName: '', cnpj: '', phone: '', address: '',
        responsibleName: '', responsibleCpf: '', responsibleEmail: '',
      });
    } else {
      setError('Ocorreu um erro ao enviar sua solicitação. Tente novamente mais tarde.');
    }
  };
  
  const handleRequestChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRequestData({ ...requestData, [e.target.name]: e.target.value });
  };


  const handleDemoLogin = (portal: 'company' | 'superadmin', demoEmail: string, demoPass: string, demoCompanyId?: number) => {
    if (portal !== portalType) {
        setPortalType(portal);
    }
    setEmail(demoEmail);
    setEmailError('');
    setEmailTouched(true);
    setPassword(demoPass);
    if (demoCompanyId) setCompanyId(demoCompanyId.toString());
    
    setTimeout(() => {
        onLogin(demoEmail, demoPass, demoCompanyId);
    }, 100);
  }

  const WebSegurosLogo = () => (
     <div className="flex items-center justify-center space-x-3 mb-8 h-12">
        {themeSettings.logoUrl ? (
            <img src={themeSettings.logoUrl} alt="WebcelSeguros Logo" className="h-full max-w-full object-contain" />
        ) : (
          <>
            <svg className="h-12 w-12" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
                <title>WebcelSeguros Logo</title>
                <defs>
                    <linearGradient id="shield-gradient-login" x1="0.5" y1="0" x2="0.5" y2="1">
                        <stop offset="0%" stopColor="#3B82F6"/>
                        <stop offset="100%" stopColor="#1D4ED8"/>
                    </linearGradient>
                </defs>
                <path d="M22 4L4 10V24C4 33.94 12.18 41.37 22 44C31.82 41.37 40 33.94 40 24V10L22 4Z" fill="url(#shield-gradient-login)"/>
                <path d="M20 16V23H13V25H20V32H24V25H31V23H24V16H20Z" fill="white"/>
            </svg>
            <span className="font-bold text-3xl tracking-tight text-white">WebcelSeguros</span>
          </>
        )}
     </div>
  );

  const filteredCompanies = companies.filter(c => {
    const search = companySearch.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    if (!search) return true;
    const companyNameClean = c.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return companyNameClean.includes(search) || 
           c.id.toString().includes(search) ||
           (c.cnpj && c.cnpj.replace(/\D/g, '').includes(search.replace(/\D/g, '')));
  });

  // Handle Enter key in company search
  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && filteredCompanies.length > 0) {
      const topResult = filteredCompanies[0];
      setCompanyId(String(topResult.id));
      setCompanySearch(topResult.name);
      setIsSearchingCompany(false);
      handleSelectPortal('company');
    }
  };

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        const target = event.target as HTMLElement;
        if (!target.closest('.search-container')) {
            setIsSearchingCompany(false);
        }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const renderSelectPortal = () => (
    <>
      <WebSegurosLogo />
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-white tracking-tight">Portal de Acesso</h1>
        <p className="text-blue-200">Encontre sua empresa e acesse a plataforma.</p>
      </div>

      {loginError && (
        <div className="mb-6 p-3 bg-red-500/20 border border-red-500/50 rounded-lg flex items-start gap-3 animate-shake">
          <ExclamationCircleIcon className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <p className="text-sm text-red-200">{loginError}</p>
        </div>
      )}

      {/* Quick Demo Logins */}
      <div className="mb-8">
          <div className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm">
            <p className="text-center text-[10px] font-bold text-blue-400 uppercase tracking-[0.2em] mb-4">Acesso Rápido para Demonstração</p>
            
            <div className="grid grid-cols-2 gap-3 mb-4">
                {/* Fixed Demo: Seguro Total */}
                <button 
                  onClick={() => handleDemoLogin('company', 'admin@segurototal.com', 'admin', 1)} 
                  className="flex flex-col items-center justify-center p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 transition-all group"
                >
                  <span className="text-amber-500 font-bold text-xs">Admin Empresa</span>
                  <span className="text-[10px] text-amber-500/60 mt-0.5 group-hover:text-amber-500/80 transition-colors">Seguro Total</span>
                </button>
                <button 
                  onClick={() => handleDemoLogin('company', 'beatriz.c@segurototal.com', 'broker', 1)} 
                  className="flex flex-col items-center justify-center p-3 rounded-lg bg-blue-500/10 border border-blue-500/30 hover:bg-blue-500/20 transition-all group"
                >
                  <span className="text-blue-400 font-bold text-xs">Corretor</span>
                  <span className="text-[10px] text-blue-400/60 mt-0.5 group-hover:text-blue-400/80 transition-colors">Seguro Total</span>
                </button>
                <button 
                  onClick={() => handleDemoLogin('company', 'ana.s@email.com', 'client', 1)} 
                  className="flex flex-col items-center justify-center p-3 rounded-lg bg-green-500/10 border border-green-500/30 hover:bg-green-500/20 transition-all group"
                >
                  <span className="text-green-400 font-bold text-xs">Cliente</span>
                  <span className="text-[10px] text-green-400/60 mt-0.5 group-hover:text-green-400/80 transition-colors">Seguro Total</span>
                </button>
                <button 
                  onClick={() => handleDemoLogin('superadmin', 'superadmin@webcelseguros.com', 'super')} 
                  className="flex flex-col items-center justify-center p-3 rounded-lg bg-purple-500/10 border border-purple-500/30 hover:bg-purple-500/20 transition-all group"
                >
                  <span className="text-purple-400 font-bold text-xs">Super Admin</span>
                  <span className="text-[10px] text-purple-400/60 mt-0.5 group-hover:text-purple-400/80 transition-colors">Gestão Global</span>
                </button>
            </div>

            {/* Dynamic Links for New Companies */}
            {companies.filter(c => c.id !== 1).length > 0 && (
                <div className="pt-4 border-t border-white/10">
                    <p className="text-[9px] font-bold text-gray-400 uppercase mb-3 text-center">Acesso Direto: Novas Empresas</p>
                    <div className="flex flex-wrap gap-2 justify-center">
                        {companies.filter(c => c.id !== 1).map(comp => (
                            <button
                                key={`quick-link-${comp.id}`}
                                onClick={() => {
                                    setCompanyId(String(comp.id));
                                    setCompanySearch(comp.name);
                                    handleSelectPortal('company');
                                }}
                                className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-[11px] text-blue-300 hover:bg-blue-500/10 hover:border-blue-500/30 transition-all"
                            >
                                {comp.name}
                            </button>
                        ))}
                    </div>
                </div>
            )}
          </div>
      </div>

      <div className="space-y-6">
        <div className="p-6 bg-white/5 border border-white/10 rounded-2xl shadow-xl backdrop-blur-sm">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center">
            <BuildingOffice2Icon className="w-5 h-5 mr-2 text-blue-400" />
            Portal da Empresa
          </h2>
          <div className="space-y-4">
            <div className="relative search-container">
                <input 
                  type="text"
                  placeholder="Pesquisar empresa pelo nome ou ID..."
                  value={companySearch}
                  onChange={(e) => {
                    setCompanySearch(e.target.value);
                    setIsSearchingCompany(true);
                  }}
                  onFocus={() => setIsSearchingCompany(true)}
                  onKeyDown={handleSearchKeyDown}
                  className="w-full pl-4 pr-10 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                   <MagnifyingGlassCircleIcon className={`w-6 h-6 transition-colors ${companySearch ? 'text-blue-400' : 'text-gray-500'}`} />
                </div>
                
                {isSearchingCompany && companySearch && (
                  <div className="absolute z-50 left-0 right-0 mt-2 p-2 bg-gray-800 border border-white/10 rounded-xl shadow-2xl max-h-60 overflow-y-auto custom-scrollbar animate-in fade-in zoom-in duration-200">
                    {filteredCompanies.length > 0 ? (
                        filteredCompanies.map(c => (
                            <button 
                                key={c.id}
                                onClick={() => {
                                    setCompanyId(String(c.id));
                                    setCompanySearch(c.name);
                                    setIsSearchingCompany(false);
                                    handleSelectPortal('company');
                                }}
                                className="w-full text-left px-4 py-3 hover:bg-white/10 rounded-lg text-white transition-colors flex items-center justify-between group border-b border-white/5 last:border-0"
                            >
                                <div className="flex flex-col">
                                    <span className="font-medium text-sm">{c.name}</span>
                                    <span className="text-[10px] text-gray-500 group-hover:text-blue-300">ID: {c.id}</span>
                                </div>
                                <span className="text-xs font-bold text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity">Selecionar</span>
                            </button>
                        ))
                    ) : (
                        <div className="p-4 text-center text-gray-400 text-sm">
                            Nenhuma empresa encontrada para "{companySearch}"
                        </div>
                    )}
                  </div>
                )}
            </div>
            
            <div className="relative">
                <select 
                  value={companyId} 
                  onChange={(e) => setCompanyId(e.target.value)}
                  className="w-full pl-4 pr-10 py-3 bg-white/10 border border-white/20 rounded-xl text-white appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                >
                  <option value="" disabled className="bg-gray-800">Ou selecione na lista...</option>
                  {companies.map(c => <option key={c.id} value={c.id} className="bg-gray-800">{c.name}</option>)}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-400">
                    <ChevronUpDownIcon className="h-5 w-5" aria-hidden="true" />
                </div>
            </div>

            <button 
              onClick={() => handleSelectPortal('company')}
              className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white rounded-xl font-bold text-lg transition-all shadow-lg shadow-blue-600/30 flex items-center justify-center group"
            >
              Acessar Empresa
              <ArrowRightIcon className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        <button
          onClick={() => handleSelectPortal('superadmin')}
          className="group w-full text-left p-4 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-all flex items-center"
        >
          <div className="p-3 bg-gray-500/20 rounded-xl border border-white/10">
            <UserCircleIcon className="w-6 h-6 text-white" />
          </div>
          <div className="ml-4 flex-1">
            <h3 className="font-semibold text-white">Administrador da Plataforma</h3>
            <p className="text-sm text-blue-200/40">Acesso exclusivo para equipe WebcelSeguros.</p>
          </div>
          <ArrowRightIcon className="w-5 h-5 text-white/20 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

       <div className="mt-8 pt-8 border-t border-white/10">
            <div className="bg-gradient-to-br from-green-600/40 to-emerald-600/10 p-6 rounded-2xl border border-green-500/40 text-center relative overflow-hidden group shadow-2xl shadow-green-900/20">
                <div className="absolute top-0 right-0 -mt-4 -mr-4 bg-green-500/20 w-16 h-16 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500"></div>
                <h3 className="text-xl font-bold text-white mb-2">Sua Corretora na WebcelSeguros!</h3>
                <p className="text-green-100/70 text-sm mb-4">A melhor tecnologia para gestão de seguros e clientes.</p>
                <button
                  onClick={() => switchView('request')}
                  className="w-full inline-flex items-center justify-center px-8 py-3 bg-green-500 hover:bg-green-400 text-white rounded-xl text-lg font-bold transition-all shadow-lg animate-pulse hover:animate-none"
                >
                    SEJA UM PARCEIRO
                    <ShieldCheckIcon className="w-6 h-6 ml-2" />
                </button>
            </div>
       </div>

        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-white/10"></div>
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="px-4 bg-gray-900 text-gray-500 font-medium">Ou continue com</span>
          </div>
        </div>

        <div>
          <button 
            type="button"
            onClick={onGoogleLogin}
            className="w-full flex items-center justify-center py-3 px-4 bg-white/5 border border-white/10 rounded-lg text-sm font-semibold text-white hover:bg-white/10 transition-all"
          >
            <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Entrar com conta Google
          </button>
        </div>
        
        <div className="mt-8 pt-6 border-t border-white/10 text-center">
            <button
                type="button"
                onClick={onClearDirectLogin}
                className="text-xs text-blue-300/40 hover:text-white transition-colors uppercase tracking-widest font-bold flex items-center justify-center w-full gap-2"
            >
                <ArrowLeftIcon className="w-3 h-3"/> Voltar ao Início
            </button>
        </div>
    </>
  );

  const renderLoginForm = () => (
    <>
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold text-white">
          {directLoginCompany ? `Bem-vindo à ${directLoginCompany.name}` : portalType === 'company' ? 'Login da Empresa' : 'Login Super Admin'}
        </h1>
        <p className="text-blue-200 mt-1">
          {directLoginCompany ? 'Acesse com suas credenciais.' : portalType === 'company' ? 'Selecione sua empresa e acesse.' : 'Acesso restrito.'}
        </p>
      </div>
      <form onSubmit={handleSubmit} className={`space-y-4 ${shake ? 'animate-shake' : ''}`}>
        {portalType === 'company' && (
          <div>
            <label htmlFor="company" className="sr-only">Empresa</label>
            <div className="relative">
              <BuildingOffice2Icon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              {directLoginCompany ? (
                 <input 
                    type="text" 
                    id="company" 
                    value={directLoginCompany.name} 
                    disabled 
                    className="w-full pl-10 pr-4 py-2.5 bg-white/20 border border-white/30 rounded-lg text-white placeholder-gray-400 cursor-not-allowed"
                 />
              ) : (
                <>
                  <select
                    id="company" name="company" value={companyId} onChange={(e) => setCompanyId(e.target.value)} required
                    className="w-full pl-10 pr-10 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-light)] appearance-none"
                  >
                    {companies.map(c => <option key={c.id} value={c.id} className="bg-gray-800">{c.name}</option>)}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-400">
                    <ChevronUpDownIcon className="h-5 w-5" aria-hidden="true" />
                  </div>
                </>
              )}
            </div>
          </div>
        )}
        <div>
          <label htmlFor="email" className="sr-only">E-mail</label>
          <div className="relative">
            <EnvelopeIcon className={`h-5 w-5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
                emailError ? 'text-red-400' : (email && !emailError ? 'text-green-400' : 'text-gray-400')
            }`} />
            <input 
                type="email" 
                id="email" 
                value={email} 
                onChange={handleEmailChange} 
                required 
                placeholder="E-mail"
                className={`w-full pl-10 pr-10 py-2.5 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all ${
                    emailError 
                    ? 'bg-red-500/10 border border-red-500 focus:ring-red-500' 
                    : (email && !emailError ? 'bg-green-500/5 border border-green-500 focus:ring-green-500' : 'bg-white/10 border border-white/20 focus:ring-[var(--color-primary-light)]')
                }`} 
            />
            {email && !emailError && (
                <CheckCircleIcon className="h-5 w-5 text-green-400 absolute right-3 top-1/2 -translate-y-1/2 animate-fade-in-up" />
            )}
            {emailError && (
                <ExclamationCircleIcon className="h-5 w-5 text-red-400 absolute right-3 top-1/2 -translate-y-1/2 animate-fade-in-up" />
            )}
          </div>
          <div className={`overflow-hidden transition-all duration-300 ${emailError ? 'max-h-10 mt-1 opacity-100' : 'max-h-0 opacity-0'}`}>
            <p className="text-xs text-red-300 ml-2">{emailError}</p>
          </div>
        </div>
        <div>
          <label htmlFor="password" className="sr-only">Senha</label>
          <div className="relative">
            <KeyIcon className={`h-5 w-5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none ${error ? 'text-red-300' : 'text-gray-400'}`} />
            <input 
                type="password" 
                id="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
                placeholder="Senha"
                className={`w-full pl-10 pr-4 py-2.5 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-colors ${
                    error 
                    ? 'bg-red-500/10 border border-red-500 focus:ring-red-500' 
                    : 'bg-white/10 border border-white/20 focus:ring-[var(--color-primary-light)]'
                }`} 
            />
          </div>
        </div>
        <div className="text-right">
            <button type="button" onClick={() => switchView('recover')} className="text-sm text-[var(--color-primary-light)] hover:text-white hover:underline">
                Esqueceu sua senha?
            </button>
        </div>

        {loginError && <p className="text-sm text-red-300 text-center animate-pulse font-medium bg-red-900/20 py-2 rounded mb-2">{loginError}</p>}
        {error && <p className="text-sm text-red-300 text-center animate-pulse font-medium bg-red-900/20 py-1 rounded">{error}</p>}

        <div>
          <button 
            type="submit" 
            disabled={!!emailError || !email}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--color-primary)] dark:focus:ring-offset-gray-800 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
          >
            Entrar
          </button>
        </div>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-white/20"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-transparent text-blue-200">Ou continue com</span>
          </div>
        </div>

        <div>
          <button 
            type="button"
            onClick={onGoogleLogin}
            className="w-full flex items-center justify-center py-2.5 px-4 bg-white/10 border border-white/20 rounded-lg text-sm font-semibold text-white hover:bg-white/20 transition-all transform hover:scale-105"
          >
            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Google
          </button>
        </div>
        <div className="mt-4 text-center">
            <button type="button" onClick={handleBackToSelect} className="text-sm text-[var(--color-primary-light)] hover:text-white flex items-center justify-center w-full gap-2">
                <ArrowLeftIcon className="w-4 h-4"/> 
                {directLoginCompany ? 'Acessar portal principal' : 'Voltar para seleção de portal'}
            </button>
        </div>
      </form>
    </>
  );
  
  const renderRecoverPassword = () => (
    <>
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold text-white">Recuperar Senha</h1>
        <p className="text-blue-200 mt-1">
          Insira seu e-mail para receber as instruções.
        </p>
      </div>
      <form onSubmit={handleRecoverPassword} className="space-y-4">
        <div>
          <label htmlFor="recovery-email" className="sr-only">E-mail</label>
          <div className="relative">
            <EnvelopeIcon className={`h-5 w-5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
                recoveryEmailError ? 'text-red-400' : (recoveryEmail && !recoveryEmailError ? 'text-green-400' : 'text-gray-400')
            }`} />
            <input 
                type="email" 
                id="recovery-email" 
                value={recoveryEmail} 
                onChange={handleRecoveryEmailChange} 
                required 
                placeholder="Seu e-mail de cadastro"
                className={`w-full pl-10 pr-10 py-2.5 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all ${
                    recoveryEmailError 
                    ? 'bg-red-500/10 border border-red-500 focus:ring-red-500' 
                    : (recoveryEmail && !recoveryEmailError ? 'bg-green-500/5 border border-green-500 focus:ring-green-500' : 'bg-white/10 border border-white/20 focus:ring-[var(--color-primary-light)]')
                }`} 
            />
            {recoveryEmail && !recoveryEmailError && (
                <CheckCircleIcon className="h-5 w-5 text-green-400 absolute right-3 top-1/2 -translate-y-1/2 animate-fade-in-up" />
            )}
          </div>
          {recoveryEmailError && <p className="text-xs text-red-300 mt-1 ml-2">{recoveryEmailError}</p>}
        </div>
        
        {recoveryMessage && <p className="text-sm text-green-300 text-center">{recoveryMessage}</p>}
        {error && <p className="text-sm text-red-300 text-center animate-pulse">{error}</p>}

        <div>
          <button 
            type="submit" 
            disabled={!!recoveryEmailError || !recoveryEmail}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--color-primary)] dark:focus:ring-offset-gray-800 transition-all transform hover:scale-105 disabled:opacity-50 disabled:scale-100"
          >
            Enviar Link de Recuperação
          </button>
        </div>
        <div className="mt-4 text-center">
            <button type="button" onClick={() => switchView('login')} className="text-sm text-[var(--color-primary-light)] hover:text-white flex items-center justify-center w-full gap-2">
                <ArrowLeftIcon className="w-4 h-4"/> Voltar para o login
            </button>
        </div>
      </form>
    </>
  );
  
  const renderRequestForm = () => (
    <>
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold text-white">Solicitação de Cadastro</h1>
        <p className="text-blue-200 mt-1">Preencha os dados da sua empresa para análise.</p>
      </div>
      {requestMessage ? (
         <div className="text-center p-4 bg-green-500/20 text-green-200 rounded-lg">
           <p>{requestMessage}</p>
         </div>
      ) : (
      <form onSubmit={handleRequestSubmit} className="space-y-3">
        <h3 className="text-lg font-semibold text-white border-b border-white/20 pb-2">Dados da Empresa</h3>
         <div className="relative"><BuildingOffice2Icon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"/><input name="companyName" value={requestData.companyName} onChange={handleRequestChange} placeholder="Nome da Empresa" required className="input-glass"/></div>
         <div className="relative"><IdentificationIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"/><input name="cnpj" value={requestData.cnpj} onChange={handleRequestChange} placeholder="CNPJ" required className="input-glass"/></div>
         <div className="relative"><PhoneIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"/><input name="phone" value={requestData.phone} onChange={handleRequestChange} placeholder="Telefone" required className="input-glass"/></div>
         <div className="relative"><MapPinIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"/><input name="address" value={requestData.address} onChange={handleRequestChange} placeholder="Endereço Completo" required className="input-glass"/></div>
         
         <h3 className="text-lg font-semibold text-white border-b border-white/20 pb-2 pt-2">Dados do Responsável</h3>
         <div className="relative"><UserCircleIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"/><input name="responsibleName" value={requestData.responsibleName} onChange={handleRequestChange} placeholder="Nome do Responsável" required className="input-glass"/></div>
         <div className="relative"><IdentificationIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"/><input name="responsibleCpf" value={requestData.responsibleCpf} onChange={handleRequestChange} placeholder="CPF do Responsável" required className="input-glass"/></div>
         
         <div className="relative">
            <EnvelopeIcon className={`h-5 w-5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
                requestEmailError ? 'text-red-400' : (requestData.responsibleEmail && !requestEmailError ? 'text-green-400' : 'text-gray-400')
            }`} />
            <input 
                type="email" 
                name="responsibleEmail" 
                value={requestData.responsibleEmail} 
                onChange={handleRequestEmailChange} 
                placeholder="E-mail do Responsável (será o login)" 
                required 
                className={`input-glass pl-10 pr-10 ${
                    requestEmailError 
                    ? 'border-red-500 focus:ring-red-500' 
                    : (requestData.responsibleEmail && !requestEmailError ? 'border-green-500 focus:ring-green-500' : '')
                }`}
            />
            {requestData.responsibleEmail && !requestEmailError && (
                <CheckCircleIcon className="h-5 w-5 text-green-400 absolute right-3 top-1/2 -translate-y-1/2 animate-fade-in-up" />
            )}
         </div>
         {requestEmailError && <p className="text-xs text-red-300 ml-2">{requestEmailError}</p>}

        {error && <p className="text-sm text-red-300 text-center animate-pulse">{error}</p>}
        <div><button type="submit" disabled={!!requestEmailError || !requestData.responsibleEmail} className="w-full btn-primary mt-2 disabled:opacity-50 disabled:scale-100">Enviar Solicitação</button></div>
      </form>
      )}
       <div className="mt-4 text-center">
            <button type="button" onClick={handleBackToSelect} className="text-sm text-[var(--color-primary-light)] hover:text-white flex items-center justify-center w-full gap-2">
                <ArrowLeftIcon className="w-4 h-4"/> Voltar
            </button>
        </div>
    </>
  );

  const getStatusColor = () => {
      switch(APP_DATA_SOURCE) {
          case 'firebase': return 'bg-green-500 animate-pulse';
          case 'mysql': return 'bg-blue-500';
          default: return 'bg-yellow-500';
      }
  };

  const getStatusIcon = () => {
      switch(APP_DATA_SOURCE) {
          case 'firebase': return <CloudIcon className="h-3 w-3" />;
          case 'mysql': return <CircleStackIcon className="h-3 w-3" />;
          default: return <ServerIcon className="h-3 w-3" />;
      }
  };


  return (
    <div className="w-full flex flex-col items-center justify-center p-4">
        <style>{`
            .input-glass {
                width: 100%;
                padding-left: 2.5rem;
                padding-right: 1rem;
                padding-top: 0.625rem;
                padding-bottom: 0.625rem;
                background-color: rgba(255, 255, 255, 0.1);
                border: 1px solid rgba(255, 255, 255, 0.2);
                border-radius: 0.5rem;
                color: white;
                placeholder-color: #9CA3AF;
                transition: all 0.2s;
            }
            .input-glass:focus {
                outline: none;
                box-shadow: 0 0 0 2px #60A5FA;
                background-color: rgba(255, 255, 255, 0.15);
            }
            .btn-primary {
                display: flex;
                width: 100%;
                justify-content: center;
                padding: 0.75rem 1rem;
                border: 1px solid transparent;
                border-radius: 0.5rem;
                box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
                font-size: 0.875rem;
                font-weight: 600;
                color: white;
                background-color: #2563EB;
                transition: all 0.2s;
            }
            .btn-primary:hover {
                background-color: #1D4ED8;
                transform: scale(1.05);
            }
            @keyframes shake {
              0%, 100% { transform: translateX(0); }
              10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
              20%, 40%, 60%, 80% { transform: translateX(5px); }
            }
            .animate-shake {
              animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both;
            }
        `}</style>
      <div
        className={`w-full max-w-lg bg-black/20 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/10 p-8 transition-all duration-300 ease-in-out ${showContent ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
      >
        {view === 'select' && renderSelectPortal()}
        {view === 'login' && renderLoginForm()}
        {view === 'recover' && renderRecoverPassword()}
        {view === 'request' && renderRequestForm()}
      </div>
      
      {view === 'login' && portalType === 'company' && (
        <LoginBannerDisplay 
            loginBanners={loginBanners}
            companies={companies}
            selectedCompanyId={companyId}
        />
      )}

      {/* Data Source Status Indicator */}
      <div className="fixed bottom-4 right-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/30 backdrop-blur-md border border-white/10 text-xs text-white shadow-lg z-50">
         <div className={`w-2 h-2 rounded-full ${getStatusColor()}`}></div>
         <div className="flex items-center gap-1">
            {getStatusIcon()}
            <span>{getDataSourceLabel()}</span>
         </div>
      </div>
    </div>
  );
};

export default LoginScreen;