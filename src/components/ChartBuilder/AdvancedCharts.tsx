import React, { useMemo } from 'react';
import Plot from 'react-plotly.js';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { ExcelData, ChartConfig } from '../../types';
import { Download, BarChart3 } from 'lucide-react';

interface AdvancedChartsProps {
  data: ExcelData;
  config: ChartConfig;
}

export const AdvancedCharts: React.FC<AdvancedChartsProps> = ({ data, config }) => {
  const [isDownloading, setIsDownloading] = React.useState(false);

  const chartData = useMemo(() => {
    const xIndex = data.headers.indexOf(config.xAxis);
    const yIndex = data.headers.indexOf(config.yAxis);
    
    if (xIndex === -1 || yIndex === -1) {
      console.log('Invalid axes:', { xIndex, yIndex, xAxis: config.xAxis, yAxis: config.yAxis });
      return null;
    }

    // Get all rows with valid data - more lenient filtering for pie charts
    const validRows = data.rows.filter(row => {
      const xVal = row[xIndex];
      const yVal = row[yIndex];
      
      // For pie charts, we need at least a label (x value)
      const hasValidLabel = xVal !== undefined && xVal !== null && xVal !== '';
      
      // For y value, accept numbers or convertible strings
      const yNum = Number(yVal);
      const hasValidValue = !isNaN(yNum) && yNum !== 0;
      
      return hasValidLabel && (config.type === 'pie' ? hasValidValue : hasValidValue || yVal !== '');
    });
    
    if (validRows.length === 0) {
      console.log('No valid rows found, trying with all data');
      // Fallback: try with all rows that have at least a label
      const fallbackRows = data.rows.filter(row => {
        const xVal = row[xIndex];
        return xVal !== undefined && xVal !== null && xVal !== '';
      });
      
      if (fallbackRows.length === 0) {
        console.log('No rows with valid labels found');
        return null;
      }
      
      // Use fallback rows
      const xValues = fallbackRows.map(row => String(row[xIndex]).trim());
      const yValues = fallbackRows.map(row => {
        const val = Number(row[yIndex]);
        return isNaN(val) ? 1 : Math.abs(val) || 1; // Use 1 as default for pie charts
      });
      
      return { xValues, yValues };
    }
    
    console.log('Valid rows:', validRows.length);
    
    // For pie charts, we need to aggregate data by labels
    if (config.type === 'pie') {
      const aggregated = new Map<string, number>();
      validRows.forEach(row => {
        const label = String(row[xIndex]).trim();
        const value = Number(row[yIndex]) || 0;
        const numValue = isNaN(value) ? 1 : Math.abs(value) || 1;
        aggregated.set(label, (aggregated.get(label) || 0) + numValue);
      });
      
      const filteredEntries = Array.from(aggregated.entries());
      
      if (filteredEntries.length === 0) {
        console.log('No aggregated data, using raw data');
        // Fallback to raw data
        const xValues = validRows.slice(0, 10).map(row => String(row[xIndex]).trim());
        const yValues = validRows.slice(0, 10).map(row => {
          const val = Number(row[yIndex]);
          return isNaN(val) ? 1 : Math.abs(val) || 1;
        });
        return { xValues, yValues };
      }
      
      const pieLabels = filteredEntries.map(([label, _]) => label);
      const pieValues = filteredEntries.map(([_, value]) => value);
      
      console.log('Pie chart data:', { pieLabels, pieValues });
      return { xValues: pieLabels, yValues: pieValues };
    }

    // For other chart types
    const xValues = validRows.map(row => String(row[xIndex]).trim());
    const yValues = validRows.map(row => {
      const val = Number(row[yIndex]);
      return isNaN(val) ? 0 : val;
    });
    
    console.log('Chart data:', { xValues: xValues.slice(0, 5), yValues: yValues.slice(0, 5) });
    return { xValues, yValues };
  }, [data, config]);

  const downloadChart = async (format: 'png' | 'pdf') => {
    if (isDownloading) return;
    
    setIsDownloading(true);
    
    try {
      const element = document.querySelector('.js-plotly-plot') as any;
      if (!element) {
        throw new Error('Chart element not found');
      }

      const filename = `${config.title.replace(/\s+/g, '_')}`;
      
      if (format === 'pdf') {
        // Generate PDF using html2canvas and jsPDF
        try {
          // Create canvas from the chart element
          const canvas = await html2canvas(element, {
            width: 1200,
            height: 800,
            backgroundColor: '#ffffff',
            scale: 2, // Higher resolution
            useCORS: true,
            allowTaint: true
          });
          
          // Create PDF
          const pdf = new jsPDF({
            orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
            unit: 'mm',
            format: 'a4'
          });
          
          // Calculate dimensions to fit A4
          const pdfWidth = pdf.internal.pageSize.getWidth();
          const pdfHeight = pdf.internal.pageSize.getHeight();
          const canvasAspectRatio = canvas.width / canvas.height;
          const pdfAspectRatio = pdfWidth / pdfHeight;
          
          let imgWidth, imgHeight;
          if (canvasAspectRatio > pdfAspectRatio) {
            imgWidth = pdfWidth - 20; // 10mm margin on each side
            imgHeight = imgWidth / canvasAspectRatio;
          } else {
            imgHeight = pdfHeight - 20; // 10mm margin on top and bottom
            imgWidth = imgHeight * canvasAspectRatio;
          }
          
          const x = (pdfWidth - imgWidth) / 2;
          const y = (pdfHeight - imgHeight) / 2;
          
          // Add title
          pdf.setFontSize(16);
          pdf.setTextColor(40, 40, 40);
          pdf.text(config.title, pdfWidth / 2, 15, { align: 'center' });
          
          // Add chart image
          const imgData = canvas.toDataURL('image/png', 1.0);
          pdf.addImage(imgData, 'PNG', x, y + 10, imgWidth, imgHeight);
          
          // Add metadata
          pdf.setFontSize(8);
          pdf.setTextColor(100, 100, 100);
          const currentDate = new Date().toLocaleDateString();
          pdf.text(`Generated on ${currentDate}`, 10, pdfHeight - 5);
          pdf.text(`X-Axis: ${config.xAxis} | Y-Axis: ${config.yAxis}`, pdfWidth - 10, pdfHeight - 5, { align: 'right' });
          
          // Save PDF
          pdf.save(`${filename}.pdf`);
          
        } catch (pdfError) {
          console.error('PDF generation failed:', pdfError);
          alert('PDF generation failed. Downloading as PNG instead.');
          // Fallback to PNG if PDF fails
          await (window as any).Plotly.downloadImage(element, {
            format: 'png',
            width: 1200,
            height: 800,
            filename: `${filename}.png`
          });
        }
      } else {
        // For PNG
        await (window as any).Plotly.downloadImage(element, {
          format: 'png',
          width: 1200,
          height: 800,
          filename: `${filename}.png`
        });
      }
    } catch (error) {
      console.error('Download failed:', error);
      alert('Download failed. Please try again or use PNG format.');
    } finally {
      setIsDownloading(false);
    }
  };

  if (!chartData) {
    return (
      <div className="text-center py-8 text-gray-500">
        <div className="p-8 bg-gray-50 rounded-lg">
          <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p className="text-lg font-medium mb-2">Unable to generate chart</p>
          <p className="text-sm">
            Please ensure you have selected valid X and Y axes with appropriate data types.
            <br />
            X-Axis: {config.xAxis || 'Not selected'} | Y-Axis: {config.yAxis || 'Not selected'}
          </p>
        </div>
      </div>
    );
  }

  const getPlotData = () => {
    const { xValues, yValues } = chartData;
    
    switch (config.type) {
      case 'bar':
        return [{
          x: xValues,
          y: yValues,
          type: 'bar' as const,
          marker: { 
            color: config.colors?.[0] || '#2563eb',
            line: { color: '#ffffff', width: 1 }
          }
        }];
      
      case 'line':
        return [{
          x: xValues,
          y: yValues,
          type: 'scatter' as const,
          mode: 'lines+markers' as const,
          line: { color: config.colors?.[0] || '#7c3aed', width: 3 },
          marker: { color: config.colors?.[0] || '#7c3aed', size: 8 }
        }];
      
      case 'pie':
        return [{
          labels: xValues,
          values: yValues,
          type: 'pie' as const,
          hole: 0.4,
          marker: { 
            colors: config.colors || [
              '#2563eb', '#7c3aed', '#dc2626', '#ea580c', 
              '#ca8a04', '#16a34a', '#0891b2', '#c026d3',
              '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'
            ],
            line: { color: '#ffffff', width: 2 }
          },
          textinfo: 'label+percent+value',
          textposition: 'auto',
          textfont: { size: 14, color: '#1f2937', family: 'Arial, sans-serif' },
          hovertemplate: '<b>%{label}</b><br>Value: %{value}<br>Percentage: %{percent}<br><extra></extra>',
          pull: xValues.map(() => 0.05),
          sort: false
        }];
      
      case 'scatter':
        return [{
          x: xValues,
          y: yValues,
          type: 'scatter' as const,
          mode: 'markers' as const,
          marker: { 
            color: config.colors?.[0] || '#dc2626',
            size: 8,
            opacity: 0.7
          }
        }];
      
      case '3d-column':
        return [{
          x: xValues,
          y: yValues,
          z: yValues.map((_, i) => i),
          type: 'scatter3d' as const,
          mode: 'markers' as const,
          marker: {
            size: yValues.map(v => Math.max(Math.abs(v) / Math.max(...yValues.map(Math.abs)) * 15 + 5, 8)),
            color: yValues,
            colorscale: 'Blues',
            opacity: 0.8
          },
          text: xValues,
          textposition: 'middle center',
          hovertemplate: '<b>%{text}</b><br>Value: %{y}<br><extra></extra>'
        }];
      
      case '3d-bar':
        // Create 3D bar chart using mesh3d
        const barData = xValues.map((label, i) => {
          const height = yValues[i];
          const x = i;
          const y = 0;
          const z = 0;
          
          return {
            x: [x, x+0.8, x+0.8, x, x, x+0.8, x+0.8, x],
            y: [y, y, y+0.8, y+0.8, y, y, y+0.8, y+0.8],
            z: [z, z, z, z, height, height, height, height],
            i: [7, 0, 0, 0, 4, 4, 6, 6, 4, 0, 3, 2],
            j: [3, 4, 1, 2, 5, 6, 5, 2, 0, 1, 6, 3],
            k: [0, 7, 2, 3, 6, 7, 1, 1, 5, 5, 7, 6],
            type: 'mesh3d' as const,
            opacity: 0.7,
            color: config.colors?.[i % (config.colors?.length || 4)] || '#2563eb',
            hovertemplate: `<b>${label}</b><br>Value: ${height}<br><extra></extra>`
          };
        });
        
        return [{
          x: xValues.map((_, i) => i + 0.4),
          y: yValues.map(() => 0.4),
          z: yValues,
          type: 'bar' as const,
          marker: {
            color: yValues,
            colorscale: 'Viridis',
            opacity: 0.8
          }
        }];
      
      default:
        return [];
    }
  };

  const getLayout = () => {
    const baseLayout = {
      title: {
        text: config.title,
        font: { size: 18, color: '#1f2937' }
      },
      paper_bgcolor: 'rgba(0,0,0,0)',
      plot_bgcolor: 'rgba(0,0,0,0)',
      font: { color: '#374151' },
      margin: { t: 60, r: 40, b: 60, l: 60 }
    };

    if (config.type === '3d-column' || config.type === '3d-bar') {
      return {
        ...baseLayout,
        scene: {
          xaxis: { 
            title: config.xAxis,
            backgroundcolor: 'rgba(0,0,0,0)',
            gridcolor: '#e5e7eb',
            showbackground: true
          },
          yaxis: { 
            title: config.type === '3d-column' ? 'Index' : 'Width',
            backgroundcolor: 'rgba(0,0,0,0)',
            gridcolor: '#e5e7eb',
            showbackground: true
          },
          zaxis: { 
            title: config.yAxis,
            backgroundcolor: 'rgba(0,0,0,0)',
            gridcolor: '#e5e7eb',
            showbackground: true
          },
          camera: {
            eye: { x: 1.5, y: 1.5, z: 1.5 }
          }
        }
      };
    }

    if (config.type === 'pie') {
      return {
        ...baseLayout,
        showlegend: true,
        legend: {
          orientation: 'v',
          x: 1.02,
          y: 0.5
        }
      };
    }

    return {
      ...baseLayout,
      xaxis: { 
        title: config.xAxis,
        gridcolor: '#e5e7eb'
      },
      yaxis: { 
        title: config.yAxis,
        gridcolor: '#e5e7eb'
      }
    };
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h4 className="text-lg font-semibold text-gray-900">Chart Preview</h4>
        <div className="flex space-x-2">
          <button
            onClick={() => downloadChart('png')}
            disabled={isDownloading}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors text-sm ${
              isDownloading 
                ? 'bg-gray-400 text-gray-200 cursor-not-allowed' 
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            <Download className="h-4 w-4" />
            <span>{isDownloading ? 'Downloading...' : 'PNG'}</span>
          </button>
          <button
            onClick={() => downloadChart('pdf')}
            disabled={isDownloading}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors text-sm ${
              isDownloading 
                ? 'bg-gray-400 text-gray-200 cursor-not-allowed' 
                : 'bg-purple-600 text-white hover:bg-purple-700'
            }`}
          >
            <Download className="h-4 w-4" />
            <span>{isDownloading ? 'Downloading...' : 'PDF'}</span>
          </button>
        </div>
      </div>
      
      <div className="bg-gray-50 rounded-lg p-4">
        <Plot
          data={getPlotData()}
          layout={getLayout()}
          config={{
            responsive: true,
            displayModeBar: true,
            modeBarButtonsToRemove: ['pan2d', 'lasso2d', 'select2d'],
            displaylogo: false
          }}
          style={{ width: '100%', height: '500px' }}
        />
      </div>
    </div>
  );
};