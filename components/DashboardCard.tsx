
import React, { useId } from 'react';
import { ExclamationTriangleIcon } from '@heroicons/react/24/solid';

interface DashboardCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: string;
  onClick?: () => void;
  tooltipText?: string;
  currentValue?: number;
  limitValue?: number;
}

const DashboardCard: React.FC<DashboardCardProps> = ({ 
  title, value, icon, color, onClick, tooltipText, currentValue, limitValue 
}) => {
  const tooltipId = useId();
  const commonClasses = "bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 flex flex-col justify-between h-full relative overflow-hidden transition-all duration-300";

  const hasLimit = limitValue !== undefined && limitValue > 0;
  const usagePercent = hasLimit && currentValue !== undefined ? (currentValue / limitValue) * 100 : 0;
  const isNearLimit = usagePercent >= 80 && usagePercent < 100;
  const isAtLimit = usagePercent >= 100;

  const content = (
    <>
      <div className="flex items-center justify-between w-full mb-2">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase truncate pr-2">{title}</p>
          <p className="text-3xl font-bold text-gray-800 dark:text-gray-100">{value}</p>
        </div>
        <div className={`w-12 h-12 flex-shrink-0 flex items-center justify-center rounded-xl shadow-inner ${color}`}>
          {icon}
        </div>
      </div>

      {hasLimit && (
        <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-700/50">
            <div className="flex justify-between items-center mb-1">
                <span className={`text-[10px] font-bold uppercase tracking-wider ${isAtLimit ? 'text-red-500' : isNearLimit ? 'text-yellow-600' : 'text-gray-400'}`}>
                    Uso: {currentValue} / {limitValue}
                </span>
                {isAtLimit && <ExclamationTriangleIcon className="h-3 w-3 text-red-500 animate-pulse" />}
            </div>
            <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-1.5 overflow-hidden">
                <div 
                    className={`h-full transition-all duration-1000 ease-out rounded-full ${isAtLimit ? 'bg-red-500' : isNearLimit ? 'bg-yellow-500' : 'bg-blue-500'}`}
                    style={{ width: `${Math.min(usagePercent, 100)}%` }}
                ></div>
            </div>
            {isAtLimit && (
                <p className="text-[10px] text-red-500 font-semibold mt-1">Limite do plano atingido!</p>
            )}
        </div>
      )}
    </>
  );

  const cardElement = onClick ? (
    <button
      className={`${commonClasses} cursor-pointer hover:-translate-y-1 hover:shadow-xl text-left w-full group ${isAtLimit ? 'ring-2 ring-red-500/20' : ''}`}
      onClick={onClick}
      aria-label={`Ver detalhes de ${title}`}
      aria-describedby={tooltipText ? tooltipId : undefined}
    >
      {content}
    </button>
  ) : (
    <div className={`${commonClasses} ${isAtLimit ? 'ring-2 ring-red-500/20' : ''}`} aria-describedby={tooltipText ? tooltipId : undefined}>
      {content}
    </div>
  );
  
  return (
    <div className="relative group w-full">
      {cardElement}
      {tooltipText && (
        <div 
          id={tooltipId}
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-xs px-3 py-1.5 text-sm font-normal text-white bg-gray-900 dark:bg-black rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-20" 
          role="tooltip"
        >
          {tooltipText}
        </div>
      )}
    </div>
  );
};

export default DashboardCard;
