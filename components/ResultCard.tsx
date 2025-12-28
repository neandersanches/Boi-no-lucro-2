
import React from 'react';

interface ResultCardProps {
  label: string;
  value: string;
  icon?: React.ReactNode;
}

export const ResultCard: React.FC<ResultCardProps> = ({ label, value, icon }) => {
  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center gap-3 mb-2">
        {icon && <div className="text-blue-500 bg-blue-50 p-2 rounded-lg">{icon}</div>}
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</p>
      </div>
      <p className="text-xl lg:text-2xl font-extrabold text-blue-900 truncate">
        {value}
      </p>
    </div>
  );
};
