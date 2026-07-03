
import React from 'react';

interface ChartData {
  name: string;
  count: number;
}

interface QuotesByBrokerChartProps {
  data: ChartData[];
  title?: string;
  isCurrency?: boolean;
}

const QuotesByBrokerChart: React.FC<QuotesByBrokerChartProps> = ({ data, title, isCurrency = false }) => {
  const maxCount = Math.max(...data.map(item => item.count), 1); // Avoid division by zero

  // Sort data for consistent display, descending
  const sortedData = [...data].sort((a, b) => b.count - a.count);

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md h-full">
      <h4 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">
        {title || 'Cotações por Corretor'}
      </h4>
      <div className="space-y-4">
        {sortedData.map((item, index) => {
          const label = isCurrency ? item.count.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : item.count;
          return (
            <div key={index} className="flex items-center" aria-label={`${item.name}: ${label}`}>
              <div className="w-32 text-sm text-gray-600 dark:text-gray-300 truncate pr-2">{item.name}</div>
              <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                <div
                  className="bg-indigo-500 h-4 rounded-full text-xs text-white flex items-center justify-end pr-2"
                  style={{ width: `${(item.count / maxCount) * 100}%` }}
                >
                  {item.count > 0 ? (isCurrency ? item.count.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits:0 }) : item.count) : ''}
                </div>
              </div>
            </div>
          );
        })}
        {sortedData.length === 0 && (
            <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-4">Nenhuma cotação encontrada.</p>
        )}
      </div>
    </div>
  );
};

export default QuotesByBrokerChart;