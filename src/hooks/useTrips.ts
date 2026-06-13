import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getTrips, SheetTrip, clearCache } from '@/services/sheetsService';
import { fetchSupabaseTrips } from '@/services/tripsService';
import { useCallback } from 'react';

/**
 * Fonte das viagens = histórico da planilha (DBLHHISTORICO) FUNDIDO com a tabela
 * `trips` do Supabase (viagens Shopee ao vivo do SPX, mantidas pela Torre).
 * Dedup por trip_number: a fonte ao vivo vence para viagens recentes (status/ETA
 * realizados são autoritativos do SPX). Tolerante a falha de qualquer fonte.
 */
async function getMergedTrips(): Promise<SheetTrip[]> {
  const [sheetRes, liveRes] = await Promise.allSettled([getTrips(), fetchSupabaseTrips()]);
  const sheet = sheetRes.status === 'fulfilled' ? sheetRes.value : [];
  const live = liveRes.status === 'fulfilled' ? liveRes.value : [];

  const byId = new Map<string, SheetTrip>();
  for (const t of sheet) if (t.trip_number) byId.set(t.trip_number, t);
  for (const t of live) if (t.trip_number) byId.set(t.trip_number, t); // live sobrepõe
  return [...byId.values()];
}

export function useTrips() {
  const queryClient = useQueryClient();

  const query = useQuery<SheetTrip[]>({
    queryKey: ['sheet-trips'],
    queryFn: getMergedTrips,
    // Atualização constante: re-busca a tabela `trips` (live) a cada 60s.
    staleTime: 60_000,
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
    retry: 1,
    enabled: true,
  });

  const refresh = useCallback(() => {
    clearCache();
    queryClient.invalidateQueries({ queryKey: ['sheet-trips'] });
    query.refetch();
  }, [queryClient, query]);

  return { ...query, refresh };
}
