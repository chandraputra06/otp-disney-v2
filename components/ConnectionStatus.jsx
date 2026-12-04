import { Suspense } from 'react';

async function Badge({ check, verified }) {
  const status = await check;

  const [label, tone] = status === 'disconnected' ? ['Terputus', ' disconnected']
    : !verified ? ['Perlu diperiksa', '']
    : status === 'connected' ? ['Terhubung', ' connected']
    : ['Belum bisa dicek', ''];

  return <span className={'connection-status' + tone}>{label}</span>;
}

export function ConnectionBadge({ check, verified }) {
  if (!check) return <span className="connection-status">Belum terhubung</span>;

  return (
    <Suspense fallback={<span className="connection-status">Mengecek…</span>}>
      <Badge check={check} verified={verified} />
    </Suspense>
  );
}

async function Warning({ connections }) {
  const statuses = await Promise.all(connections.map(({ check }) => check));
  const names = connections.filter((_, index) => statuses[index] === 'disconnected').map(({ name }) => name);

  if (!names.length) return null;

  return (
    <p role="alert" className="notice disconnected">
      <strong>{names.length} akun terputus dari Gmail: {names.join(', ')}.</strong>{' '}
      Klik Hubungkan ulang Gmail pada kartunya supaya kode bisa diambil lagi.
    </p>
  );
}

export function DisconnectedWarning({ connections }) {
  return <Suspense fallback={null}><Warning connections={connections} /></Suspense>;
}
