# **OSMS System Architecture & Database Schema**

This document details the software design, directory structure, and database schema for the Optical Store Management System (OSMS).

## **1\. Directory Structure Map**

```
├── .github/                 \# CI/CD workflows  
├── .supabase/               \# Supabase local configuration & migrations  
├── src/  
│   ├── app/                 \# Next.js App Router  
│   │   ├── (auth)/          \# Signup, Login, Password Reset  
│   │   ├── (dashboard)/     \# Main application shell (Requires Auth)  
│   │   │   ├── tenant/      \# Store-specific workspace (POS, Eye Records, Inventory)  
│   │   │   └── superadmin/  \# SaaS Platform Owner administration panel  
│   │   ├── api/             \# Global API endpoints  
│   │   ├── layout.tsx       \# Root layout  
│   │   └── page.tsx         \# SaaS Landing page & conversion funnel  
│   ├── components/          \# Shared global UI components  
│   │   ├── ui/              \# Shadcn primitive elements (Button, Input, etc.)  
│   │   └── forms/           \# Shared multi-step form elements  
│   ├── features/            \# Modular feature domains  
│   │   ├── patients/        \# Profiles, historical timelines, search  
│   │   ├── prescriptions/   \# Eye records (OD/OS matrices)  
│   │   ├── inventory/       \# Stock tracking, SKU engine, barcode listener  
│   │   ├── orders/          \# Estimate booking, delivery kanban board  
│   │   └── billing/         \# Subscriptions, stripe integration, ledgers  
│   ├── hooks/               \# Custom global React hooks  
│   ├── lib/                 \# Third-party configs (supabaseClient, utils)  
│   ├── types/               \# Global TypeScript interfaces  
│   └── utils/               \# Helper scripts & formatters
```

## **2\. Relational Database Schema (Supabase / Postgres)**

To guarantee SaaS multi-tenancy, every operational table references tenant\_id and utilizes PostgreSQL Row-Level Security policies tied to the authenticated store staff member.

### **A. SaaS Core Tables**

#### **tenants**

Stores independent optical shop accounts.

```
CREATE TABLE tenants (  
    id UUID PRIMARY KEY DEFAULT gen\_random\_uuid(),  
    store\_name VARCHAR(255) NOT NULL,  
    tax\_id VARCHAR(50) UNIQUE, \-- e.g., GST or State Tax ID  
    logo\_url TEXT,  
    created\_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT\_TIMESTAMP,  
    updated\_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT\_TIMESTAMP  
);
```

#### **subscriptions**

Manages billing states per tenant.

```
CREATE TABLE subscriptions (  
    id UUID PRIMARY KEY DEFAULT gen\_random\_uuid(),  
    tenant\_id UUID REFERENCES tenants(id) ON DELETE CASCADE,  
    stripe\_subscription\_id VARCHAR(255) UNIQUE,  
    status VARCHAR(50) NOT NULL, \-- 'active', 'past\_due', 'canceled'  
    tier VARCHAR(50) DEFAULT 'basic', \-- 'basic', 'pro', 'enterprise'  
    current\_period\_end TIMESTAMP WITH TIME ZONE NOT NULL,  
    created\_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT\_TIMESTAMP  
);
```

### **B. Store Operational Tables**

#### **profiles (Users)**

Stores employee information mapping back to their respective store.

```
CREATE TABLE profiles (  
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,  
    tenant\_id UUID REFERENCES tenants(id) ON DELETE CASCADE,  
    full\_name VARCHAR(100) NOT NULL,  
    role VARCHAR(50) DEFAULT 'staff', \-- 'superadmin', 'store\_admin', 'staff'  
    created\_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT\_TIMESTAMP  
);
```

#### **patients**

```
CREATE TABLE patients (  
    id UUID PRIMARY KEY DEFAULT gen\_random\_uuid(),  
    tenant\_id UUID REFERENCES tenants(id) ON DELETE CASCADE,  
    name VARCHAR(255) NOT NULL,  
    phone VARCHAR(20) NOT NULL,  
    age INT,  
    gender VARCHAR(10),  
    created\_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT\_TIMESTAMP,  
    CONSTRAINT unique\_tenant\_phone UNIQUE (tenant\_id, phone)  
);
```

#### **eye\_records (Prescriptions)**

Stores clinical eye exam data.

```
CREATE TABLE eye\_records (  
    id UUID PRIMARY KEY DEFAULT gen\_random\_uuid(),  
    tenant\_id UUID REFERENCES tenants(id) ON DELETE CASCADE,  
    patient\_id UUID REFERENCES patients(id) ON DELETE CASCADE,  
    recorded\_by UUID REFERENCES profiles(id),  
      
    \-- Right Eye (OD)  
    od\_sph NUMERIC(4,2),  
    od\_cyl NUMERIC(4,2),  
    od\_axis INT CHECK (od\_axis \>= 0 AND od\_axis \<= 180),  
    od\_add NUMERIC(4,2),  
      
    \-- Left Eye (OS)  
    os\_sph NUMERIC(4,2),  
    os\_cyl NUMERIC(4,2),  
    os\_axis INT CHECK (os\_axis \>= 0 AND os\_axis \<= 180),  
    os\_add NUMERIC(4,2),  
      
    pd INT, \-- Pupillary Distance (mm)  
    notes TEXT,  
    created\_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT\_TIMESTAMP  
);
```

#### **inventory**

Standard accessories, frame SKUs, and lens configurations.

```
CREATE TABLE inventory (  
    id UUID PRIMARY KEY DEFAULT gen\_random\_uuid(),  
    tenant\_id UUID REFERENCES tenants(id) ON DELETE CASCADE,  
    sku VARCHAR(100) NOT NULL,  
    barcode VARCHAR(100),  
    item\_type VARCHAR(50) NOT NULL, \-- 'frame', 'lens', 'contact\_lens', 'accessory'  
    brand VARCHAR(100),  
    model\_name VARCHAR(100),  
    cost\_price NUMERIC(10,2) NOT NULL,  
    selling\_price NUMERIC(10,2) NOT NULL,  
    stock\_qty INT DEFAULT 0,  
    min\_alert\_qty INT DEFAULT 5, \-- Low stock trigger  
    created\_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT\_TIMESTAMP,  
    CONSTRAINT unique\_tenant\_sku UNIQUE (tenant\_id, sku)  
);
```

#### **orders (Estimates & Delivery Pipeline)**

```
CREATE TABLE orders (  
    id UUID PRIMARY KEY DEFAULT gen\_random\_uuid(),  
    tenant\_id UUID REFERENCES tenants(id) ON DELETE CASCADE,  
    patient\_id UUID REFERENCES patients(id) ON DELETE CASCADE,  
    eye\_record\_id UUID REFERENCES eye\_records(id),  
    status VARCHAR(50) DEFAULT 'pending', \-- 'pending', 'ready\_for\_pickup', 'delivered'  
    total\_amount NUMERIC(10,2) NOT NULL,  
    advance\_paid NUMERIC(10,2) DEFAULT 0.00,  
    balance\_due NUMERIC(10,2) GENERATED ALWAYS AS (total\_amount \- advance\_paid) STORED,  
    created\_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT\_TIMESTAMP,  
    updated\_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT\_TIMESTAMP  
);
```

#### **order\_items**

Tracks individual inventory items connected to an order.

```
CREATE TABLE order\_items (  
    id UUID PRIMARY KEY DEFAULT gen\_random\_uuid(),  
    order\_id UUID REFERENCES orders(id) ON DELETE CASCADE,  
    inventory\_id UUID REFERENCES inventory(id),  
    quantity INT DEFAULT 1,  
    unit\_price NUMERIC(10,2) NOT NULL  
);
```

## **3\. Row-Level Security (RLS) Blueprint Example**

This is the Postgres RLS setup SQL template applied to all tenant tables. It checks the user's tenant context before returning rows.

```
-- Enable RLS on the patients table  
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;

-- Create policy for select/insert/update/delete scoped to user's tenant\_id  
CREATE POLICY tenant\_isolation\_policy ON patients  
    FOR ALL  
    USING (tenant\_id \= (SELECT tenant\_id FROM profiles WHERE id \= auth.uid()));  
```
