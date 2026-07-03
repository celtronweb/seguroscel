import React, { useState, useEffect, useMemo } from 'react';
import { Company, LoginScreenBanner } from '../types';
import { ChevronLeftIcon, ChevronRightIcon, MegaphoneIcon, StarIcon, PresentationChartBarIcon, ArrowTopRightOnSquareIcon } from '@heroicons/react/24/outline';

interface LoginBannerDisplayProps {
  loginBanners: LoginScreenBanner[];
  companies: Company[];
  selectedCompanyId: string | null;
}

const getBannerIcon = (type: LoginScreenBanner['type']) => {
    switch(type) {
        case 'announcement': return <MegaphoneIcon className="h-6 w-6 text-blue-500" />;
        case 'sponsorship': return <StarIcon className="h-6 w-6 text-yellow-500" />;
        case 'advertisement': return <PresentationChartBarIcon className="h-6 w-6 text-green-500" />;
        default: return <MegaphoneIcon className="h-6 w-6 text-gray-500" />;
    }
}

const LoginBannerDisplay: React.FC<LoginBannerDisplayProps> = ({ loginBanners, companies, selectedCompanyId }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  
  const selectedCompany = companies.find(c => c.id.toString() === selectedCompanyId);
  const bannersEnabled = selectedCompany?.loginBannersEnabled || false;
  
  const activeBanners = useMemo(() => {
    if (!bannersEnabled) return [];
    
    // Show active global banners (!companyId) AND active banners for the selected company
    return loginBanners.filter(b => 
      b.isActive && (!b.companyId || b.companyId.toString() === selectedCompanyId)
    );
  }, [loginBanners, selectedCompanyId, bannersEnabled]);


  useEffect(() => {
    if (activeBanners.length > 1) {
        const timer = setInterval(() => {
            setCurrentIndex(prevIndex => (prevIndex + 1) % activeBanners.length);
        }, 7000); // Change banner every 7 seconds
        return () => clearInterval(timer);
    } else {
        setCurrentIndex(0);
    }
  }, [activeBanners]);

  if (!bannersEnabled || activeBanners.length === 0) {
    return null;
  }

  const currentBanner = activeBanners[currentIndex];
  
  const goToPrevious = () => {
      const isFirstSlide = currentIndex === 0;
      const newIndex = isFirstSlide ? activeBanners.length - 1 : currentIndex - 1;
      setCurrentIndex(newIndex);
  };

  const goToNext = () => {
      const isLastSlide = currentIndex === activeBanners.length - 1;
      const newIndex = isLastSlide ? 0 : currentIndex + 1;
      setCurrentIndex(newIndex);
  };

  const BannerContent: React.FC<{ banner: LoginScreenBanner }> = ({ banner }) => (
    <div className="w-full h-full flex flex-col md:flex-row items-stretch">
        {banner.imageUrl && (
            <div className="w-full md:w-1/3 h-40 md:h-auto flex-shrink-0">
                <img src={banner.imageUrl} alt={banner.title} className="w-full h-full object-cover"/>
            </div>
        )}
        <div className="p-6 flex flex-col justify-center">
            <div className="flex items-center mb-2">
                {getBannerIcon(banner.type)}
                <h3 className="ml-3 text-lg font-bold text-gray-800 dark:text-gray-100">{banner.title}</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">{banner.message}</p>
            {banner.linkUrl && (
                <a href={banner.linkUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline self-start">
                    Saiba Mais <ArrowTopRightOnSquareIcon className="h-4 w-4 ml-1"/>
                </a>
            )}
        </div>
    </div>
  );

  return (
    <div className="w-full max-w-4xl mx-auto mt-8 animate-fade-in-up">
        <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700">
            <div className="h-full transition-transform ease-out duration-500">
                <BannerContent banner={currentBanner} />
            </div>

            {activeBanners.length > 1 && (
                <>
                    <button onClick={goToPrevious} className="absolute top-1/2 left-2 -translate-y-1/2 p-2 bg-black/30 text-white rounded-full hover:bg-black/50 focus:outline-none z-10">
                        <ChevronLeftIcon className="h-5 w-5"/>
                    </button>
                    <button onClick={goToNext} className="absolute top-1/2 right-2 -translate-y-1/2 p-2 bg-black/30 text-white rounded-full hover:bg-black/50 focus:outline-none z-10">
                        <ChevronRightIcon className="h-5 w-5"/>
                    </button>
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex space-x-2">
                        {activeBanners.map((_, index) => (
                            <div key={index} onClick={() => setCurrentIndex(index)} className={`w-2 h-2 rounded-full cursor-pointer transition-colors ${currentIndex === index ? 'bg-white' : 'bg-white/50'}`}></div>
                        ))}
                    </div>
                </>
            )}
        </div>
    </div>
  );
};

export default LoginBannerDisplay;