import BulkUpload from '@/components/admin/BulkUpload';

import { requireAdminPage } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Bulk upload' };

export default async function BulkPage() {
  await requireAdminPage();
  return <BulkUpload />;
}
