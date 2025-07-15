import React from 'react';
import { ExcelData } from '../types';
import { StatsCards } from './StatsCards';
import { Charts } from './Charts';
import { DataTable } from './DataTable';
import { generateStats, generateChartData } from '../utils/excelParser';

interface DashboardProps {
  data: ExcelData;
}

export const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  const stats = generateStats(data);
  const chartData = generateChartData(data);

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">Analytics Dashboard</h2>
        <p className="text-blue-100">
          File: {data.fileName} | Sheet: {data.sheetName}
        </p>
      </div>

      <StatsCards stats={stats} />
      
      <Charts data={chartData} />
      
      <DataTable data={data} />
    </div>
  );
};