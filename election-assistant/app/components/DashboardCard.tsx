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

/**
 * DashboardCard component displays a statistical value with an icon and optional trend/subtitle.
 * 
 * @param {string} title - The title of the card.
 * @param {string | number} value - The main numerical or string value.
 * @param {string} [subtitle] - Optional subtitle text.
 * @param {React.ReactNode} [icon] - Optional icon element.
 * @param {Object} [trend] - Optional trend indicator.
 * @param {string} [className] - Optional CSS class for customization.
 */
export const DashboardCard: React.FC<CardProps> = ({ title, value, subtitle, icon, trend, className = '' }) => {
  return (
    <motion.div
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className={`glass-card p-6 rounded-[2rem] group transition-all duration-300 ${className}`}
      role="article"
      aria-labelledby={`card-title-${title.replace(/\s+/g, '-').toLowerCase()}`}
    >
      <div className="flex justify-between items-start mb-4">
        <div 
          className="p-3 rounded-2xl bg-indigo-50 text-indigo-600 transition-colors duration-300 group-hover:bg-indigo-600 group-hover:text-white"
          aria-hidden="true"
        >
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
        <h2 
          id={`card-title-${title.replace(/\s+/g, '-').toLowerCase()}`}
          className="text-sm font-semibold text-slate-500 uppercase tracking-wider"
        >
          {title}
        </h2>
        <div className="flex items-baseline space-x-2">
          <span className="text-3xl font-bold text-slate-900 tracking-tight">{value}</span>
        </div>
        {subtitle && (
          <p className="text-sm text-slate-600 font-medium">{subtitle}</p>
        )}
      </div>
    </motion.div>
  );
};
