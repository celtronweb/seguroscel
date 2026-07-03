import React from 'react';
import { SiteContent } from '../../types';
import { ChevronUpIcon, ChevronDownIcon } from '@heroicons/react/24/outline';

interface PublicFooterProps {
  siteContent: SiteContent;
  className?: string;
  isMinimized?: boolean;
  onToggleMinimize?: () => void;
  onPublicNavigate?: (page: string | null) => void;
}

const PublicFooter: React.FC<PublicFooterProps> = ({ siteContent, className, isMinimized, onToggleMinimize, onPublicNavigate }) => {
  
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, url: string) => {
      // More robust check for internal links
      if (onPublicNavigate) {
          let page = '';
          if (url.includes('?page=')) {
              page = url.split('page=')[1];
          } else if (url.includes('terms')) {
              page = 'terms';
          } else if (url.includes('privacy')) {
              page = 'privacy';
          } else if (url.includes('careers')) {
              page = 'careers';
          }

          if (page) {
              e.preventDefault();
              onPublicNavigate(page);
          }
      }
  };

  return (
    <footer id="footer" className={`bg-gray-800 text-gray-300 dark:bg-black relative ${className || ''} ${isMinimized ? 'pt-4' : ''}`}>
      {onToggleMinimize && (
        <button
          onClick={onToggleMinimize}
          className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 bg-gray-700 dark:bg-gray-600 rounded-full flex items-center justify-center text-gray-300 hover:bg-gray-600 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-white z-10"
          aria-label={isMinimized ? "Maximizar rodapé" : "Minimizar rodapé"}
        >
          {isMinimized ? <ChevronUpIcon className="h-5 w-5" /> : <ChevronDownIcon className="h-5 w-5" />}
        </button>
      )}

      <div className={`grid transition-[grid-template-rows] duration-500 ease-in-out ${isMinimized ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]'}`}>
        <div className="overflow-hidden">
          <div className="container mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              
              <div className="md:col-span-4" id="about-us">
                <h3 className="text-lg font-semibold text-white mb-4">Quem Somos</h3>
                <p className="text-sm leading-relaxed">{siteContent.aboutUs}</p>
              </div>

              <div className="md:col-span-1"></div>

              <div className="md:col-span-3" id="useful-links">
                <h3 className="text-lg font-semibold text-white mb-4">Links Úteis</h3>
                <ul className="space-y-2">
                  {siteContent.usefulLinks?.map(link => (
                    <li key={link.id}>
                      <a 
                        href={link.url} 
                        onClick={(e) => handleLinkClick(e, link.url)}
                        className="text-sm hover:text-[var(--color-primary-light)] hover:underline transition-colors"
                      >
                          {link.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="md:col-span-4" id="contact">
                <h3 className="text-lg font-semibold text-white mb-4">Contato</h3>
                <ul className="space-y-3 text-sm">
                  <li className="flex items-start">
                    <span className="mt-1 mr-3 text-[var(--color-primary-light)]">📧</span>
                    <a href={`mailto:${siteContent.contactEmail}`} className="hover:text-[var(--color-primary-light)]">{siteContent.contactEmail}</a>
                  </li>
                  <li className="flex items-start">
                    <span className="mt-1 mr-3 text-[var(--color-primary-light)]">📞</span>
                    <a href={`tel:${siteContent.contactPhone.replace(/\s/g, '')}`} className="hover:text-[var(--color-primary-light)]">{siteContent.contactPhone}</a>
                  </li>
                  <li className="flex items-start">
                    <span className="mt-1 mr-3 text-[var(--color-primary-light)]">📍</span>
                    <span>{siteContent.contactAddress}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={`container mx-auto px-4 sm:px-6 ${isMinimized ? 'py-4' : 'py-6 sm:py-8'} mt-8 sm:mt-12 border-t border-gray-700 flex flex-col sm:flex-row justify-between items-center`}>
        <p className="text-xs sm:text-sm text-gray-400 text-center sm:text-left">&copy; {new Date().getFullYear()} WebcelSeguros. Todos os direitos reservados.</p>
        <div className="flex space-x-4 mt-4 sm:mt-0">
          {siteContent.socials && (
            <>
              <a href={siteContent.socials.twitter} aria-label="Twitter" className="hover:text-white transition-colors">
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24"><path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.71v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84"/></svg>
              </a>
              <a href={siteContent.socials.linkedin} aria-label="LinkedIn" className="hover:text-white transition-colors">
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
              </a>
              <a href={siteContent.socials.facebook} aria-label="Facebook" className="hover:text-white transition-colors">
                 <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
              </a>
            </>
          )}
        </div>
      </div>
    </footer>
  );
};

export default PublicFooter;