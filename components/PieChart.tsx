import React from 'react';

interface ChartData {
  name: string;
  count: number;
  color: string;
}

interface PieChartProps {
  data: ChartData[];
  title?: string;
}

const PieChart: React.FC<PieChartProps> = ({ data, title }) => {
  const total = data.reduce((sum, item) => sum + item.count, 0);

  let offset = 0;
  const segments = data.map(item => {
    const percentage = total === 0 ? 0 : (item.count / total) * 100;
    const segment = {
      ...item,
      percentage,
      offset
    };
    offset += percentage;
    return segment;
  });

  const chartTitle = title || 'Distribuição';

  return (
    <div
      className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md h-full flex flex-col"
      role="img"
      aria-label={`Gráfico de pizza mostrando a distribuição de ${title}. Total de ${total} itens.`}
    >
      <h4 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">
        {chartTitle}
      </h4>
      <div className="flex-grow flex flex-col md:flex-row items-center justify-center space-y-4 md:space-y-0 md:space-x-8">
        <div className="relative w-40 h-40 flex-shrink-0">
          <svg viewBox="0 0 36 36" className="transform -rotate-90">
            {segments.map((segment) => (
              <circle
                key={segment.name}
                cx="18"
                cy="18"
                r="15.9155"
                fill="transparent"
                strokeWidth="4"
                stroke={segment.color}
                strokeDasharray={`${segment.percentage} 100`}
                strokeDashoffset={-segment.offset}
              />
            ))}
          </svg>
           <div className="absolute inset-0 flex items-center justify-center text-center">
                <div>
                    <span className="text-2xl font-bold text-gray-800 dark:text-gray-100">{total}</span>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
                </div>
            </div>
        </div>
        <ul className="space-y-2" aria-hidden="true">
          {data.map((item) => (
            <li key={item.name} className="flex items-center text-sm">
              <span className={`w-3 h-3 rounded-full mr-2`} style={{backgroundColor: item.color}}></span>
              <span className="text-gray-600 dark:text-gray-300">{item.name}:</span>
              <span className="font-semibold text-gray-800 dark:text-gray-100 ml-1">{item.count}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default PieChart;
