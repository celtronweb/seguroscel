import React, { useState } from 'react';
import { LanguageIcon, Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';
// FIX: Changed import path for TranslationSet to resolve circular dependency and combined type imports.
import { TranslationSet, ThemeSettings } from '../../types';

interface PublicHeaderProps {
  locale: string;
  setLocale: (locale: string) => void;
  t: TranslationSet;
  themeSettings: ThemeSettings;
  onPublicNavigate?: (page: string | null) => void;
}

const PublicHeader: React.FC<PublicHeaderProps> = ({ locale, setLocale, t, themeSettings, onPublicNavigate }) => {
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { name: t.aboutUs, href: '#about-us' },
    { name: t.careers, href: '?page=careers' },
    { name: t.contact, href: '#contact' },
  ];

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith('?page=')) {
        e.preventDefault();
        const page = href.split('=')[1];
        if (onPublicNavigate) {
            onPublicNavigate(page);
        }
    }
    setMobileMenuOpen(false);
  };
  
  const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (onPublicNavigate) {
          e.preventDefault();
          onPublicNavigate(null);
      }
  }
  
  return (
    <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md shadow-sm sticky top-0 z-40">
      <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-3 h-9">
          <a href="/" onClick={handleLogoClick} className="flex items-center space-x-3 h-full text-current no-underline">
            {themeSettings.logoUrl ? (
              <img src={themeSettings.logoUrl} alt="WebcelSeguros Logo" className="h-full object-contain" />
            ) : (
              <>
                <svg className="h-9 w-9" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <title>WebcelSeguros Logo Icon</title>
                    <defs>
                        <linearGradient id="shield-gradient-header" x1="0.5" y1="0" x2="0.5" y2="1">
                            <stop offset="0%" stopColor="#3B82F6"/>
                            <stop offset="100%" stopColor="#1D4ED8"/>
                        </linearGradient>
                    </defs>
                    <path d="M22 4L4 10V24C4 33.94 12.18 41.37 22 44C31.82 41.37 40 33.94 40 24V10L22 4Z" fill="url(#shield-gradient-header)"/>
                    <path d="M20 16V23H13V25H20V32H24V25H31V23H24V16H20Z" fill="white"/>
                </svg>
                <span className="font-bold text-xl tracking-tight text-gray-800 dark:text-white">WebcelSeguros</span>
              </>
            )}
          </a>
        </div>
        
        {/* Desktop Menu */}
        <div className="hidden md:flex items-center space-x-6">
          {navLinks.map(link => (
            <a 
                key={link.name} 
                href={link.href} 
                onClick={(e) => handleNavClick(e, link.href)}
                className="text-gray-600 dark:text-gray-300 hover:text-[var(--color-primary)] dark:hover:text-[var(--color-primary-light)] transition-colors"
            >
                {link.name}
            </a>
          ))}
        </div>

        <div className="flex items-center space-x-4">
            {/* Language Switcher */}
            <div className="relative hidden md:block">
              <button onClick={() => setLangDropdownOpen(!langDropdownOpen)} className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 focus:outline-none rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors" title="Mudar Idioma">
                <LanguageIcon className="h-6 w-6" />
              </button>
              {langDropdownOpen && (
                 <div className="absolute right-0 mt-2 w-36 bg-white dark:bg-gray-800 rounded-md shadow-xl z-20 border border-gray-100 dark:border-gray-700" onMouseLeave={() => setLangDropdownOpen(false)}>
                    <button onClick={() => { setLocale('pt-BR'); setLangDropdownOpen(false); }} className="w-full text-left flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">
                        <span className="mr-2">🇧🇷</span> Português
                    </button>
                     <button onClick={() => { setLocale('en-US'); setLangDropdownOpen(false); }} className="w-full text-left flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">
                        <span className="mr-2">🇺🇸</span> English
                    </button>
                 </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-gray-600 dark:text-gray-300 focus:outline-none">
                {mobileMenuOpen ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
              </button>
            </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white dark:bg-gray-800 py-4">
          {navLinks.map(link => (
            <a 
                key={link.name} 
                href={link.href} 
                onClick={(e) => handleNavClick(e, link.href)} 
                className="block px-6 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
                {link.name}
            </a>
          ))}
           <div className="px-6 py-2 mt-2 border-t border-gray-200 dark:border-gray-700">
             <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">Idioma</h4>
              <button onClick={() => { setLocale('pt-BR'); setMobileMenuOpen(false); }} className="w-full text-left flex items-center py-2 text-sm text-gray-700 dark:text-gray-200">
                  <span className="mr-2">🇧🇷</span> Português
              </button>
              <button onClick={() => { setLocale('en-US'); setMobileMenuOpen(false); }} className="w-full text-left flex items-center py-2 text-sm text-gray-700 dark:text-gray-200">
                  <span className="mr-2">🇺🇸</span> English
              </button>
           </div>
        </div>
      )}
    </header>
  );
};

export default PublicHeader;