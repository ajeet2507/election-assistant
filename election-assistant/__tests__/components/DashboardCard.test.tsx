import React from 'react';
import { render, screen } from '@testing-library/react';
import { DashboardCard } from '@/app/components/DashboardCard';

describe('DashboardCard Component', () => {
  it('renders the title and value correctly', () => {
    render(<DashboardCard title="Total Voters" value="1,234" />);
    
    expect(screen.getByText('Total Voters')).toBeInTheDocument();
    expect(screen.getByText('1,234')).toBeInTheDocument();
  });

  it('renders the subtitle when provided', () => {
    render(<DashboardCard title="Active" value="500" subtitle="Currently active users" />);
    
    expect(screen.getByText('Currently active users')).toBeInTheDocument();
  });

  it('renders the trend indicator correctly (positive)', () => {
    render(
      <DashboardCard 
        title="Growth" 
        value="10%" 
        trend={{ value: '+5%', isPositive: true }} 
      />
    );
    
    const trendElement = screen.getByText('+5%');
    expect(trendElement).toBeInTheDocument();
    expect(trendElement).toHaveClass('bg-emerald-50 text-emerald-600');
  });

  it('renders the trend indicator correctly (negative)', () => {
    render(
      <DashboardCard 
        title="Drop" 
        value="5%" 
        trend={{ value: '-2%', isPositive: false }} 
      />
    );
    
    const trendElement = screen.getByText('-2%');
    expect(trendElement).toBeInTheDocument();
    expect(trendElement).toHaveClass('bg-rose-50 text-rose-600');
  });
});
