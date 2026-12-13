import { create } from 'zustand';
import type { IWorkOrder } from '@/types/IWorkOrder';
import { useCompanyStore } from './useCompanyStore';
import { apiFetch } from '@/lib/utils/apiFetch';

interface WorkOrderState {
   workOrders: IWorkOrder[];
   selectedWorkOrder: IWorkOrder | null;
   // Setters
   setSelectedWorkOrder: (wo: IWorkOrder | null) => void;
   clearSelectedWorkOrder: () => void;
   // Fetchers
   fetchAllWorkOrders: (companyId: string) => Promise<void>;
   fetchWorkOrder: (id: string, companyId: string) => Promise<void>;
   // Derived selectors
   getWorkOrdersForVehicle: (vehicleId: string) => IWorkOrder[];
   getUpcomingWorkOrders: () => IWorkOrder[];
   getNotYetDueWorkOrders: (vehicleId?: string) => IWorkOrder[];
   updateWorkOrderInStore: (wo: IWorkOrder) => void;
   reorderWorkOrders: (id: string, newPriority: number) => void;
}

export const useWorkOrderStore = create<WorkOrderState>((set, get) => ({
   workOrders: [],
   selectedWorkOrder: null,

   setSelectedWorkOrder: (wo) => set({ selectedWorkOrder: wo }),

   clearSelectedWorkOrder: () => set({ selectedWorkOrder: null }),

   fetchAllWorkOrders: async (companyId: string) => {

      //const companyId = useCompanyStore.getState().activeCompanyId;
      if (!companyId){
         console.log("No active companyId in store, cannot fetch work orders");
         set({ workOrders: [] });
         // navigate to company selection? aka Dashboard
         
         return;
      } 

      try {
         const res = await apiFetch(`/api/work-orders?companyId=${companyId}`);
         if (!res.ok) {
            throw new Error(`Failed to fetch work order: ${res.statusText}`);
         }
         const data: IWorkOrder[] = await res.json();
         set({ workOrders: data });
      } catch (e) {
         console.error("error getting work orders:", e)
         set({ workOrders: [] });
      }

   },
         // id = workorderId
   fetchWorkOrder: async (workOrderId: string, companyId: string) => {
      try {
         const res = await apiFetch(`/api/work-orders/${workOrderId}?companyId=${companyId}`);
         if (!res.ok) {
            throw new Error(`Failed to fetch work order: ${res.statusText}`);
         }
         const data: IWorkOrder = await res.json();
         set({ selectedWorkOrder: data });
      }
      catch (e) {
         console.error("error getting work order:", e);
         set({ selectedWorkOrder: null });
      }
   },

   getWorkOrdersForVehicle: (vehicleId) => {
      return get().workOrders.filter((wo) => wo.vehicleId === vehicleId);
   },

   // DB Actions

   getUpcomingWorkOrders: () => {
      const now = new Date();
      const twoWeeksFromNow = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

      return get().workOrders.filter((wo) => {
         const dueDate = wo.serviceDueDate ? new Date(wo.serviceDueDate) : null;
         const dueKM = wo.serviceDueKM;
         // Show if overdue OR due within next 2 weeks 
         // Only evaluate date logic if a dueDate exists 
         const isOverdue = dueDate ? dueDate < now : false;
         const isDueSoon = dueDate ? (dueDate >= now && dueDate <= twoWeeksFromNow) : false;
         const kmSoon = dueKM != null && wo.mileage != null && (Number(dueKM) - Number(wo.mileage) <= 100);
         return isOverdue || isDueSoon || kmSoon;
      });
   },

   getNotYetDueWorkOrders: (vehicleId?: string) => {
      const now = new Date();
      const twoWeeksFromNow = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
      return get().workOrders.filter((wo) => {
         if (vehicleId && wo.vehicleId !== vehicleId) return false;
         const dueDate = wo.serviceDueDate ? new Date(wo.serviceDueDate) : null;
         const dueKM = wo.serviceDueKM;
         const isFuture = dueDate ? dueDate > twoWeeksFromNow : !dueKM;
         const kmFine = !dueKM || wo.mileage == null || (Number(dueKM) - Number(wo.mileage) > 100);
         return isFuture && kmFine;
      });
   },

   updateWorkOrderInStore: (updatedWO: IWorkOrder) =>
      set((state) => ({
         workOrders: state.workOrders.map((wo: IWorkOrder) =>
            wo._id === updatedWO._id ? updatedWO : wo
         ),
      })),

   reorderWorkOrders: (id: string, newPriority: number) =>
      set((state) => ({
         workOrders: state.workOrders.map((wo) =>
            wo._id === id ? { ...wo, priority: newPriority } : wo
         ),
      })),
}));
