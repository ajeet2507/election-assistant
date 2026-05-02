import React from 'react';
import { render, screen } from '@testing-library/react';
import { DashboardCard } from '../../app/components/DashboardCard';
import { Calendar } from 'lucide-react';

describe('DashboardCard component', () => {
  it('renders title, value and subtitle correctly', () => {
    render(
      <DashboardCard 
        title="Test Card"
        value="100"
        subtitle="Test subtitle"
        icon={<Calendar data-testid="test-icon" />}
      />
    );

    expect(screen.getByText('Test Card')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
    expect(screen.getByText('Test subtitle')).toBeInTheDocument();
    expect(screen.getByTestId('test-icon')).toBeInTheDocument();
  });

  it('applies correct styling classes', () => {
    const { container } = render(
      <DashboardCard 
        title="Styled Card"
        value="Value"
        subtitle="Sub"
        icon={<Calendar />}
      />
    );

    const card = container.firstChild;
    expect(card).toHaveClass('glass-card');
    expect(card).toHaveClass('rounded-[2rem]');
  });
});
