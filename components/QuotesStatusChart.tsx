
import React from 'react';

interface ChartData {
  name: string;
  count: number;
  color: string;
}

interface QuotesStatusChartProps {
  data: ChartData[];
  title?: string;
}

const QuotesStatusChart: React.FC<QuotesStatusChartProps> = ({ data, title }) => {
  const maxCount = Math.max(...data.map(item => item.count), 1); // Avoid division by zero, use 1 as minimum

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md h-full">
      <h4 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">
        {title || 'Distribuição de Cotações por Status'}
      </h4>
      <div className="flex justify-around items-end h-64 pt-4 border-t border-gray-200 dark:border-gray-700" aria-label={`Gráfico de ${title || 'status'}`}>
        {data.map((item, index) => (
          <div key={index} className="flex flex-col items-center w-1/4 h-full justify-end" role="group">
            <div className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-1" aria-label={`Contagem para ${item.name}: ${item.count}`}>{item.count}</div>
            <div 
              className={`w-12 md:w-16 ${item.color} rounded-t-lg transition-all duration-500 ease-in-out hover:opacity-80`}
              style={{ height: `${(item.count / maxCount) * 100}%` }}
              title={`${item.name}: ${item.count}`}
            >
            </div>
            <div className="mt-2 text-sm text-center text-gray-500 dark:text-gray-400 font-medium" aria-hidden="true">{item.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default QuotesStatusChart;