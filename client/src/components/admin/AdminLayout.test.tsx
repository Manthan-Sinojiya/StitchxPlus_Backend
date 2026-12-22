import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AdminLayout } from './AdminLayout';
import { authService } from '../../services/authService';

vi.mock('../../services/authService', () => ({
  authService: {
    logout: vi.fn().mockResolvedValue({}),
  },
}));

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('AdminLayout', () => {
  it('renders sidebar brand, nav links, and sticky bottom footer with logout button', () => {
    render(
      <BrowserRouter>
        <AdminLayout>
          <div data-testid="test-content">Dashboard Content</div>
        </AdminLayout>
      </BrowserRouter>,
    );

    // Brand
    expect(screen.getByText('STITCHX')).toBeInTheDocument();
    expect(screen.getByText('Sartorial Backoffice')).toBeInTheDocument();

    // Nav items
    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getByText('Products')).toBeInTheDocument();
    expect(screen.getByText('Orders')).toBeInTheDocument();
    expect(screen.getByText('Audit Logs')).toBeInTheDocument();

    // Sticky bottom elements
    expect(screen.getByText('Live Storefront')).toBeInTheDocument();
    const logoutBtn = screen.getByLabelText('Logout from Admin');
    expect(logoutBtn).toBeInTheDocument();

    // Main content
    expect(screen.getByTestId('test-content')).toBeInTheDocument();
  });

  it('triggers logout when clicking logout button', async () => {
    render(
      <BrowserRouter>
        <AdminLayout>
          <div>Content</div>
        </AdminLayout>
      </BrowserRouter>,
    );

    const logoutBtn = screen.getByLabelText('Logout from Admin');
    fireEvent.click(logoutBtn);

    expect(authService.logout).toHaveBeenCalled();
  });
});
