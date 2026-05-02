import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Sidebar } from '../../app/components/Sidebar';
import { usePathname, useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  usePathname: jest.fn(),
  useRouter: jest.fn(),
}));

// Framer motion is mocked in jest.setup.ts

describe('Sidebar Component', () => {
  const mockSetIsOpen = jest.fn();
  const mockRouterPush = jest.fn();

  beforeEach(() => {
    (usePathname as jest.Mock).mockReturnValue('/dashboard');
    (useRouter as jest.Mock).mockReturnValue({ push: mockRouterPush });
    jest.clearAllMocks();
  });

  it('renders correctly when open', () => {
    render(<Sidebar isOpen={true} setIsOpen={mockSetIsOpen} />);
    expect(screen.getByText('VoteSmart')).toBeInTheDocument();
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('AI Assistant')).toBeInTheDocument();
  });

  it('calls setIsOpen(false) when close button is clicked', () => {
    render(<Sidebar isOpen={true} setIsOpen={mockSetIsOpen} />);
    const closeButton = screen.getByLabelText('Close sidebar menu');
    fireEvent.click(closeButton);
    expect(mockSetIsOpen).toHaveBeenCalledWith(false);
  });

  it('highlights the active link', () => {
    (usePathname as jest.Mock).mockReturnValue('/chat');
    render(<Sidebar isOpen={true} setIsOpen={mockSetIsOpen} />);
    
    // Find by text and then find the container div that should have the class
    const aiAssistantLink = screen.getByText('AI Assistant').closest('div.group');
    const dashboardLink = screen.getByText('Dashboard').closest('div.group');

    expect(aiAssistantLink).toHaveClass('bg-indigo-600');
    expect(dashboardLink).not.toHaveClass('bg-indigo-600');
  });

  it('handles logout correctly', async () => {
    (signOut as jest.Mock).mockResolvedValueOnce(undefined);
    render(<Sidebar isOpen={true} setIsOpen={mockSetIsOpen} />);
    
    const logoutButton = screen.getByLabelText('Log out of application');
    fireEvent.click(logoutButton);

    await waitFor(() => {
      expect(signOut).toHaveBeenCalled();
      expect(mockRouterPush).toHaveBeenCalledWith('/login');
    });
  });

  it('hides on mobile when isOpen is false', () => {
    render(<Sidebar isOpen={false} setIsOpen={mockSetIsOpen} />);
    const sidebar = screen.getByRole('navigation', { name: 'Main sidebar navigation' });
    expect(sidebar).toHaveClass('-translate-x-full');
  });
});
