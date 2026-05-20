export type UserRole = 'superadmin' | 'store_admin' | 'staff'
export type OrderStatus = 'pending' | 'ready_for_pickup' | 'delivered'
export type SubscriptionStatus = 'active' | 'past_due' | 'canceled'
export type SubscriptionTier = 'basic' | 'pro' | 'enterprise'
export type InventoryItemType = 'frame' | 'lens' | 'contact_lens' | 'accessory'

export type Database = {
  public: {
    Tables: {
      tenants: {
        Row: {
          id: string
          store_name: string
          tax_id: string | null
          logo_url: string | null
          address: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_name: string
          tax_id?: string | null
          logo_url?: string | null
          address?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          store_name?: string
          tax_id?: string | null
          logo_url?: string | null
          address?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          id: string
          tenant_id: string
          stripe_subscription_id: string | null
          status: SubscriptionStatus
          tier: SubscriptionTier
          current_period_end: string
          created_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          stripe_subscription_id?: string | null
          status: SubscriptionStatus
          tier?: SubscriptionTier
          current_period_end: string
          created_at?: string
        }
        Update: {
          stripe_subscription_id?: string | null
          status?: SubscriptionStatus
          tier?: SubscriptionTier
          current_period_end?: string
        }
        Relationships: [
          { foreignKeyName: 'subscriptions_tenant_id_fkey'; columns: ['tenant_id']; referencedRelation: 'tenants'; referencedColumns: ['id'] }
        ]
      }
      profiles: {
        Row: {
          id: string
          tenant_id: string | null
          full_name: string
          role: UserRole
          created_at: string
        }
        Insert: {
          id: string
          tenant_id?: string | null
          full_name: string
          role?: UserRole
          created_at?: string
        }
        Update: {
          tenant_id?: string | null
          full_name?: string
          role?: UserRole
        }
        Relationships: [
          { foreignKeyName: 'profiles_tenant_id_fkey'; columns: ['tenant_id']; referencedRelation: 'tenants'; referencedColumns: ['id'] }
        ]
      }
      patients: {
        Row: {
          id: string
          tenant_id: string
          name: string
          phone: string
          age: number | null
          gender: string | null
          created_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          name: string
          phone: string
          age?: number | null
          gender?: string | null
          created_at?: string
        }
        Update: {
          name?: string
          phone?: string
          age?: number | null
          gender?: string | null
        }
        Relationships: [
          { foreignKeyName: 'patients_tenant_id_fkey'; columns: ['tenant_id']; referencedRelation: 'tenants'; referencedColumns: ['id'] }
        ]
      }
      eye_records: {
        Row: {
          id: string
          tenant_id: string
          patient_id: string
          recorded_by: string | null
          od_sph: number | null
          od_cyl: number | null
          od_axis: number | null
          od_add: number | null
          od_va: string | null
          od_spl: number | null
          od_dv: number | null
          od_nv: number | null
          os_sph: number | null
          os_cyl: number | null
          os_axis: number | null
          os_add: number | null
          os_va: string | null
          os_spl: number | null
          os_dv: number | null
          os_nv: number | null
          pd: number | null
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          patient_id: string
          recorded_by?: string | null
          od_sph?: number | null
          od_cyl?: number | null
          od_axis?: number | null
          od_add?: number | null
          od_va?: string | null
          od_spl?: number | null
          od_dv?: number | null
          od_nv?: number | null
          os_sph?: number | null
          os_cyl?: number | null
          os_axis?: number | null
          os_add?: number | null
          os_va?: string | null
          os_spl?: number | null
          os_dv?: number | null
          os_nv?: number | null
          pd?: number | null
          notes?: string | null
          created_at?: string
        }
        Update: {
          od_sph?: number | null
          od_cyl?: number | null
          od_axis?: number | null
          od_add?: number | null
          od_va?: string | null
          od_spl?: number | null
          od_dv?: number | null
          od_nv?: number | null
          os_sph?: number | null
          os_cyl?: number | null
          os_axis?: number | null
          os_add?: number | null
          os_va?: string | null
          os_spl?: number | null
          os_dv?: number | null
          os_nv?: number | null
          pd?: number | null
          notes?: string | null
        }
        Relationships: [
          { foreignKeyName: 'eye_records_tenant_id_fkey'; columns: ['tenant_id']; referencedRelation: 'tenants'; referencedColumns: ['id'] },
          { foreignKeyName: 'eye_records_patient_id_fkey'; columns: ['patient_id']; referencedRelation: 'patients'; referencedColumns: ['id'] }
        ]
      }
      inventory: {
        Row: {
          id: string
          tenant_id: string
          sku: string
          barcode: string | null
          item_type: InventoryItemType
          brand: string | null
          model_name: string | null
          cost_price: number
          selling_price: number
          stock_qty: number
          min_alert_qty: number
          created_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          sku: string
          barcode?: string | null
          item_type: InventoryItemType
          brand?: string | null
          model_name?: string | null
          cost_price: number
          selling_price: number
          stock_qty?: number
          min_alert_qty?: number
          created_at?: string
        }
        Update: {
          sku?: string
          barcode?: string | null
          item_type?: InventoryItemType
          brand?: string | null
          model_name?: string | null
          cost_price?: number
          selling_price?: number
          stock_qty?: number
          min_alert_qty?: number
        }
        Relationships: [
          { foreignKeyName: 'inventory_tenant_id_fkey'; columns: ['tenant_id']; referencedRelation: 'tenants'; referencedColumns: ['id'] }
        ]
      }
      orders: {
        Row: {
          id: string
          tenant_id: string
          patient_id: string
          eye_record_id: string | null
          status: OrderStatus
          total_amount: number
          advance_paid: number
          balance_due: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          patient_id: string
          eye_record_id?: string | null
          status?: OrderStatus
          total_amount: number
          advance_paid?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          status?: OrderStatus
          total_amount?: number
          advance_paid?: number
          updated_at?: string
        }
        Relationships: [
          { foreignKeyName: 'orders_tenant_id_fkey'; columns: ['tenant_id']; referencedRelation: 'tenants'; referencedColumns: ['id'] },
          { foreignKeyName: 'orders_patient_id_fkey'; columns: ['patient_id']; referencedRelation: 'patients'; referencedColumns: ['id'] }
        ]
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          inventory_id: string | null
          quantity: number
          unit_price: number
        }
        Insert: {
          id?: string
          order_id: string
          inventory_id?: string | null
          quantity?: number
          unit_price: number
        }
        Update: {
          quantity?: number
          unit_price?: number
        }
        Relationships: [
          { foreignKeyName: 'order_items_order_id_fkey'; columns: ['order_id']; referencedRelation: 'orders'; referencedColumns: ['id'] }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_tenant_and_link_profile: {
        Args: {
          p_store_name: string
          p_tax_id?:    string | null
          p_address?:   string | null
          p_logo_url?:  string | null
        }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// Convenience row types
export type Tenant = Database['public']['Tables']['tenants']['Row']
export type Profile = Database['public']['Tables']['profiles']['Row']
export type Patient = Database['public']['Tables']['patients']['Row']
export type EyeRecord = Database['public']['Tables']['eye_records']['Row']
export type InventoryItem = Database['public']['Tables']['inventory']['Row']
export type Order = Database['public']['Tables']['orders']['Row']
export type OrderItem = Database['public']['Tables']['order_items']['Row']
export type Subscription = Database['public']['Tables']['subscriptions']['Row']
