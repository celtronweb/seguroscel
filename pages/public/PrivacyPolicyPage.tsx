import React from 'react';
import PublicHeader from '../../components/public/PublicHeader';
import PublicFooter from '../../components/public/PublicFooter';
// FIX: Changed import path for TranslationSet to resolve circular dependency and combined type imports.
import { SiteContent, ThemeSettings, TranslationSet } from '../../types';

interface PrivacyPolicyPageProps {
    siteContent: SiteContent;
    themeSettings: ThemeSettings;
    locale: string;
    setLocale: (locale: string) => void;
    t: TranslationSet;
    onPublicNavigate: (page: string | null) => void;
}

const PrivacyPolicyPage: React.FC<PrivacyPolicyPageProps> = ({ siteContent, themeSettings, locale, setLocale, t, onPublicNavigate }) => {
    return (
         <div className="min-h-screen flex flex-col bg-gray-100 dark:bg-gray-900">
            <PublicHeader locale={locale} setLocale={setLocale} t={t} themeSettings={themeSettings} onPublicNavigate={onPublicNavigate}/>
            <main className="flex-grow container mx-auto px-6 py-12">
                 <div className="bg-white dark:bg-gray-800 p-8 md:p-12 rounded-lg shadow-md animate-fade-in-up">
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white mb-6">Política de Privacidade</h1>
                    <div className="prose dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                        {siteContent.privacyPolicy}
                    </div>
                </div>
            </main>
            <PublicFooter siteContent={siteContent} onPublicNavigate={onPublicNavigate as any} />
        </div>
    );
};

export default PrivacyPolicyPage;