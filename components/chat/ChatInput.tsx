import React, { useState, useRef, useEffect } from 'react';
import { PaperAirplaneIcon, PaperClipIcon, PhotoIcon, DocumentIcon, MicrophoneIcon, XMarkIcon } from '@heroicons/react/24/solid';
import { ChatAttachment } from '../../types';

interface ChatInputProps {
  onSendMessage: (messageText: string, attachment?: ChatAttachment) => void;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage }) => {
  const [text, setText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTimer, setRecordingTimer] = useState(0);
  const timerRef = useRef<number | null>(null);
  const [showAttachments, setShowAttachments] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    return () => {
      // Cleanup on component unmount
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);


  const handleSendMessage = () => {
    if (text.trim()) {
      onSendMessage(text.trim());
      setText('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'document') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const attachment: ChatAttachment = {
          type,
          fileName: file.name,
          fileUrl: event.target?.result as string,
          size: `${(file.size / 1024).toFixed(1)} KB`
        };
        onSendMessage('', attachment);
      };
      reader.readAsDataURL(file);
    }
    setShowAttachments(false);
  };
  
   const startRecording = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert("Seu navegador não suporta gravação de áudio.");
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onload = () => {
            const dataUrl = reader.result as string;
            const attachment: ChatAttachment = {
                type: 'audio',
                fileName: `voice-message-${Date.now()}.webm`,
                fileUrl: dataUrl,
                size: `${(audioBlob.size / 1024).toFixed(1)} KB`
            };
            onSendMessage('', attachment);
        };
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setIsRecording(true);
      timerRef.current = window.setInterval(() => {
        setRecordingTimer(prev => prev + 1);
      }, 1000);
    } catch (err: any) {
      console.error("Error starting recording:", err);
      if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          alert("Nenhum microfone encontrado. Por favor, conecte um microfone para gravar áudio.");
      } else if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          alert("Permissão de microfone negada. Por favor, permita o acesso ao microfone nas configurações do navegador.");
      } else {
          alert("Não foi possível iniciar a gravação. Erro: " + (err.message || "Desconhecido"));
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setIsRecording(false);
    setRecordingTimer(0);
  };
  
  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
    setShowAttachments(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex-shrink-0">
      <div className="flex items-center space-x-3">
        {isRecording ? (
          <div className="flex-1 flex items-center justify-between p-2 bg-red-100 dark:bg-red-900/50 rounded-full">
            <div className="flex items-center">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse mr-3 ml-2"></div>
                <span className="text-red-600 dark:text-red-300 font-mono">{formatTime(recordingTimer)}</span>
            </div>
            <button onClick={toggleRecording} className="p-2 bg-red-500 text-white rounded-full">
              <PaperAirplaneIcon className="h-5 w-5" />
            </button>
          </div>
        ) : (
          <>
            <div className="relative">
                <button
                    onClick={() => setShowAttachments(!showAttachments)}
                    className="p-3 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                    <PaperClipIcon className="h-6 w-6" />
                </button>
                {showAttachments && (
                    <div className="absolute bottom-full left-0 mb-2 bg-white dark:bg-gray-900 rounded-lg shadow-lg border dark:border-gray-700 p-2 space-y-1">
                       <button onClick={() => imageInputRef.current?.click()} className="w-full flex items-center p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 text-sm"><PhotoIcon className="h-5 w-5 mr-2 text-purple-500"/> Imagem</button>
                       <button onClick={() => docInputRef.current?.click()} className="w-full flex items-center p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 text-sm"><DocumentIcon className="h-5 w-5 mr-2 text-[var(--color-primary)]"/> Documento</button>
                       <button onClick={toggleRecording} className="w-full flex items-center p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 text-sm"><MicrophoneIcon className="h-5 w-5 mr-2 text-red-500"/> Voz</button>
                    </div>
                )}
            </div>
            
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Digite sua mensagem..."
              rows={1}
              className="flex-1 p-3 bg-gray-100 dark:bg-gray-900 border border-transparent rounded-full resize-none focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] text-sm"
            />
            <button
              onClick={handleSendMessage}
              disabled={!text.trim()}
              className="p-3 rounded-full bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)] disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors"
            >
              <PaperAirplaneIcon className="h-6 w-6" />
            </button>
            <input type="file" ref={imageInputRef} onChange={(e) => handleFileChange(e, 'image')} accept="image/*" className="hidden" />
            <input type="file" ref={docInputRef} onChange={(e) => handleFileChange(e, 'document')} accept=".pdf,.doc,.docx,.txt" className="hidden" />
          </>
        )}
      </div>
    </div>
  );
};

export default ChatInput;