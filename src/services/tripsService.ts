import { supabase } from '@/integrations/supabase/client';
import type { SheetTrip } from './sheetsService';

/**
 * Lê a tabela `trips` do Supabase do ranking — alimentada CONSTANTEMENTE pela
 * Torre (job rank-sync, a cada 10min) com as viagens Shopee ao vivo do SPX
 * (mesma fonte da aba asp). Devolve no mesmo shape `SheetTrip` que o pipeline
 * (transformTrips/deriveDrivers) já consome — status_eta fica vazio de propósito,
 * o adapter calcula ON TIME/EARLY/DELAY a partir das datas previsto×realizado.
 */
export async function fetchSupabaseTrips(): Promise<SheetTrip[]> {
  const all: Record<string, unknown>[] = [];
  let from = 0;
  const pageSize = 1000;

  while (true) {
    const { data, error } = await (supabase as any)
      .from('trips')
      .select('*')
      .range(from, from + pageSize - 1);
    if (error) throw error;
    if (!data || data.length === 0) break;
    all.push(...(data as Record<string, unknown>[]));
    if (data.length < pageSize) break;
    from += pageSize;
  }

  const s = (v: unknown) => (v == null ? '' : String(v));

  return all.map((r) => ({
    sta_origin_date: s(r.sta_origin_date),
    trip_number: s(r.trip_number),
    status_agrupado: s(r.status_agrupado),
    solicitation_by: '',
    planned_vehicle: '',
    used_vehicle: '',
    used_agency_name: '',
    driver_id: s(r.driver_id),
    driver_name: s(r.driver_name),
    vehicle_number: s(r.vehicle_plate_number),
    origin_station_code: s(r.origin_station_code),
    destination_station_code: s(r.destination_station_code),
    eta_scheduled_origin_edited: s(r.eta_scheduled_origin_edited),
    cpt_scheduled_origin_edited: '',
    eta_destination_edited: s(r.eta_destination_edited),
    id_rota: '',
    eta_realizado: s(r.eta_realizado),
    status_eta: '',
    ocorrencia_eta: '',
    cpt_realizado: '',
    status_cpt: '',
    ocorrencia_cpt: '',
    eta_destino_realizado: s(r.eta_destino_realizado),
    status_eta_destino: '',
    ocorrencia_eta_destino: '',
    horario_de_descarga: '',
    sum_orders: '',
    checkin_origin_operator: '',
    checkout_origin_operator: '',
    checkin_destination_operator: '',
    eta_origin_realized: '',
    cpt_origin_realized: '',
    eta_destination_realized: '',
    atualizacao: s(r.updated_at),
  } as SheetTrip));
}
