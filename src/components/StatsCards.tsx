import React from 'react';
import { StatCard } from '../types';
import { 
  Database, 
  BarChart3, 
  TrendingUp, 
  Calculator,
  TrendingDown,
  Minus
} from 'lucide-react';

interface StatsCardsProps {
  stats: StatCard[];
}

const iconMap = {
  Database,
  BarChart3,
  TrendingUp,
  Calculator,
  TrendingDown,
  Minus
};

export const StatsCards: React.FC<StatsCardsProps> = ({ stats }) => {
  const getChangeIcon = (changeType: StatCard['changeType']) => {
    switch (changeType) {
      case 'increase':
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'decrease':
        return <TrendingDown className="h-4 w-4 text-red-500" />;
      default:
        return <Minus className="h-4 w-4 text-gray-500" />;
    }
  };

  const getChangeColor = (changeType: StatCard['changeType']) => {
    switch (changeType) {
      case 'increase':
        return 'text-green-600';
      case 'decrease':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {stats.map((stat, index) => {
        const IconComponent = iconMap[stat.icon as keyof typeof iconMap];
        
        return (
          <div
            key={index}
            className="bg-white rounded-2xl p-6 border border-gray-200 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-50 rounded-xl">
                <IconComponent className="h-6 w-6 text-blue-600" />
              </div>
              <div className="flex items-center space-x-1">
                {getChangeIcon(stat.changeType)}
                <span className={`text-sm font-medium ${getChangeColor(stat.changeType)}`}>
                  {stat.change !== 0 ? `${stat.change > 0 ? '+' : ''}${stat.change}%` : ''}
                </span>
              </div>
            </div>
            
            <div>
              <p className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</p>
              <p className="text-sm text-gray-600">{stat.title}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};