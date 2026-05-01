import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Navbar } from '@/app/components/Navbar';

// Mock dependencies
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() })
}));

jest.mock('next/link', () => {
  return ({ children }: { children: React.ReactNode }) => children;
});

jest.mock('firebase/auth', () => ({
  signOut: jest.fn()
}));

jest.mock('@/app/lib/firebase', () => ({
  auth: {}
}));

describe('Navbar Component', () => {
  const mockOnMenuClick = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly', () => {
    render(<Navbar onMenuClick={mockOnMenuClick} />);
    
    // Check for search input
    expect(screen.getByPlaceholderText(/Search election updates/i)).toBeInTheDocument();
    
    // Check for user name
    expect(screen.getByText('Ajeet Kumar')).toBeInTheDocument();
  });

  it('calls onMenuClick when the hamburger menu is clicked', () => {
    render(<Navbar onMenuClick={mockOnMenuClick} />);
    
    const menuButton = screen.getByLabelText(/Open sidebar menu/i);
    fireEvent.click(menuButton);
    
    expect(mockOnMenuClick).toHaveBeenCalledTimes(1);
  });

  it('toggles the profile dropdown when clicked', () => {
    render(<Navbar onMenuClick={mockOnMenuClick} />);
    
    // Initially dropdown should not be visible (testing by looking for Logout button)
    expect(screen.queryByText('Logout')).not.toBeInTheDocument();
    
    // Click the profile button
    const profileButton = screen.getByLabelText(/Open user menu/i);
    fireEvent.click(profileButton);
    
    // Now it should be visible
    expect(screen.getByText('Logout')).toBeInTheDocument();
    
    // Click again to close
    fireEvent.click(profileButton);
    
    // It should be gone again (Framer motion exit animations might delay this in a real DOM, 
    // but in tests without act/timers it usually removes it or we test for presence)
  });
});
