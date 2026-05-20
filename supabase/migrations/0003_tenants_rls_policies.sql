-- Allow authenticated users with no tenant yet to create their store
CREATE POLICY tenants_insert_policy ON tenants
  FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL
    AND (SELECT tenant_id FROM profiles WHERE id = auth.uid()) IS NULL
  );

-- Allow store admins to update their own tenant row (e.g. edit store info)
CREATE POLICY tenants_update_policy ON tenants
  FOR UPDATE
  USING (id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()))
  WITH CHECK (id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));
