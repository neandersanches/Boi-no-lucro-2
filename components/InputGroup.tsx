
import React from 'react';

interface InputGroupProps {
  label: string;
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  prefix?: string;
  suffix?: string;
  icon?: React.ReactNode;
  accentColor?: 'blue' | 'emerald';
}

export const InputGroup: React.FC<InputGroupProps> = ({
  label, id, value, onChange, placeholder, prefix, suffix, icon, accentColor = 'blue'
}) => {
  const ringColor = accentColor === 'emerald' ? 'focus:ring-emerald-500 focus:border-emerald-500' : 'focus:ring-blue-500 focus:border-blue-500';

  return (
    <div className="w-full">
      <label htmlFor={id} className="block text-sm font-semibold text-slate-600 mb-1.5">
        {label}
      </label>
      <div className="relative">
        {prefix && (
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <span className="text-slate-400 font-medium">{prefix}</span>
          </div>
        )}
        {icon && !prefix && (
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <span className="text-slate-400">{icon}</span>
          </div>
        )}
        <input
          type="number"
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`block w-full rounded-xl border-slate-200 bg-slate-50 ${prefix || icon ? 'pl-8' : 'pl-4'} ${suffix ? 'pr-10' : 'pr-4'} py-3 text-slate-800 placeholder-slate-400 transition-all border outline-none shadow-sm ${ringColor}`}
          placeholder={placeholder}
        />
        {suffix && (
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
            <span className="text-slate-400 font-medium text-sm">{suffix}</span>
          </div>
        )}
      </div>
    </div>
  );
};
