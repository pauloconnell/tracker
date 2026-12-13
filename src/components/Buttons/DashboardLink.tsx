'use client';

import { useCompanyStore } from '@/store/useCompanyStore';

export default function DashboardLink({ fallbackCompanyId }: { fallbackCompanyId: string }) {
   const { activeCompanyId } = useCompanyStore();
   const companyId = activeCompanyId || fallbackCompanyId;

   return (
      <a href={`/protectedPages/${companyId}/dashboard`} className="btn-cta">
         Go to Dashboard
      </a>
   );
}
