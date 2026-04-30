"use client";

import React from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  className?: string;
}

export const DashboardCard: React.FC<CardProps> = ({ title, value, subtitle, icon, trend, className = '' }) => {
  return (
    <motion.div
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className={`glass-card p-6 rounded-[2rem] group transition-all duration-300 ${className}`}
    >
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-2xl bg-indigo-50 text-indigo-600 transition-colors duration-300 group-hover:bg-indigo-600 group-hover:text-white`}>
          {icon}
        </div>
        {trend && (
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
            trend.isPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
          }`}>
            {trend.value}
          </span>
        )}
      </div>
      
      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">{title}</h3>
        <div className="flex items-baseline space-x-2">
          <span className="text-3xl font-bold text-slate-900 tracking-tight">{value}</span>
        </div>
        {subtitle && (
          <p className="text-sm text-slate-400 font-medium">{subtitle}</p>
        )}
      </div>
    </motion.div>
  );
};
