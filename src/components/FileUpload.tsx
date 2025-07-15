import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle2 } from 'lucide-react';
import { ExcelData } from '../types';
import { parseExcelFile } from '../utils/excelParser';

interface FileUploadProps {
  onDataLoaded: (data: ExcelData) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded }) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    setSuccess(false);

    try {
      const data = await parseExcelFile(file);
      onDataLoaded(data);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse file');
    } finally {
      setUploading(false);
    }
  }, [onDataLoaded]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls']
    },
    maxFiles: 1
  });

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        {...getRootProps()}
        className={`
          relative border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer
          transition-all duration-300 ease-in-out
          ${isDragActive 
            ? 'border-blue-500 bg-blue-50 scale-105' 
            : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
          }
          ${uploading ? 'pointer-events-none opacity-75' : ''}
        `}
      >
        <input {...getInputProps()} />
        
        <div className="flex flex-col items-center space-y-4">
          <div className={`
            p-4 rounded-full transition-all duration-300
            ${isDragActive ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}
          `}>
            {uploading ? (
              <div className="animate-spin">
                <FileSpreadsheet className="h-8 w-8" />
              </div>
            ) : success ? (
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            ) : (
              <Upload className="h-8 w-8" />
            )}
          </div>
          
          <div>
            <p className="text-lg font-semibold text-gray-800">
              {uploading ? 'Processing file...' : 
               success ? 'File uploaded successfully!' :
               isDragActive ? 'Drop your Excel file here' : 'Upload Excel File'}
            </p>
            <p className="text-sm text-gray-600 mt-2">
              {uploading ? 'Please wait while we parse your data' :
               success ? 'Your data is ready for analysis' :
               'Drag and drop your .xlsx or .xls file here, or click to browse'}
            </p>
          </div>
          
          {!uploading && !success && (
            <div className="flex items-center space-x-2 text-xs text-gray-500">
              <FileSpreadsheet className="h-4 w-4" />
              <span>Supports .xlsx and .xls files up to 10MB</span>
            </div>
          )}
        </div>
        
        {uploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 rounded-2xl">
            <div className="flex items-center space-x-3">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span className="text-sm font-medium text-gray-700">Processing...</span>
            </div>
          </div>
        )}
      </div>
      
      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-3">
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-red-800">Upload Error</p>
            <p className="text-sm text-red-600">{error}</p>
          </div>
        </div>
      )}
    </div>
  );
};