import React, { useState, useEffect } from 'react';
import { ExcelData, AIInsight } from '../../types';
import { Brain, TrendingUp, AlertTriangle, FileText, Lightbulb, Loader } from 'lucide-react';

interface AIInsightsProps {
  data: ExcelData;
}

export const AIInsights: React.FC<AIInsightsProps> = ({ data }) => {
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    generateInsights();
  }, [data]);

  const generateInsights = async () => {
    setLoading(true);
    
    // Simulate AI processing time
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Generate mock insights based on data analysis
    const mockInsights: AIInsight[] = [
      {
        id: '1',
        type: 'trend',
        title: 'Upward Trend Detected',
        description: `Analysis shows a consistent upward trend in ${data.headers[1] || 'values'} over the dataset. The trend indicates a 15% increase pattern.`,
        confidence: 0.87,
        data: { trend: 'upward', percentage: 15 }
      },
      {
        id: '2',
        type: 'anomaly',
        title: 'Data Anomalies Found',
        description: `Detected 3 potential outliers in the dataset that may require attention. These values are significantly different from the normal pattern.`,
        confidence: 0.92,
        data: { outliers: 3, threshold: 2.5 }
      },
      {
        id: '3',
        type: 'summary',
        title: 'Dataset Summary',
        description: `Your dataset contains ${data.rows.length} records with ${data.headers.length} columns. The data quality appears to be high with minimal missing values.`,
        confidence: 0.95,
        data: { quality: 'high', completeness: 0.98 }
      },
      {
        id: '4',
        type: 'recommendation',
        title: 'Visualization Recommendation',
        description: `Based on your data structure, a combination of bar charts and line graphs would best represent the trends and distributions in your dataset.`,
        confidence: 0.83,
        data: { recommended: ['bar', 'line'], reason: 'mixed_data_types' }
      }
    ];
    
    setInsights(mockInsights);
    setLoading(false);
  };

  const getInsightIcon = (type: AIInsight['type']) => {
    switch (type) {
      case 'trend':
        return <TrendingUp className="h-5 w-5" />;
      case 'anomaly':
        return <AlertTriangle className="h-5 w-5" />;
      case 'summary':
        return <FileText className="h-5 w-5" />;
      case 'recommendation':
        return <Lightbulb className="h-5 w-5" />;
      default:
        return <Brain className="h-5 w-5" />;
    }
  };

  const getInsightColor = (type: AIInsight['type']) => {
    switch (type) {
      case 'trend':
        return 'text-green-600 bg-green-50';
      case 'anomaly':
        return 'text-orange-600 bg-orange-50';
      case 'summary':
        return 'text-blue-600 bg-blue-50';
      case 'recommendation':
        return 'text-purple-600 bg-purple-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) return 'text-green-600 bg-green-100';
    if (confidence >= 0.7) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg">
            <Brain className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-900">AI Insights</h3>
            <p className="text-sm text-gray-600">Powered by advanced analytics</p>
          </div>
        </div>
      </div>

      <div className="p-6">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Loader className="h-8 w-8 animate-spin text-purple-600 mx-auto mb-4" />
              <p className="text-gray-600">Analyzing your data...</p>
              <p className="text-sm text-gray-500 mt-1">This may take a few moments</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {insights.map((insight) => (
              <div
                key={insight.id}
                className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${getInsightColor(insight.type)}`}>
                      {getInsightIcon(insight.type)}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{insight.title}</h4>
                      <span className="text-xs text-gray-500 capitalize">{insight.type}</span>
                    </div>
                  </div>
                  
                  <div className={`px-2 py-1 rounded-full text-xs font-medium ${getConfidenceColor(insight.confidence)}`}>
                    {Math.round(insight.confidence * 100)}% confidence
                  </div>
                </div>
                
                <p className="text-gray-700 text-sm leading-relaxed">
                  {insight.description}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};