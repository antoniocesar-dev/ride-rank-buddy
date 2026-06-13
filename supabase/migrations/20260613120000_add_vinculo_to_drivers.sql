-- Feature A — vínculo editável pelo operador.
-- Vínculo passa a ser atributo canônico do motorista (1 por driver_id), persistido
-- no banco e editável na UI (DriverDetailsDialog), substituindo o casamento frágil
-- por nome contra a planilha Google. Seed inicial veio da planilha de cargas (1x).
ALTER TABLE public.drivers ADD COLUMN IF NOT EXISTS vinculo TEXT;
