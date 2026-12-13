'use client';
import { useEffect, useState } from 'react';
import { IWorkOrder } from '@/types/IWorkOrder';
import { useWorkOrderStore } from '@/store/useWorkOrderStore';
import { CardWorkOrder } from '@/components/UI/CardWorkOrder';

interface Props {
   vehicleId: string;
   companyId: string;
}

export default function UpcomingService({ vehicleId, companyId }: Props) {
   const workOrders = useWorkOrderStore((s) => s.workOrders);
   const fetchAllWorkOrders = useWorkOrderStore((s) => s.fetchAllWorkOrders);
   const getNotYetDueWorkOrders = useWorkOrderStore((s) => s.getNotYetDueWorkOrders);
   const [list, setList] = useState<IWorkOrder[]>([]);
   const [loading, setLoading] = useState(true);

   useEffect(() => {
      if (!companyId) return;
      fetchAllWorkOrders(companyId)
         .catch(console.error)
         .finally(() => setLoading(false));
   }, [companyId]);

   useEffect(() => {
      setList(getNotYetDueWorkOrders(vehicleId));
   }, [workOrders, vehicleId]);

   if (loading) return null;
   if (!list.length) return <p className="text-gray-500">No upcoming service scheduled</p>;

   return (
      <ul className="space-y-3">
         {list.map((wo) => (
            <li key={wo._id}>
               <CardWorkOrder wo={wo} companyId={companyId} />
            </li>
         ))}
      </ul>
   );
}
