import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Schools from './Schools';
import { fetchSchools } from '../lib/api';
import type { School } from '../types/school.type';

vi.mock('../lib/api', () => ({ fetchSchools: vi.fn(), fetchSchool: vi.fn() }));

const school = {
  name: 'دبیرستان نمونه', slug: 'sample-school', type: 'public', gender: 'mixed' as const,
  district: { name: 'منطقه مرکزی', number: 2 }, levels: ['متوسطه دوم'],
} satisfies School;

function renderSchools(initialEntry = '/schools') {
  return render(<MemoryRouter initialEntries={[initialEntry]}><Schools /></MemoryRouter>);
}

describe('School discovery page', () => {
  beforeEach(() => vi.mocked(fetchSchools).mockReset());

  it('shows API school results using the existing card without fabricating ratings', async () => {
    vi.mocked(fetchSchools).mockResolvedValue({ items: [school], pagination: { page: 1, limit: 12, total: 1, pages: 1 } });
    renderSchools();
    expect(await screen.findByText('دبیرستان نمونه')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'جزئیات مدرسه دبیرستان نمونه' })).toHaveAttribute('href', '/schools/sample-school');
    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });

  it('shows loading skeletons and an empty state', async () => {
    let resolve!: (value: { items: never[]; pagination: { page: number; limit: number; total: number; pages: number } }) => void;
    vi.mocked(fetchSchools).mockReturnValue(new Promise((done) => { resolve = done; }));
    renderSchools();
    expect(await screen.findByLabelText('در حال بارگذاری مدارس')).toBeInTheDocument();
    resolve({ items: [], pagination: { page: 1, limit: 12, total: 0, pages: 0 } });
    expect(await screen.findByText('مدرسه‌ای با این مشخصات پیدا نشد.')).toBeInTheDocument();
  });

  it('shows an honest API error and retries on request', async () => {
    vi.mocked(fetchSchools).mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({ items: [], pagination: { page: 1, limit: 12, total: 0, pages: 0 } });
    renderSchools();
    expect(await screen.findByText('دریافت اطلاعات مدارس ناموفق بود.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'تلاش دوباره' }));
    await waitFor(() => expect(fetchSchools).toHaveBeenCalledTimes(2));
    expect(await screen.findByText('مدرسه‌ای با این مشخصات پیدا نشد.')).toBeInTheDocument();
  });

  it('requests a combined query after entering search text', async () => {
    vi.mocked(fetchSchools).mockResolvedValue({ items: [], pagination: { page: 1, limit: 12, total: 0, pages: 0 } });
    renderSchools();
    await waitFor(() => expect(fetchSchools).toHaveBeenCalled());
    fireEvent.change(screen.getByRole('searchbox', { name: 'نام مدرسه' }), { target: { value: 'نمونه' } });
    await waitFor(() => expect(fetchSchools).toHaveBeenLastCalledWith(expect.objectContaining({ search: 'نمونه' }), expect.any(AbortSignal)));
  });
});
