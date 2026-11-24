import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAdminAuth } from './useAdminAuth';

describe('useAdminAuth', () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.stubEnv('VITE_ADMIN_PASSWORD', 'test-password-123');
  });

  it('retourne isAuthenticated false par défaut', () => {
    const { result } = renderHook(() => useAdminAuth());
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('authentifie avec le bon mot de passe', () => {
    const { result } = renderHook(() => useAdminAuth());
    act(() => {
      const success = result.current.login('test-password-123');
      expect(success).toBe(true);
    });
    expect(result.current.isAuthenticated).toBe(true);
  });

  it('refuse un mauvais mot de passe', () => {
    const { result } = renderHook(() => useAdminAuth());
    act(() => {
      const success = result.current.login('mauvais-mot-de-passe');
      expect(success).toBe(false);
    });
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('déconnecte correctement', () => {
    const { result } = renderHook(() => useAdminAuth());
    act(() => {
      result.current.login('test-password-123');
    });
    expect(result.current.isAuthenticated).toBe(true);
    act(() => {
      result.current.logout();
    });
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('persiste la session dans sessionStorage', () => {
    const { result } = renderHook(() => useAdminAuth());
    act(() => {
      result.current.login('test-password-123');
    });
    expect(sessionStorage.getItem('rdb_admin_auth')).toBe('true');
  });
});
