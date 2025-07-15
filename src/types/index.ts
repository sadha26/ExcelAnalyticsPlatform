export interface ExcelData {
  headers: string[];
  rows: (string | number)[][];
  fileName: string;
  sheetName: string;
  uploadDate?: Date;
  id?: string;
}

export interface ChartData {
  name: string;
  value: number;
  [key: string]: any;
}

export interface StatCard {
  title: string;
  value: string | number;
  change: number;
  changeType: 'increase' | 'decrease' | 'neutral';
  icon: string;
}

export interface FilterOptions {
  search: string;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  createdAt: Date;
}

export interface UploadHistory {
  id: string;
  fileName: string;
  uploadDate: Date;
  fileSize: number;
  recordCount: number;
  userId: string;
  analysisData?: any;
}

export interface ChartConfig {
  type: 'bar' | 'line' | 'pie' | 'scatter' | '3d-column' | '3d-bar';
  xAxis: string;
  yAxis: string;
  title: string;
  colors?: string[];
}

export interface AIInsight {
  id: string;
  type: 'trend' | 'anomaly' | 'summary' | 'recommendation';
  title: string;
  description: string;
  confidence: number;
  data: any;
}