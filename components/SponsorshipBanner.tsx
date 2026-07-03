import React from 'react';
import { SponsorshipAd } from '../types';
import { ArrowTopRightOnSquareIcon } from '@heroicons/react/24/outline';

interface SponsorshipBannerProps {
  ad: SponsorshipAd;
}

const SponsorshipBanner: React.FC<SponsorshipBannerProps> = ({ ad }) => {
  if (!ad || !ad.isActive) {
    return null;
  }

  return (
    <div className="my-6 animate-fade-in-up">
      <a 
        href={ad.linkUrl} 
        target="_blank" 
        rel="noopener noreferrer" 
        className="block group overflow-hidden rounded-lg shadow-lg hover:shadow-2xl transition-shadow duration-300"
      >
        <div className="relative bg-gray-800 text-white flex flex-col md:flex-row items-center">
            <img 
                src={ad.imageUrl} 
                alt={ad.title} 
                className="w-full md:w-1/3 h-48 md:h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="p-6 flex-1">
                <h3 className="text-xl font-bold">{ad.title}</h3>
                <p className="mt-2 text-gray-300 text-sm">{ad.description}</p>
                <div className="mt-4 inline-flex items-center text-sm font-semibold text-blue-400 group-hover:text-blue-300 group-hover:underline">
                    Saiba Mais
                    <ArrowTopRightOnSquareIcon className="h-4 w-4 ml-1.5 transition-transform duration-300 group-hover:translate-x-1" />
                </div>
            </div>
            <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded-full">
                Patrocinado
            </div>
        </div>
      </a>
    </div>
  );
};

export default SponsorshipBanner;
