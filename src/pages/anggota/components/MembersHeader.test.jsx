import { render, screen, fireEvent } from '@testing-library/react';
import MembersHeader from './MembersHeader';

describe('MembersHeader', () => {
  it('renders global search input', () => {
    render(<MembersHeader onImport={() => {}} onExport={() => {}} disableExport={false} selectedCount={0} onDeleteBatch={() => {}} />);
    const searchInput = screen.getByPlaceholderText('Cari anggota, NIK, transaksi, atau menu...');
    expect(searchInput).toBeInTheDocument();
  });

  it('simulates Ctrl+K shortcut on Enter key', () => {
    render(<MembersHeader onImport={() => {}} onExport={() => {}} disableExport={false} selectedCount={0} onDeleteBatch={() => {}} />);
    const searchInput = screen.getByPlaceholderText('Cari anggota, NIK, transaksi, atau menu...');
    fireEvent.keyDown(searchInput, { key: 'Enter' });
    // Simulate copy command (no visual change expected)
    expect(screen.getByText('Cari anggota, NIK, transaksi, atau menu...')).toBeInTheDocument();
  });

  it('shows delete button when selectedCount > 0', () => {
    render(<MembersHeader onDeleteBatch={() => {}} selectedCount={1} />);
    const deleteButton = screen.getByText('Hapus (1) Anggota');
    expect(deleteButton).toBeInTheDocument();
  });
});