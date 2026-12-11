import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import BackendStatus from './BackendStatus';
import { fetchHealth } from '../../lib/api';

vi.mock('../../lib/api', () => ({ fetchHealth: vi.fn() }));

afterEach(() => vi.clearAllMocks());

describe('BackendStatus', () => {
  it('shows connected when the API and database are healthy', async () => {
    vi.mocked(fetchHealth).mockResolvedValue({
      ok: true,
      body: {
        status: 'healthy',
        uptime: 1,
        timestamp: new Date().toISOString(),
        environment: 'test',
        db: 'healthy',
      },
    });

    render(<BackendStatus />);

    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('ارتباط با سرور برقرار است'),
    );
  });

  it('shows offline when the health endpoint cannot be reached', async () => {
    vi.mocked(fetchHealth).mockRejectedValue(new Error('offline'));

    render(<BackendStatus />);

    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('ارتباط با سرور برقرار نیست'),
    );
  });
});
