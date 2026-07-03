import React from 'react';

interface DataPoint {
  name: string; // e.g., 'Jan', 'Fev'
  value: number;
}

interface LineChartProps {
  data: DataPoint[];
  title: string;
  color?: string;
  isCurrency?: boolean;
}

const LineChart: React.FC<LineChartProps> = ({ data, title, color = '#3b82f6', isCurrency = false }) => {
  const maxValue = Math.max(...data.map(p => p.value), 0);
  const chartHeight = 250;
  const chartWidth = 500; // SVG coordinate system width

  const formatValue = (value: number) => {
    if (isCurrency) {
        if (value >= 1000000) return `R$${(value / 1000000).toFixed(1)}M`;
        if (value >= 1000) return `R$${(value / 1000).toFixed(0)}k`;
        return `R$${value.toFixed(0)}`;
    }
    return value.toString();
  };

  const yAxisLabels = [
    { value: maxValue, label: formatValue(maxValue) },
    { value: maxValue * 0.75, label: formatValue(maxValue * 0.75) },
    { value: maxValue * 0.5, label: formatValue(maxValue * 0.5) },
    { value: maxValue * 0.25, label: formatValue(maxValue * 0.25) },
    { value: 0, label: formatValue(0) },
  ];

  const points = data.map((point, i) => {
    const x = (i / (data.length - 1)) * chartWidth;
    const y = chartHeight - (maxValue > 0 ? (point.value / maxValue) * chartHeight : 0);
    return `${x},${y}`;
  }).join(' ');
  
  const areaPoints = `${points} ${chartWidth},${chartHeight} 0,${chartHeight}`;

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md h-full">
      <h4 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">{title}</h4>
      <div className="flex">
        {/* Y-Axis */}
        <div className="flex flex-col justify-between text-xs text-gray-500 dark:text-gray-400" style={{ height: chartHeight }}>
          {yAxisLabels.map(label => <span key={label.value}>{label.label}</span>)}
        </div>
        <div className="flex-1 ml-2">
          <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-full" preserveAspectRatio="none">
             {/* Grid Lines */}
             {yAxisLabels.map(label => {
                 const y = chartHeight - (maxValue > 0 ? (label.value / maxValue) * chartHeight : 0);
                 return <line key={`grid-${label.value}`} x1="0" y1={y} x2={chartWidth} y2={y} stroke="currentColor" className="text-gray-200 dark:text-gray-700" strokeWidth="1" />
             })}

            {/* Gradient for Area */}
            <defs>
              <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity="0.4" />
                <stop offset="100%" stopColor={color} stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Area */}
            <polyline
              fill="url(#areaGradient)"
              points={areaPoints}
            />

            {/* Line */}
            <polyline
              fill="none"
              stroke={color}
              strokeWidth="2"
              points={points}
            />

            {/* Points */}
            {data.map((point, i) => {
              const x = (i / (data.length - 1)) * chartWidth;
              const y = chartHeight - (maxValue > 0 ? (point.value / maxValue) * chartHeight : 0);
              return (
                <g key={i} className="group">
                  <circle cx={x} cy={y} r="3" fill={color} />
                  <rect x={x - 40} y={y - 30} width="80" height="20" rx="5" fill="black" opacity="0" className="group-hover:opacity-70 transition-opacity" />
                  <text x={x} y={y - 16} textAnchor="middle" fill="white" fontSize="10" opacity="0" className="group-hover:opacity-100 transition-opacity">
                    {formatValue(point.value)}
                  </text>
                </g>
              );
            })}
          </svg>
           {/* X-Axis */}
           <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
            {data.map((p, i) => <span key={i}>{p.name}</span>)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LineChart;
