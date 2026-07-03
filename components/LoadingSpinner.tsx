import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    <div 
      className="fixed inset-0 bg-gray-900/80 backdrop-blur-sm z-50 flex flex-col justify-center items-center" 
      aria-live="polite" 
      aria-busy="true"
      role="status"
    >
      <div className="relative h-20 w-20">
        {/* Static outer circle */}
        <div className="absolute inset-0 border-4 border-blue-500/30 rounded-full"></div>
        {/* Spinning arc */}
        <div className="absolute inset-0 border-4 border-t-blue-500 rounded-full animate-spin"></div>
      </div>
      <p className="mt-4 text-white text-lg font-semibold tracking-wider animate-pulse">Carregando...</p>
    </div>
  );
};

export default LoadingSpinner;
