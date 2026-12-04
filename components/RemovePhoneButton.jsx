'use client';
import { useTransition } from 'react';
import { removePhone } from '@/app/admin/actions';

// type="button" supaya tombol Enter di form akun tetap menyimpan, bukan menghapus nomor.
export default function RemovePhoneButton({ accountId, phone, email }) {
  const [pending, startTransition] = useTransition();

  function remove() {
    if (!window.confirm('Hapus nomor ' + phone + '? Setelah ini, kode hanya bisa dicari dengan ' + email + '.')) return;
    startTransition(() => removePhone(accountId));
  }

  return (
    <button type="button" className="remove-phone" disabled={pending} onClick={remove} aria-label={'Hapus nomor ' + phone}>
      {pending ? 'Menghapus…' : 'Hapus'}
    </button>
  );
}
