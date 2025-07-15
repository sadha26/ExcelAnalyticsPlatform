import React, { useState, useMemo, useEffect } from 'react';
import { ExcelData, ChartConfig } from '../../types';
import { BarChart3, LineChart, PieChart, ScatterChart as Scatter, Box, Settings } from 'lucide-react';
import { AdvancedCharts } from './AdvancedCharts';

const chartTypes = [
  { type: 'bar', icon: BarChart3, label: 'Bar Chart' },
  { type: 'line', icon: LineChart, label: 'Line Chart' },
  { type: 'pie', icon: PieChart, label: 'Pie Chart' },
  { type: 'scatter', icon: Scatter, label: 'Scatter Plot' },
  { type: '3d-column', icon: Box, label: '3D Column' },
  { type: '3d-bar', icon: Box, label: '3D Bar' }
];

interface ChartBuilderProps {
  data: ExcelData;
}

export const ChartBuilder: React.FC<ChartBuilderProps> = ({ data }) => {
  // Auto-select appropriate axes based on data
  const getDefaultAxes = () => {
    if (data.headers.length === 0) {
      console.log('No headers found');
      return { xAxis: '', yAxis: '' };
    }
    
    console.log('Available headers:', data.headers);
    console.log('Sample data rows:', data.rows.slice(0, 3));
    
    // Analyze each column to determine data type
    const columnAnalysis = data.headers.map((header, index) => {
      const values = data.rows.slice(0, 20).map(row => row[index]).filter(val => val !== '' && val !== null && val !== undefined);
      const numericValues = values.filter(val => !isNaN(Number(val)) && Number(val) !== 0);
      const textValues = values.filter(val => isNaN(Number(val)) || Number(val) === 0);
      
      return {
        header,
        index,
        totalValues: values.length,
        numericCount: numericValues.length,
        textCount: textValues.length,
        isNumeric: numericValues.length > textValues.length,
        hasVariety: new Set(values).size > 1
      };
    });
    
    console.log('Column analysis:', columnAnalysis);
    
    // Find best text column for X-axis (categories)
    let xAxis = data.headers[0]; // fallback
    const textColumns = columnAnalysis.filter(col => !col.isNumeric && col.hasVariety && col.totalValues > 0);
    if (textColumns.length > 0) {
      xAxis = textColumns[0].header;
    }
    
    // Find best numeric column for Y-axis (values)
    let yAxis = data.headers[1] || data.headers[0]; // fallback
    const numericColumns = columnAnalysis.filter(col => col.isNumeric && col.hasVariety && col.totalValues > 0);
    if (numericColumns.length > 0) {
      // Prefer numeric column that's different from X-axis
      const differentNumericCol = numericColumns.find(col => col.header !== xAxis);
      yAxis = differentNumericCol ? differentNumericCol.header : numericColumns[0].header;
    }
    
    console.log('Selected axes:', { xAxis, yAxis });
    return { xAxis, yAxis };
  };
  
  const defaultAxes = useMemo(() => {
    return getDefaultAxes();
  }, [data]);
  
  const [chartConfig, setChartConfig] = useState<ChartConfig>({
    type: 'bar',
    xAxis: '',
    yAxis: '',
    title: 'Chart Title',
    colors: ['#2563eb', '#7c3aed', '#dc2626', '#ea580c']
  });
  
  // Update chart config when data changes
  useEffect(() => {
    if (data && data.headers.length > 0) {
      const axes = getDefaultAxes();
      setChartConfig(prev => ({
        ...prev,
        xAxis: axes.xAxis,
        yAxis: axes.yAxis,
        title: axes.xAxis && axes.yAxis ? `${axes.yAxis} by ${axes.xAxis}` : 'Chart Title'
      }));
    }
  }, [data]);
  
  // Update title when axes change
  useEffect(() => {
    if (chartConfig.xAxis && chartConfig.yAxis) {
      setChartConfig(prev => ({
        ...prev,
        title: `${chartConfig.yAxis} by ${chartConfig.xAxis}`
      }));
    }
  }, [chartConfig.xAxis, chartConfig.yAxis]);
  
  const handleConfigChange = (key: keyof ChartConfig, value: any) => {
    setChartConfig(prev => {
      const newConfig = { ...prev, [key]: value };
      
      // Auto-update title when axes change
      if ((key === 'xAxis' || key === 'yAxis') && newConfig.xAxis && newConfig.yAxis) {
        newConfig.title = `${newConfig.yAxis} by ${newConfig.xAxis}`;
      }
      
      return newConfig;
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3 mb-6">
          <Settings className="h-6 w-6 text-blue-600" />
          <h3 className="text-xl font-semibold text-gray-900">Chart Builder</h3>
        </div>

        {/* Chart Type Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Chart Type
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {chartTypes.map(({ type, icon: Icon, label }) => (
              <button
                key={type}
                onClick={() => handleConfigChange('type', type)}
                className={`p-3 rounded-lg border-2 transition-all duration-200 ${
                  chartConfig.type === type
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300 text-gray-600'
                }`}
              >
                <Icon className="h-5 w-5 mx-auto mb-2" />
                <span className="text-xs font-medium">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Axis Configuration */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              X-Axis (Categories)
            </label>
            <select
              value={chartConfig.xAxis}
              onChange={(e) => handleConfigChange('xAxis', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {data.headers.map((header, index) => (
                <option key={index} value={header}>
                  {header}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Y-Axis (Values)
            </label>
            <select
              value={chartConfig.yAxis}
              onChange={(e) => handleConfigChange('yAxis', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {data.headers.map((header, index) => (
                <option key={index} value={header}>
                  {header}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Chart Title */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Chart Title
          </label>
          <input
            type="text"
            value={chartConfig.title}
            onChange={(e) => handleConfigChange('title', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter chart title"
          />
        </div>
      </div>

      {/* Chart Preview */}
      <div className="p-6">
        <AdvancedCharts data={data} config={chartConfig} />
      </div>
    </div>
  );
};