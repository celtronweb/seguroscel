import React, { useState, useEffect, useMemo } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { User, UserRole } from '../types';
import { XMarkIcon, EnvelopeIcon, DocumentTextIcon, ShieldCheckIcon, PaperAirplaneIcon, SparklesIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

interface BulkEmailModalProps {
  users: User[];
  onClose: () => void;
  onSend: (role: UserRole | 'all', subject: string, message: string) => void;
}

const BulkEmailModal: React.FC<BulkEmailModalProps> = ({ users, onClose, onSend }) => {
  const [role, setRole] = useState<UserRole | 'all'>('all');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const recipientCount = useMemo(() => {
    if (role === 'all') return users.length;
    return users.filter(user => user.role === role).length;
  }, [role, users]);

  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('keydown', handleEsc);
    };
  }, [onClose]);

  const handleGenerateEmail = async () => {
      if (!aiPrompt.trim()) {
          setError('Por favor, insira uma instrução para a IA.');
          return;
      }
      setIsGenerating(true);
      setError('');

      try {
          const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
          const responseSchema = {
              type: Type.OBJECT,
              properties: {
                  subject: { type: Type.STRING, description: 'Um assunto conciso e atraente para o email.' },
                  message: { type: Type.STRING, description: 'O corpo do email, escrito de forma profissional e amigável. Use quebras de linha (\\n) para parágrafos.' },
              },
              required: ['subject', 'message'],
          };

          const response = await ai.models.generateContent({
              model: "gemini-2.5-flash",
              contents: `Você é um especialista em marketing para uma empresa de seguros chamada WebcelSeguros. Crie um email com base na seguinte instrução: "${aiPrompt}". O tom deve ser profissional, mas amigável.`,
              config: {
                  responseMimeType: "application/json",
                  responseSchema: responseSchema,
              },
          });
          
          const jsonString = response.text.trim();
          const parsedContent = JSON.parse(jsonString);

          if (parsedContent.subject && parsedContent.message) {
              setSubject(parsedContent.subject);
              setMessage(parsedContent.message);
          } else {
              throw new Error("Resposta da IA em formato inesperado.");
          }
      } catch (e) {
          console.error("Gemini API error:", e);
          setError("Falha ao gerar conteúdo com a IA. Tente novamente.");
      } finally {
          setIsGenerating(false);
      }
  };


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!subject.trim() || !message.trim()) {
      setError('Assunto e mensagem são obrigatórios.');
      return;
    }
    onSend(role, subject, message);
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div
        className="relative w-full max-w-2xl bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 md:p-8 transform transition-all max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-start mb-6">
          <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
            Enviar Email em Massa
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
            aria-label="Fechar modal"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="p-4 border border-blue-200 dark:border-blue-800 rounded-lg space-y-3 bg-blue-50/50 dark:bg-gray-700/30">
              <h4 className="flex items-center font-semibold text-gray-700 dark:text-gray-200">
                  <SparklesIcon className="h-5 w-5 mr-2 text-blue-500"/>
                  Gerador de Email com IA
              </h4>
              <div>
                  <label htmlFor="aiPrompt" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Instrução
                  </label>
                   <div className="flex flex-col sm:flex-row gap-2">
                       <textarea
                           id="aiPrompt"
                           rows={2}
                           value={aiPrompt}
                           onChange={(e) => setAiPrompt(e.target.value)}
                           className="flex-grow w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
                           placeholder="Ex: Anunciar desconto de 15% para seguros de carro em julho."
                       />
                       <button
                           type="button"
                           onClick={handleGenerateEmail}
                           disabled={isGenerating}
                           className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed"
                       >
                           {isGenerating ? <ArrowPathIcon className="h-5 w-5 animate-spin" /> : <SparklesIcon className="h-5 w-5" />}
                           <span className="ml-2">{isGenerating ? 'Gerando...' : 'Gerar'}</span>
                       </button>
                   </div>
              </div>
          </div>
        
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Destinatários
              </label>
              <div className="relative">
                 <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <ShieldCheckIcon className="h-5 w-5 text-gray-400" />
                </span>
                <select
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole | 'all')}
                  required
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 appearance-none"
                >
                  <option value="all">Todos os Usuários</option>
                  <option value={UserRole.CLIENT}>Apenas Clientes</option>
                  <option value={UserRole.BROKER}>Apenas Corretores</option>
                  <option value={UserRole.ADMIN}>Apenas Administradores</option>
                </select>
              </div>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Este email será enviado para <span className="font-bold text-gray-700 dark:text-gray-200">{recipientCount}</span> usuário(s).
              </p>
            </div>
            
            <div>
              <label htmlFor="subject" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Assunto
              </label>
              <div className="relative">
                 <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                </span>
                <input
                  type="text"
                  id="subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
                  placeholder="Assunto do email"
                />
              </div>
            </div>
          </div>

          <div className="col-span-1 md:col-span-2">
            <label htmlFor="message" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Mensagem
            </label>
            <div className="relative">
              <textarea
                id="message"
                rows={8}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
                placeholder="Digite sua mensagem aqui..."
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-600 dark:text-red-400 text-center">{error}</p>}

          <div className="mt-8 flex justify-end gap-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-100 dark:hover:bg-gray-500 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <PaperAirplaneIcon className="h-5 w-5 mr-2 -ml-1"/>
              Enviar Email
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BulkEmailModal;