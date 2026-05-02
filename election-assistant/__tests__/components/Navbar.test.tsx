import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Navbar } from '../../app/components/Navbar';
import { useRouter } from 'next/navigation';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

describe('Navbar component', () => {
  const mockOnMenuClick = jest.fn();
  const mockPush = jest.fn();

  beforeEach(() => {
    (useRouter as jest.Mock).mockReturnValue({ push: mockPush });
    jest.clearAllMocks();
  });

  it('renders search input and logo text', () => {
    render(<Navbar onMenuClick={mockOnMenuClick} />);
    expect(screen.getByPlaceholderText(/Search election updates/i)).toBeInTheDocument();
    expect(screen.getByText('Ajeet Kumar')).toBeInTheDocument();
  });

  it('calls onMenuClick when menu button is clicked', () => {
    render(<Navbar onMenuClick={mockOnMenuClick} />);
    const menuButton = screen.getByLabelText(/Open sidebar menu/i);
    fireEvent.click(menuButton);
    expect(mockOnMenuClick).toHaveBeenCalled();
  });

  it('updates search query state on input change', () => {
    render(<Navbar onMenuClick={mockOnMenuClick} />);
    const input = screen.getByPlaceholderText(/Search election updates/i);
    fireEvent.change(input, { target: { value: 'test search' } });
    expect(input).toHaveValue('test search');
  });

  it('toggles profile menu when clicked', async () => {
    render(<Navbar onMenuClick={mockOnMenuClick} />);
    const profileButton = screen.getByLabelText(/Open user menu/i);
    
    fireEvent.click(profileButton);
    expect(screen.getByText('Profile Settings')).toBeInTheDocument();
    expect(screen.getByText('Logout')).toBeInTheDocument();
    
    fireEvent.click(profileButton);
    await waitFor(() => {
      expect(screen.queryByText('Profile Settings')).not.toBeInTheDocument();
    });
  });
});
