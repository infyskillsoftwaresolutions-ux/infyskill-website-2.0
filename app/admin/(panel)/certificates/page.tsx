import { Suspense } from 'react';
import CertificatesManager from '@/components/admin/CertificatesManager';

import { requireAdminPage } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Certificates' };

export default async function CertificatesPage() {
  await requireAdminPage();
  return (
    <Suspense>
      <CertificatesManager />
    </Suspense>
  );
}
