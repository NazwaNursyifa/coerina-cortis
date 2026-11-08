CREATE SCHEMA IF NOT EXISTS store_private; REVOKE ALL ON SCHEMA store_private FROM PUBLIC; GRANT USAGE ON SCHEMA store_private TO authenticated,service_role;
ALTER FUNCTION public.is_store_admin() SET SCHEMA store_private;
REVOKE ALL ON FUNCTION store_private.is_store_admin() FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION store_private.is_store_admin() TO authenticated,service_role;
CREATE FUNCTION public.is_store_admin() RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path=public AS $$ SELECT store_private.is_store_admin(); $$;
REVOKE ALL ON FUNCTION public.is_store_admin() FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.is_store_admin() TO authenticated,service_role;
REVOKE ALL ON FUNCTION public.sync_store_identity() FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.touch_store_updated_at() FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.validate_store_product() FROM PUBLIC,anon,authenticated;