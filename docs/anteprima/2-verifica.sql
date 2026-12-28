-- ANTEPRIMA (2 di 3): verifica, da eseguire dopo il passo 1. Legge soltanto.
-- Atteso: 32 tabelle, tariffe uguali, 0 tabelle vere accessibili, 0 clienti e 0 ordini nell'anteprima.
SELECT
  (SELECT count(*) FROM pg_tables WHERE schemaname = 'anteprima') AS tabelle_anteprima,
  (SELECT count(*) FROM public.service_prices) AS tariffe_vere,
  (SELECT count(*) FROM anteprima.service_prices) AS tariffe_anteprima,
  (SELECT count(*) FROM pg_tables WHERE schemaname = 'public'
     AND has_table_privilege('anteprima_app', format('%I.%I', schemaname, tablename), 'SELECT, INSERT, UPDATE, DELETE')) AS tabelle_vere_accessibili,
  (SELECT count(*) FROM anteprima.dom_clients) AS clienti_anteprima,
  (SELECT count(*) FROM anteprima.orders) AS ordini_anteprima;
