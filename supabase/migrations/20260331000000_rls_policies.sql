-- RLS Policies -- APP Propiedad Horizontal
-- Sprint 0: Tenant isolation for foundation tables
-- Apply AFTER running Prisma migrations.

-- 0. Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE conjuntos ENABLE ROW LEVEL SECURITY;
ALTER TABLE conjunto_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE units ENABLE ROW LEVEL SECURITY;
ALTER TABLE unit_residents ENABLE ROW LEVEL SECURITY;

-- 1. Trigger: sync auth.users -> public.users on sign-up
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.users (id, supabase_auth_id, name, email, created_at, updated_at)
  VALUES (
    gen_random_uuid(), NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.email, NOW(), NOW()
  )
  ON CONFLICT (supabase_auth_id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- 2. Helper: get all conjunto_ids for the current authenticated user
CREATE OR REPLACE FUNCTION public.get_user_conjunto_ids()
RETURNS SETOF uuid LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public AS $$
  SELECT c.id FROM conjuntos c
  INNER JOIN users u ON u.id = c.administrator_id
  WHERE u.supabase_auth_id = auth.uid()
  UNION
  SELECT un.conjunto_id FROM units un
  INNER JOIN unit_residents ur ON ur.unit_id = un.id
  INNER JOIN users u ON u.id = ur.user_id
  WHERE u.supabase_auth_id = auth.uid()
$$;

-- 3. Helper: check if current user is administrator of a specific conjunto
CREATE OR REPLACE FUNCTION public.is_conjunto_admin(p_conjunto_id uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM conjuntos c
    INNER JOIN users u ON u.id = c.administrator_id
    WHERE c.id = p_conjunto_id AND u.supabase_auth_id = auth.uid()
  )
$$;

-- 4. users policies
CREATE POLICY "users_select_own" ON users FOR SELECT
  USING (supabase_auth_id = auth.uid());

CREATE POLICY "users_select_by_admin" ON users FOR SELECT
  USING (id IN (
    SELECT ur.user_id FROM unit_residents ur
    INNER JOIN units un ON un.id = ur.unit_id
    WHERE un.conjunto_id IN (SELECT public.get_user_conjunto_ids())
  ));

CREATE POLICY "users_update_own" ON users FOR UPDATE
  USING (supabase_auth_id = auth.uid())
  WITH CHECK (supabase_auth_id = auth.uid());

-- Insert handled exclusively by the trigger
CREATE POLICY "users_insert_trigger_only" ON users FOR INSERT WITH CHECK (false);

-- 5. conjuntos policies
CREATE POLICY "conjuntos_select_members" ON conjuntos FOR SELECT
  USING (id IN (SELECT public.get_user_conjunto_ids()));

CREATE POLICY "conjuntos_update_admin" ON conjuntos FOR UPDATE
  USING (public.is_conjunto_admin(id))
  WITH CHECK (public.is_conjunto_admin(id));

-- SECURITY REVIEW NEEDED: add application-layer rate limiting for conjunto creation
CREATE POLICY "conjuntos_insert_authenticated" ON conjuntos FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "conjuntos_delete_admin" ON conjuntos FOR DELETE
  USING (public.is_conjunto_admin(id));

-- 6. conjunto_modules policies
CREATE POLICY "conjunto_modules_select_members" ON conjunto_modules FOR SELECT
  USING (conjunto_id IN (SELECT public.get_user_conjunto_ids()));

CREATE POLICY "conjunto_modules_insert_admin" ON conjunto_modules FOR INSERT
  WITH CHECK (public.is_conjunto_admin(conjunto_id));

CREATE POLICY "conjunto_modules_delete_admin" ON conjunto_modules FOR DELETE
  USING (public.is_conjunto_admin(conjunto_id));

-- 7. units policies
CREATE POLICY "units_select_members" ON units FOR SELECT
  USING (conjunto_id IN (SELECT public.get_user_conjunto_ids()));

CREATE POLICY "units_insert_admin" ON units FOR INSERT
  WITH CHECK (public.is_conjunto_admin(conjunto_id));

CREATE POLICY "units_update_admin" ON units FOR UPDATE
  USING (public.is_conjunto_admin(conjunto_id))
  WITH CHECK (public.is_conjunto_admin(conjunto_id));

CREATE POLICY "units_delete_admin" ON units FOR DELETE
  USING (public.is_conjunto_admin(conjunto_id));

-- 8. unit_residents policies
CREATE POLICY "unit_residents_select_members" ON unit_residents FOR SELECT
  USING (unit_id IN (
    SELECT id FROM units WHERE conjunto_id IN (SELECT public.get_user_conjunto_ids())
  ));

CREATE POLICY "unit_residents_insert_admin" ON unit_residents FOR INSERT
  WITH CHECK (public.is_conjunto_admin(
    (SELECT conjunto_id FROM units WHERE id = unit_id)
  ));

CREATE POLICY "unit_residents_update_admin" ON unit_residents FOR UPDATE
  USING (public.is_conjunto_admin(
    (SELECT conjunto_id FROM units WHERE id = unit_id)
  ));

CREATE POLICY "unit_residents_delete_admin" ON unit_residents FOR DELETE
  USING (public.is_conjunto_admin(
    (SELECT conjunto_id FROM units WHERE id = unit_id)
  ));
