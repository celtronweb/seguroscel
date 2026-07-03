import React, { useState, useEffect } from 'react';

interface ClockProps {
  locale: string;
}

const Clock: React.FC<ClockProps> = ({ locale }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timerId = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timerId);
  }, []);

  const formatDate = () => {
    return time.toLocaleDateString(locale, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = () => {
    return time.toLocaleTimeString(locale, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <div className="text-right hidden md:block">
      <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">{formatTime()}</p>
      <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate()}</p>
    </div>
  );
};

export default Clock;
