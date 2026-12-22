// Garix Pro tools for the garage side. Mirrors the web's src/lib/garage-pro/queries.ts (bookings)
// and src/lib/garages/portal.ts (customer CRM). The database enforces Pro: bookings writes need
// garage_is_pro() when plans are on, and get_garage_customers raises PRO_REQUIRED.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from './supabase';
import { isProSubscription, useGarageSubscription, usePlansEnabled } from './garage';
import type { Tables } from '@/shared/database';

/** Whether this garage must upgrade to use Pro tools (false while plans are switched off). */
export function useProAccess(garageId: string | undefined) {
  const plans = usePlansEnabled();
  const sub = useGarageSubscription(garageId);
  const loading = plans.isPending || (!!plans.data && sub.isPending);
  const gated = !!plans.data && !isProSubscription(sub.data);
  return { loading, gated };
}

// ---------------------------------------------------------------- bookings
export type Booking = Tables<'bookings'>;
export const BOOKING_STATUSES = ['scheduled', 'confirmed', 'completed', 'cancelled', 'no_show'] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];
export const BOOKING_STATUS_LABEL: Record<BookingStatus, string> = {
  scheduled: 'Scheduled',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
  no_show: 'No-show',
};

export function useBookings(garageId: string | undefined) {
  return useQuery({
    queryKey: ['bookings', garageId],
    enabled: !!garageId,
    queryFn: async (): Promise<Booking[]> => {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('garage_id', garageId!)
        .order('scheduled_at', { ascending: true });
      if (error) throw error;
      return data;
    },
  });
}

export type NewBooking = {
  title: string;
  scheduledAt: string;
  durationMinutes: number;
  customerName?: string;
  customerPhone?: string;
  vehicleReg?: string;
  notes?: string;
};

export function useCreateBooking(garageId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (b: NewBooking) => {
      const { error } = await supabase.from('bookings').insert({
        garage_id: garageId!,
        title: b.title,
        scheduled_at: b.scheduledAt,
        duration_minutes: b.durationMinutes,
        customer_name: b.customerName || null,
        customer_phone: b.customerPhone || null,
        vehicle_reg: b.vehicleReg ? b.vehicleReg.toUpperCase() : null,
        notes: b.notes || null,
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookings', garageId] }),
  });
}

export function useUpdateBookingStatus(garageId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: BookingStatus }) => {
      const { error } = await supabase.from('bookings').update({ status }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookings', garageId] }),
  });
}

export function useDeleteBooking(garageId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('bookings').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookings', garageId] }),
  });
}

// ---------------------------------------------------------------- customers (CRM)
export type GarageCustomer = {
  customer_id: string;
  full_name: string;
  email: string;
  mobile_number: string | null;
  jobs_total: number;
  jobs_completed: number;
  last_job_at: string | null;
  total_value: number | null;
};

export function useGarageCustomers(garageId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: ['garage_customers', garageId],
    enabled: !!garageId && enabled,
    retry: false,
    queryFn: async (): Promise<GarageCustomer[]> => {
      const { data, error } = await supabase.rpc('get_garage_customers', { p_garage_id: garageId! });
      if (error) throw error;
      return data as unknown as GarageCustomer[];
    },
  });
}
