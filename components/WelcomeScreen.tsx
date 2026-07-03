import React from 'react';
import { User } from '../types';

interface WelcomeScreenProps {
  user: User;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ user }) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-900 via-blue-900 to-gray-800 animate-gradient text-white p-4">
      <style>{`
        @keyframes subtle-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-subtle-float {
          animation: subtle-float 4s ease-in-out infinite;
        }
      `}</style>
      <div className="text-center animate-fade-in-up">
        <img src={user.avatar} alt="Avatar" className="w-24 h-24 rounded-full mx-auto mb-6 border-4 border-white/50 shadow-lg animate-subtle-float" />
        <h1 className="text-4xl font-bold tracking-tight">
          Bem-vindo(a), <span className="text-blue-300">{user.name.split(' ')[0]}!</span>
        </h1>
        <p className="mt-4 text-lg text-blue-200">
          Estamos preparando seu painel...
        </p>
        <div className="mt-8 flex justify-center items-center">
          <svg className="animate-spin h-8 w-8 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
