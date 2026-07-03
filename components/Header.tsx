import React, { useState, useEffect, useRef } from 'react';
// FIX: Import TranslationSet from types.ts to break circular dependency.
import { User, AdminNotification, TranslationSet } from '../types';
import { Bars3Icon, BellIcon, ChevronDownIcon, ArrowRightOnRectangleIcon, SunIcon, MoonIcon, LanguageIcon, CloudIcon, ServerIcon, CircleStackIcon, ArrowPathIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';
import Clock from './Clock';
import { APP_DATA_SOURCE, getDataSourceLabel } from '../config';

interface HeaderProps {
  user: User;
  companyName?: string;
  activeView?: string;
  onLogout: () => void;
  toggleSidebar: () => void;
  onOpenProfile: () => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  notifications?: AdminNotification[];
  onMarkNotificationsRead?: () => void;
  onNavigate?: (view: string) => void;
  locale: string;
  setLocale: (locale: string) => void;
  // FIX: Use TranslationSet type for translations object.
  t: TranslationSet;
}

const Header: React.FC<HeaderProps> = ({ user, companyName, activeView, onLogout, toggleSidebar, onOpenProfile, darkMode, toggleDarkMode, notifications = [], onMarkNotificationsRead, onNavigate, locale, setLocale, t }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationDropdownOpen, setNotificationDropdownOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [syncMessage, setSyncMessage] = useState('');
  const prevUnreadCount = useRef(0);
  
  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const handleSyncStatus = (e: any) => {
      const { status, message } = e.detail;
      setSyncStatus(status);
      if (message) setSyncMessage(message);
      
      if (status === 'saved') {
        setTimeout(() => setSyncStatus('idle'), 3000);
      }
    };

    window.addEventListener('sync-status', handleSyncStatus);
    return () => window.removeEventListener('sync-status', handleSyncStatus);
  }, []);

  useEffect(() => {
    // Trigger animation on mount
    const timer = setTimeout(() => setIsMounted(true), 50);
    return () => clearTimeout(timer);
  }, []);

  // Effect to handle notification sound and animation
  useEffect(() => {
      if (unreadCount > prevUnreadCount.current) {
          setIsAnimating(true);
          // Play a gentle beep sound
          const audio = new Audio("data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YU"); // Placeholder silent/short beep, replace with real base64 if needed or external URL
          // Simple beep using web audio API context would be better but keeping it simple:
          try {
             // Basic beep sound effect
             const context = new (window.AudioContext || (window as any).webkitAudioContext)();
             const oscillator = context.createOscillator();
             const gainNode = context.createGain();
             oscillator.connect(gainNode);
             gainNode.connect(context.destination);
             oscillator.type = 'sine';
             oscillator.frequency.value = 800;
             gainNode.gain.value = 0.1;
             oscillator.start();
             setTimeout(() => oscillator.stop(), 150);
          } catch (e) {
              console.warn("Audio context not supported");
          }

          setTimeout(() => setIsAnimating(false), 1000);
      }
      prevUnreadCount.current = unreadCount;
  }, [unreadCount]);

  const handleNotificationClick = (notification: AdminNotification) => {
    if (onNavigate && notification.linkTo) {
        onNavigate(notification.linkTo);
    }
    setNotificationDropdownOpen(false);
  }

  const getStatusIcon = () => {
      switch (APP_DATA_SOURCE) {
          case 'firebase': return <CloudIcon className="h-5 w-5 text-green-500" />;
          case 'mysql': return <CircleStackIcon className="h-5 w-5 text-blue-500" />;
          default: return <ServerIcon className="h-5 w-5 text-yellow-500" />;
      }
  }

  return (
    <header 
        className={`relative z-40 flex items-center justify-between h-20 px-6 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex-shrink-0 transition-all duration-700 ease-out transform ${isMounted ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}
    >
      <div className="flex items-center">
        <button onClick={toggleSidebar} className="text-gray-500 focus:outline-none lg:hidden">
          <Bars3Icon className="h-6 w-6" />
        </button>
        <div className="ml-4 lg:ml-0 flex items-center">
          {onNavigate && activeView !== 'Dashboard' && (
             <button 
                onClick={() => onNavigate('Dashboard')}
                className="mr-3 px-3 py-2 sm:py-1 bg-blue-600 sm:bg-blue-50 dark:bg-blue-600 sm:dark:bg-blue-900/30 text-white sm:text-blue-600 dark:text-white sm:dark:text-blue-400 font-bold sm:font-medium rounded-lg sm:rounded-md text-sm sm:text-xs hover:bg-blue-700 sm:hover:bg-blue-100 dark:hover:bg-blue-500 sm:dark:hover:bg-blue-800/40 transition-all flex items-center border border-blue-500 dark:border-blue-400 sm:border-blue-100 sm:dark:border-blue-800/30 shadow-md sm:shadow-sm active:scale-95"
                title="Voltar para Dashboard"
             >
                <ArrowPathIcon className="h-4 w-4 sm:h-3 sm:w-3 mr-2 sm:mr-1.5 transform rotate-180" />
                <span className="uppercase sm:normal-case tracking-wide sm:tracking-normal">Voltar</span>
             </button>
          )}
          <div>
            <h1 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">{activeView || t.dashboard}</h1>
            {companyName && <p className="text-sm text-gray-500 dark:text-gray-400">{companyName}</p>}
          </div>
        </div>
      </div>
      <div className="flex items-center space-x-2 sm:space-x-4">
        {/* Sync Status Indicator */}
        {syncStatus !== 'idle' && (
          <div className={`flex items-center px-3 py-1 rounded-full text-xs font-medium transition-all duration-300 ${
            syncStatus === 'saving' ? 'bg-blue-100 text-blue-700 animate-pulse' :
            syncStatus === 'saved' ? 'bg-green-100 text-green-700' :
            'bg-red-100 text-red-700'
          }`} title={syncMessage}>
            {syncStatus === 'saving' && <ArrowPathIcon className="h-3 w-3 mr-1 animate-spin" />}
            {syncStatus === 'saved' && <CheckCircleIcon className="h-3 w-3 mr-1" />}
            {syncStatus === 'error' && <XCircleIcon className="h-3 w-3 mr-1" />}
            {syncStatus === 'saving' ? 'Sincronizando...' : 
             syncStatus === 'saved' ? 'Salvo' : 'Erro ao salvar'}
          </div>
        )}

        {/* Connection Status Indicator */}
        <div className="hidden md:flex items-center px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-700" title={getDataSourceLabel()}>
            {getStatusIcon()}
        </div>

        <Clock locale={locale} />
        <button 
            onClick={toggleDarkMode} 
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 focus:outline-none rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            title={darkMode ? "Ativar Modo Claro" : "Ativar Modo Escuro"}
        >
            {darkMode ? <SunIcon className="h-6 w-6" /> : <MoonIcon className="h-6 w-6" />}
        </button>
        
        <div className="relative">
          <button onClick={() => setLangDropdownOpen(!langDropdownOpen)} className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 focus:outline-none rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors" title="Mudar Idioma">
            <LanguageIcon className="h-6 w-6" />
          </button>
          {langDropdownOpen && (
             <div className="absolute right-0 mt-2 w-36 bg-white dark:bg-gray-800 rounded-md shadow-xl z-50 border border-gray-100 dark:border-gray-700" onMouseLeave={() => setLangDropdownOpen(false)}>
                <button onClick={() => { setLocale('pt-BR'); setLangDropdownOpen(false); }} className="w-full text-left flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <span className="mr-2">🇧🇷</span> Português
                </button>
                 <button onClick={() => { setLocale('en-US'); setLangDropdownOpen(false); }} className="w-full text-left flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <span className="mr-2">🇺🇸</span> English
                </button>
             </div>
          )}
        </div>

        <div className="relative">
          <button 
            onClick={() => {
              setNotificationDropdownOpen(!notificationDropdownOpen);
              if (onMarkNotificationsRead) onMarkNotificationsRead();
            }}
            className="relative p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 focus:outline-none rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <BellIcon className={`h-6 w-6 ${isAnimating ? 'animate-bounce text-blue-500' : ''}`} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-red-100 transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>
          {notificationDropdownOpen && (
            <div
              className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-md shadow-xl z-50 border border-gray-100 dark:border-gray-700"
              onMouseLeave={() => setNotificationDropdownOpen(false)}
            >
              <div className="p-3 border-b border-gray-200 dark:border-gray-700">
                <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-100">Notificações</h4>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.length > 0 ? notifications.map(notification => (
                  <a
                    key={notification.id}
                    onClick={() => handleNotificationClick(notification)}
                    className="flex items-start p-3 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer border-b border-gray-100 dark:border-gray-700/50"
                  >
                    {!notification.read && <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 mr-3 flex-shrink-0" aria-label="Não lida"></div>}
                    <div className={notification.read ? 'ml-5' : ''}>
                        <p className="text-sm text-gray-700 dark:text-gray-200">{notification.message}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{new Date(notification.timestamp).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</p>
                    </div>
                  </a>
                )) : (
                  <p className="p-4 text-sm text-center text-gray-500 dark:text-gray-400">Nenhuma notificação.</p>
                )}
              </div>
            </div>
          )}
        </div>
        <div className="relative">
          <button onClick={() => setDropdownOpen(!dropdownOpen)} className="flex items-center focus:outline-none">
            <img className="h-10 w-10 rounded-full object-cover" src={user.avatar} alt="User avatar" />
            <div className="ml-3 hidden md:block text-left">
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">{user.name}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{user.role}</p>
            </div>
            <ChevronDownIcon className="ml-2 h-5 w-5 text-gray-500 hidden md:block" />
          </button>
          {dropdownOpen && (
            <div 
              className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-md shadow-xl z-50 py-1 border border-gray-100 dark:border-gray-700"
              onMouseLeave={() => setDropdownOpen(false)}
            >
              <button
                onClick={() => { onOpenProfile(); setDropdownOpen(false); }}
                className="w-full text-left block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                Perfil
              </button>
              <div className="border-t border-gray-200 dark:border-gray-700 my-1"></div>
              <button
                onClick={onLogout}
                className="w-full text-left flex items-center px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <ArrowRightOnRectangleIcon className="h-5 w-5 mr-2" />
                Sair
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;