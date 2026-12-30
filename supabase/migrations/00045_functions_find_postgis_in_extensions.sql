-- ============================================================
-- GARIX — Get ready for PostGIS to move from public to extensions
--
-- Supabase recommends the move: in public, spatial_ref_sys is reachable through the API
-- (blocked meanwhile by check_api_request, 00044). These functions call PostGIS by its bare
-- name and looked only in public; they now also look in extensions, so they work before and
-- after the move. Any new function that uses PostGIS needs the same search_path.
-- ============================================================

alter function search_garages(double precision, double precision, integer, uuid, numeric, boolean, boolean, integer, boolean)
  set search_path = public, extensions;
alter function update_my_request(uuid, uuid, uuid, uuid, text, text, urgency_level, text, text, double precision, double precision, boolean, date, numeric)
  set search_path = public, extensions;
alter function quote_comparison_stats(uuid) set search_path = public, extensions;
alter function coarsen_request_location() set search_path = public, extensions;
