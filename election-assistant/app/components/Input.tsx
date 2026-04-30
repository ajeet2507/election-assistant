import React, { InputHTMLAttributes, forwardRef } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({ label, error, className = '', id, ...props }, ref) => {
  const inputId = id || label.toLowerCase().replace(/\s+/g, '-');
  
  return (
    <div className="w-full">
      <label htmlFor={inputId} className="block text-sm font-semibold text-gray-700 mb-1.5 tracking-tight">
        {label}
      </label>
      <input
        id={inputId}
        ref={ref}
        className={`appearance-none block w-full px-4 py-3 bg-white/50 backdrop-blur-sm border rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-4 sm:text-sm transition-all duration-300 ease-out ${
          error 
            ? 'border-red-300 text-red-900 focus:ring-red-500/20 focus:border-red-500' 
            : 'border-gray-200 focus:ring-blue-500/20 focus:border-blue-500 hover:border-gray-300 hover:bg-white'
        } ${className}`}
        {...props}
      />
      <div className={`overflow-hidden transition-all duration-300 ease-out ${error ? 'max-h-10 opacity-100 mt-2' : 'max-h-0 opacity-0 mt-0'}`}>
        {error && (
          <p className="text-sm text-red-500 font-medium tracking-tight" id={`${inputId}-error`}>
            {error}
          </p>
        )}
      </div>
    </div>
  );
});

Input.displayName = 'Input';
