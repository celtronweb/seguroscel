import React, { useState, useEffect } from 'react';
import { Announcement } from '../types';
import { InformationCircleIcon, ExclamationTriangleIcon, MegaphoneIcon, XMarkIcon } from '@heroicons/react/24/outline';

interface AnnouncementBannerProps {
  announcements: Announcement[];
}

const AnnouncementBanner: React.FC<AnnouncementBannerProps> = ({ announcements }) => {
  const [dismissed, setDismissed] = useState<string[]>([]);

  useEffect(() => {
    try {
        const storedDismissed = localStorage.getItem('dismissedAnnouncements');
        if (storedDismissed) {
            setDismissed(JSON.parse(storedDismissed));
        }
    } catch (error) {
        console.warn("Could not parse dismissed announcements from localStorage", error);
        localStorage.removeItem('dismissedAnnouncements');
    }
  }, []);

  const handleDismiss = (id: string) => {
    const newDismissed = [...dismissed, id];
    setDismissed(newDismissed);
    try {
        localStorage.setItem('dismissedAnnouncements', JSON.stringify(newDismissed));
    } catch (error) {
        console.error("Could not save dismissed announcements to localStorage", error);
    }
  };
  
  const getBannerStyle = (type: Announcement['type']) => {
      switch (type) {
          case 'Informativo':
              return {
                  bg: 'bg-blue-100 dark:bg-blue-900/50',
                  iconBg: 'bg-blue-200 dark:bg-blue-800',
                  iconColor: 'text-blue-600 dark:text-blue-300',
                  textColor: 'text-blue-800 dark:text-blue-200',
                  icon: <InformationCircleIcon className="h-6 w-6" />
              };
          case 'Alerta':
              return {
                  bg: 'bg-yellow-100 dark:bg-yellow-900/50',
                  iconBg: 'bg-yellow-200 dark:bg-yellow-800',
                  iconColor: 'text-yellow-600 dark:text-yellow-300',
                  textColor: 'text-yellow-800 dark:text-yellow-200',
                  icon: <ExclamationTriangleIcon className="h-6 w-6" />
              };
          case 'Promoção':
              return {
                  bg: 'bg-green-100 dark:bg-green-900/50',
                  iconBg: 'bg-green-200 dark:bg-green-800',
                  iconColor: 'text-green-600 dark:text-green-300',
                  textColor: 'text-green-800 dark:text-green-200',
                  icon: <MegaphoneIcon className="h-6 w-6" />
              };
      }
  }

  const visibleAnnouncements = announcements.filter(a => !dismissed.includes(a.id));

  if (visibleAnnouncements.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4 mb-6">
      {visibleAnnouncements.map((ann) => {
        const style = getBannerStyle(ann.type);
        return (
          <div key={ann.id} className={`${style.bg} ${style.textColor} p-4 rounded-lg flex items-start animate-fade-in-up`}>
            <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${style.iconBg} ${style.iconColor}`}>
              {style.icon}
            </div>
            <div className="ml-4 flex-1">
              <h4 className="font-bold">{ann.title}</h4>
              <p className="text-sm">{ann.message}</p>
            </div>
            <button onClick={() => handleDismiss(ann.id)} className={`ml-4 p-1 rounded-full hover:bg-black/10`} aria-label="Dispensar anúncio">
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
        )
      })}
    </div>
  );
};

export default AnnouncementBanner;