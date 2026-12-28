-- ANTEPRIMA (3 di 3): da eseguire SOLO quando l'anteprima non serve piu'.
-- Elimina lo schema "anteprima" con tutti i dati di prova, e il suo utente. Non si puo' annullare.
-- Le tabelle vere (schema public) non vengono toccate.
BEGIN;
DROP SCHEMA anteprima CASCADE;
DROP ROLE anteprima_app;
COMMIT;
