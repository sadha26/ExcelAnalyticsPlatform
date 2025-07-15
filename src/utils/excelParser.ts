import * as XLSX from 'xlsx';
import { ExcelData, ChartData, StatCard } from '../types';

export const parseExcelFile = (file: File): Promise<ExcelData> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        
        if (jsonData.length === 0) {
          reject(new Error('Empty file'));
          return;
        }
        
        const headers = (jsonData[0] as any[]).map(String);
        const rows = jsonData.slice(1).map((row: any) => 
          headers.map((_, index) => row[index] || '')
        );
        
        resolve({
          headers,
          rows,
          fileName: file.name,
          sheetName
        });
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
};

export const generateChartData = (data: ExcelData): ChartData[] => {
  if (data.rows.length === 0) return [];
  
  // Find the best columns for charting
  const columnAnalysis = data.headers.map((header, index) => {
    const values = data.rows.map(row => row[index]).filter(val => val !== '');
    const numericValues = values.filter(val => !isNaN(Number(val)));
    const isNumeric = numericValues.length > values.length * 0.8; // 80% numeric threshold
    const hasVariety = new Set(values).size > 1;
    
    return { header, index, isNumeric, hasVariety, valueCount: values.length };
  });
  
  const numericColumns = columnAnalysis.filter(col => col.isNumeric && col.hasVariety);
  const textColumns = columnAnalysis.filter(col => !col.isNumeric && col.hasVariety);
  
  if (numericColumns.length === 0) return [];
  
  const valueColumn = numericColumns[0];
  const labelColumn = textColumns.length > 0 ? textColumns[0] : null;
  
  return data.rows.slice(0, 15).map((row, index) => ({
    name: labelColumn ? String(row[labelColumn.index]) || `Item ${index + 1}` : `Row ${index + 1}`,
    value: Number(row[valueColumn.index]) || 0,
    category: labelColumn ? String(row[labelColumn.index]) : `Row ${index + 1}`
  }));
};

export const generateStats = (data: ExcelData): StatCard[] => {
  const totalRows = data.rows.length;
  const totalColumns = data.headers.length;
  
  const numericData = data.rows.map(row => 
    row.map(cell => Number(cell)).filter(num => !isNaN(num))
  ).flat();
  
  const sum = numericData.reduce((acc, val) => acc + val, 0);
  const average = numericData.length > 0 ? sum / numericData.length : 0;
  
  return [
    {
      title: 'Total Records',
      value: totalRows.toLocaleString(),
      change: 0,
      changeType: 'neutral',
      icon: 'Database'
    },
    {
      title: 'Data Points',
      value: (totalRows * totalColumns).toLocaleString(),
      change: 0,
      changeType: 'neutral',
      icon: 'BarChart3'
    },
    {
      title: 'Average Value',
      value: average.toFixed(2),
      change: 0,
      changeType: 'neutral',
      icon: 'TrendingUp'
    },
    {
      title: 'Sum Total',
      value: sum.toLocaleString(),
      change: 0,
      changeType: 'neutral',
      icon: 'Calculator'
    }
  ];
};

export const exportToCSV = (data: ExcelData): void => {
  const csvContent = [
    data.headers.join(','),
    ...data.rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${data.fileName.replace('.xlsx', '')}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};