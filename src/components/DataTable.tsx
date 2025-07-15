import React, { useState, useMemo } from 'react';
import { ExcelData, FilterOptions } from '../types';
import { Search, ArrowUpDown, ArrowUp, ArrowDown, Download } from 'lucide-react';
import { exportToCSV } from '../utils/excelParser';

interface DataTableProps {
  data: ExcelData;
}

export const DataTable: React.FC<DataTableProps> = ({ data }) => {
  const [filters, setFilters] = useState<FilterOptions>({
    search: '',
    sortBy: '',
    sortOrder: 'asc'
  });

  const filteredAndSortedData = useMemo(() => {
    let filtered = data.rows;

    // Apply search filter
    if (filters.search) {
      filtered = filtered.filter(row =>
        row.some(cell =>
          String(cell).toLowerCase().includes(filters.search.toLowerCase())
        )
      );
    }

    // Apply sorting
    if (filters.sortBy) {
      const columnIndex = data.headers.indexOf(filters.sortBy);
      if (columnIndex >= 0) {
        filtered = [...filtered].sort((a, b) => {
          const aVal = a[columnIndex];
          const bVal = b[columnIndex];
          
          // Handle numeric values
          const aNum = Number(aVal);
          const bNum = Number(bVal);
          
          if (!isNaN(aNum) && !isNaN(bNum)) {
            return filters.sortOrder === 'asc' ? aNum - bNum : bNum - aNum;
          }
          
          // Handle string values
          const aStr = String(aVal).toLowerCase();
          const bStr = String(bVal).toLowerCase();
          
          if (filters.sortOrder === 'asc') {
            return aStr.localeCompare(bStr);
          } else {
            return bStr.localeCompare(aStr);
          }
        });
      }
    }

    return filtered;
  }, [data, filters]);

  const handleSort = (header: string) => {
    setFilters(prev => ({
      ...prev,
      sortBy: header,
      sortOrder: prev.sortBy === header && prev.sortOrder === 'asc' ? 'desc' : 'asc'
    }));
  };

  const getSortIcon = (header: string) => {
    if (filters.sortBy !== header) {
      return <ArrowUpDown className="h-4 w-4" />;
    }
    return filters.sortOrder === 'asc' ? 
      <ArrowUp className="h-4 w-4" /> : 
      <ArrowDown className="h-4 w-4" />;
  };

  const handleExport = () => {
    exportToCSV(data);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div className="p-6 border-b border-gray-200">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Data Table</h3>
            <p className="text-sm text-gray-600">
              {filteredAndSortedData.length} of {data.rows.length} records
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search data..."
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              />
            </div>
            
            <button
              onClick={handleExport}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              {data.headers.map((header, index) => (
                <th
                  key={index}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort(header)}
                >
                  <div className="flex items-center space-x-2">
                    <span>{header}</span>
                    {getSortIcon(header)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredAndSortedData.slice(0, 100).map((row, rowIndex) => (
              <tr key={rowIndex} className="hover:bg-gray-50 transition-colors">
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {String(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {filteredAndSortedData.length > 100 && (
        <div className="p-4 bg-gray-50 text-center">
          <p className="text-sm text-gray-600">
            Showing first 100 records. Use search or filters to narrow down results.
          </p>
        </div>
      )}
    </div>
  );
};