import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage } from '../../types';
import { DocumentIcon, ArrowDownTrayIcon, PlayCircleIcon, PauseCircleIcon } from '@heroicons/react/24/solid';

interface MessageBubbleProps {
  message: ChatMessage;
  isSender: boolean;
  showAvatar: boolean;
}

const AudioPlayer: React.FC<{ fileUrl: string, fileName: string }> = ({ fileUrl }) => {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [duration, setDuration] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    
    useEffect(() => {
        const audio = new Audio(fileUrl);
        audioRef.current = audio;

        const setAudioData = () => {
            setDuration(audio.duration);
        };

        const setAudioTime = () => {
            setCurrentTime(audio.currentTime);
        };
        
        const handleEnd = () => {
            setIsPlaying(false);
            setCurrentTime(0); // Reset on end
        };

        audio.addEventListener('loadedmetadata', setAudioData);
        audio.addEventListener('timeupdate', setAudioTime);
        audio.addEventListener('ended', handleEnd);

        return () => {
            audio.removeEventListener('loadedmetadata', setAudioData);
            audio.removeEventListener('timeupdate', setAudioTime);
            audio.removeEventListener('ended', handleEnd);
            audio.pause();
        };
    }, [fileUrl]);

    const togglePlayPause = () => {
        if (audioRef.current) {
            if (isPlaying) {
                audioRef.current.pause();
            } else {
                audioRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };
    
    const formatTime = (timeInSeconds: number) => {
        if (isNaN(timeInSeconds) || timeInSeconds === Infinity) {
            return '0:00';
        }
        const minutes = Math.floor(timeInSeconds / 60);
        const seconds = Math.floor(timeInSeconds % 60);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

    return (
        <div className="mt-2 p-3 bg-black/10 dark:bg-white/10 rounded-lg flex items-center w-full max-w-xs space-x-3">
            <button onClick={togglePlayPause} className="flex-shrink-0 text-current focus:outline-none">
                {isPlaying ? <PauseCircleIcon className="h-8 w-8" /> : <PlayCircleIcon className="h-8 w-8" />}
            </button>
            <div className="flex-1">
                <div className="h-1.5 bg-black/20 dark:bg-white/20 rounded-full cursor-pointer" onClick={(e) => {
                    if (audioRef.current && duration > 0) {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const clickX = e.clientX - rect.left;
                        const newTime = (clickX / rect.width) * duration;
                        audioRef.current.currentTime = newTime;
                    }
                }}>
                    <div className="h-1.5 bg-current rounded-full" style={{ width: `${progress}%` }}></div>
                </div>
                <div className="text-xs text-right mt-1 opacity-70">
                    {formatTime(currentTime)} / {formatTime(duration)}
                </div>
            </div>
        </div>
    );
};

const AttachmentDisplay: React.FC<{ message: ChatMessage }> = ({ message }) => {
    const attachment = message.attachment;
    if (!attachment) return null;

    switch (attachment.type) {
        case 'image':
            return <img src={attachment.fileUrl} alt={attachment.fileName} className="mt-2 rounded-lg max-w-xs max-h-64 object-cover cursor-pointer" onClick={() => window.open(attachment.fileUrl, '_blank')} />;
        
        case 'audio':
            return <AudioPlayer fileUrl={attachment.fileUrl} fileName={attachment.fileName} />;

        case 'document':
            return (
                <a href={attachment.fileUrl} download={attachment.fileName} className="mt-2 p-3 bg-black/10 dark:bg-white/10 rounded-lg flex items-center w-full max-w-xs hover:bg-black/20 dark:hover:bg-white/20 transition-colors">
                    <DocumentIcon className="h-8 w-8 text-current mr-3 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate">{attachment.fileName}</p>
                        {attachment.size && <p className="text-xs opacity-70">{attachment.size}</p>}
                    </div>
                     <ArrowDownTrayIcon className="h-6 w-6 ml-2 flex-shrink-0" />
                </a>
            );
        default:
            return null;
    }
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isSender, showAvatar }) => {
  const bubbleAlignment = isSender ? 'items-end' : 'items-start';
  const bubbleStyles = isSender
    ? 'bg-[var(--color-primary)] text-white rounded-tr-none'
    : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-tl-none';

  return (
    <div className={`flex flex-col ${bubbleAlignment}`}>
        <div className="flex items-end max-w-lg">
            {!isSender && showAvatar && (
                 <img src={message.senderAvatar} alt={message.senderName} className="h-8 w-8 rounded-full mr-3 mb-1 flex-shrink-0" />
            )}
            {!isSender && !showAvatar && <div className="w-11" />}
            
            <div
                className={`px-4 py-3 rounded-2xl shadow-md ${bubbleStyles}`}
            >
                {!isSender && showAvatar && <p className="font-bold text-sm mb-1 text-[var(--color-primary)]">{message.senderName}</p>}
                {message.text && <p className="text-sm whitespace-pre-wrap">{message.text}</p>}
                <AttachmentDisplay message={message} />
            </div>
            
            {isSender && showAvatar && (
                 <img src={message.senderAvatar} alt={message.senderName} className="h-8 w-8 rounded-full ml-3 mb-1 flex-shrink-0" />
            )}
            {isSender && !showAvatar && <div className="w-11" />}
        </div>
        <p className={`text-xs text-gray-400 dark:text-gray-500 mt-1 ${isSender ? 'mr-12' : 'ml-12'}`}>
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
    </div>
  );
};

export default MessageBubble;