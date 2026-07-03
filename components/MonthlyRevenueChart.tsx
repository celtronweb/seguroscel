
import React from 'react';

interface RevenueData {
  name: string; // e.g., 'ago/24'
  revenue: number;
}

interface MonthlyRevenueChartProps {
  data: RevenueData[];
}

const MonthlyRevenueChart: React.FC<MonthlyRevenueChartProps> = ({ data }) => {
  const maxRevenue = Math.max(...data.map(item => item.revenue), 1); // Avoid division by zero

  const formatCurrency = (value: number) => {
    if (value >= 1000) {
      return `R$${(value / 1000).toFixed(1)}k`;
    }
    return `R$${value.toFixed(0)}`;
  };
  
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
      <h4 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">
        Receita Mensal por Apólices Ativas (Últimos 12 Meses)
      </h4>
      <div className="w-full h-80 flex flex-col" aria-label="Gráfico de receita mensal">
        {/* Y-Axis Labels */}
        <div className="flex-grow flex">
            <div className="w-12 flex flex-col justify-between items-end pr-2 text-xs text-gray-500 dark:text-gray-400">
                <span>{formatCurrency(maxRevenue)}</span>
                <span>{formatCurrency(maxRevenue * 0.75)}</span>
                <span>{formatCurrency(maxRevenue * 0.5)}</span>
                <span>{formatCurrency(maxRevenue * 0.25)}</span>
                <span>{formatCurrency(0)}</span>
            </div>
            {/* Chart Bars */}
            <div className="flex-grow grid grid-cols-12 gap-2 border-l border-b border-gray-200 dark:border-gray-700 p-2">
                {data.map((item, index) => (
                <div key={index} className="relative flex flex-col justify-end items-center group" role="presentation">
                    <div 
                        className="absolute bottom-full mb-1 w-max px-2 py-1 bg-gray-800 dark:bg-gray-900 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                        role="tooltip"
                    >
                    {item.revenue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </div>
                    <div
                    className="w-full bg-blue-500 hover:bg-blue-600 rounded-t-md transition-all duration-300 ease-in-out"
                    style={{ height: `${(item.revenue / maxRevenue) * 100}%` }}
                    title={`${item.name}: ${item.revenue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`}
                    ></div>
                </div>
                ))}
            </div>
        </div>
         {/* X-Axis Labels */}
        <div className="w-full flex pl-12">
             <div className="flex-grow grid grid-cols-12 gap-2 pt-1">
                {data.map((item, index) => (
                    <div key={index} className="text-center text-xs text-gray-500 dark:text-gray-400" aria-hidden="true">
                        {item.name}
                    </div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};

export default MonthlyRevenueChart;