-- ============================================================
-- OSMS Initial Schema
-- Multi-tenant optical store management system
-- ============================================================

-- -------------------------------------------------------
-- SaaS Core Tables
-- -------------------------------------------------------

CREATE TABLE tenants (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_name   VARCHAR(255) NOT NULL,
  tax_id       VARCHAR(50) UNIQUE,
  logo_url     TEXT,
  created_at   TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE subscriptions (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id               UUID REFERENCES tenants(id) ON DELETE CASCADE,
  stripe_subscription_id  VARCHAR(255) UNIQUE,
  status                  VARCHAR(50) NOT NULL,   -- 'active' | 'past_due' | 'canceled'
  tier                    VARCHAR(50) DEFAULT 'basic', -- 'basic' | 'pro' | 'enterprise'
  current_period_end      TIMESTAMPTZ NOT NULL,
  created_at              TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- -------------------------------------------------------
-- User Profiles (extends auth.users)
-- -------------------------------------------------------

CREATE TABLE profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id   UUID REFERENCES tenants(id) ON DELETE CASCADE,
  full_name   VARCHAR(100) NOT NULL,
  role        VARCHAR(50) DEFAULT 'staff', -- 'superadmin' | 'store_admin' | 'staff'
  created_at  TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Auto-create a profile row when a new auth user is registered
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- -------------------------------------------------------
-- Store Operational Tables
-- -------------------------------------------------------

CREATE TABLE patients (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   UUID REFERENCES tenants(id) ON DELETE CASCADE,
  name        VARCHAR(255) NOT NULL,
  phone       VARCHAR(20) NOT NULL,
  age         INT,
  gender      VARCHAR(10),
  created_at  TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unique_tenant_phone UNIQUE (tenant_id, phone)
);

CREATE TABLE eye_records (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    UUID REFERENCES tenants(id) ON DELETE CASCADE,
  patient_id   UUID REFERENCES patients(id) ON DELETE CASCADE,
  recorded_by  UUID REFERENCES profiles(id),

  -- Right Eye (OD)
  od_sph  NUMERIC(4,2),
  od_cyl  NUMERIC(4,2),
  od_axis INT CHECK (od_axis >= 0 AND od_axis <= 180),
  od_add  NUMERIC(4,2),

  -- Left Eye (OS)
  os_sph  NUMERIC(4,2),
  os_cyl  NUMERIC(4,2),
  os_axis INT CHECK (os_axis >= 0 AND os_axis <= 180),
  os_add  NUMERIC(4,2),

  pd         INT,   -- Pupillary Distance (mm)
  notes      TEXT,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE inventory (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id      UUID REFERENCES tenants(id) ON DELETE CASCADE,
  sku            VARCHAR(100) NOT NULL,
  barcode        VARCHAR(100),
  item_type      VARCHAR(50) NOT NULL, -- 'frame' | 'lens' | 'contact_lens' | 'accessory'
  brand          VARCHAR(100),
  model_name     VARCHAR(100),
  cost_price     NUMERIC(10,2) NOT NULL,
  selling_price  NUMERIC(10,2) NOT NULL,
  stock_qty      INT DEFAULT 0,
  min_alert_qty  INT DEFAULT 5,
  created_at     TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unique_tenant_sku UNIQUE (tenant_id, sku)
);

CREATE TABLE orders (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id      UUID REFERENCES tenants(id) ON DELETE CASCADE,
  patient_id     UUID REFERENCES patients(id) ON DELETE CASCADE,
  eye_record_id  UUID REFERENCES eye_records(id),
  status         VARCHAR(50) DEFAULT 'pending', -- 'pending' | 'ready_for_pickup' | 'delivered'
  total_amount   NUMERIC(10,2) NOT NULL,
  advance_paid   NUMERIC(10,2) DEFAULT 0.00,
  balance_due    NUMERIC(10,2) GENERATED ALWAYS AS (total_amount - advance_paid) STORED,
  created_at     TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE order_items (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id      UUID REFERENCES orders(id) ON DELETE CASCADE,
  inventory_id  UUID REFERENCES inventory(id),
  quantity      INT DEFAULT 1,
  unit_price    NUMERIC(10,2) NOT NULL
);

-- -------------------------------------------------------
-- Row-Level Security
-- -------------------------------------------------------

-- profiles: users can only read/update their own row
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY profiles_self_policy ON profiles
  FOR ALL
  USING (id = auth.uid());

-- tenant-scoped tables: users see only their own store's data
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON patients
  FOR ALL
  USING (tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

ALTER TABLE eye_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON eye_records
  FOR ALL
  USING (tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON inventory
  FOR ALL
  USING (tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON orders
  FOR ALL
  USING (tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

-- order_items: join through orders to resolve tenant context
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON order_items
  FOR ALL
  USING (
    order_id IN (
      SELECT id FROM orders
      WHERE tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid())
    )
  );

-- tenants: store admins can view their own tenant row
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_self_policy ON tenants
  FOR SELECT
  USING (id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

-- subscriptions: same as tenants
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_self_policy ON subscriptions
  FOR SELECT
  USING (tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));
