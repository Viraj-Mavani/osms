# **Business Requirements Document (BRD)**

**Project Name:** Optical Store Management System (OSMS) \- SaaS Platform

**Document Version:** 2.0

**Date:** May 19, 2026

## **1\. Executive Summary**

The Optical Store Management System (OSMS) is a cloud-based, multi-tenant B2B Software-as-a-Service (SaaS) platform designed for optical retail businesses. It provides a comprehensive, digital solution for store owners to manage patient clinical records, order lifecycles, complex inventory (frames/lenses), and financial health. Offered on a subscription basis, OSMS allows independent optical shops and small chains to digitize their operations without heavy upfront software development costs.

## **2\. Project Objectives**

* **Multi-Tenant SaaS Architecture:** Provide a secure, scalable platform where multiple independent optical stores can subscribe and operate within their own isolated data environments.  
* **Streamline Retail Operations:** Centralize patient history, point-of-sale (POS) ordering, and prescription tracking.  
* **Robust Inventory & Barcoding:** Offer precision tracking of frames, lenses, and accessories with native barcode scanner support to eliminate manual entry errors.  
* **Revenue Generation:** Create a recurring revenue stream (Subscription Model) with automated billing for the platform owners.

## **3\. User Roles & Permissions**

Because this is a SaaS platform, roles are split between the Platform Owners and the Subscribing Customers.

**A. Platform Level (SaaS Owners)**

* **Super Admin:** Manages the entire SaaS platform. Can onboard/offboard tenant stores, manage subscription tiers, view global platform revenue, and handle system-wide settings. Cannot access individual patient health data of tenants.

**B. Tenant Level (Subscribing Optical Stores)**

* **Store Admin (Owner):** Full access to their specific store's data. Can view financial analytics, process payroll/commissions, perform bulk inventory deletion, and manage staff accounts.  
* **Store Staff/Optician:** Access to the POS Dashboard, Patient Eye Records, Order Management, and Barcode Scanning for sales/stocking. Restricted from viewing store profitability margins or altering past financial ledgers.

## **4\. Functional Requirements (Core Modules)**

### **4.1. Tenant Registration & Onboarding (New Module)**

* **Sign-up Flow:** Self-serve registration for new optical stores, including capturing store name, GST/Tax ID, address, and logo.  
* **Subscription Management:** Ability for the Store Admin to view their current plan (e.g., Basic, Pro), check billing cycles, and upgrade/downgrade.

### **4.2. POS Dashboard (The Command Center)**

A real-time overview for the store staff.

* **Quick Metrics:** Today's Sales, Pending Deliveries, Appointments (if applicable).  
* **Alerts/Notifications:** Low stock alerts, overdue patient pickups, and subscription renewal warnings.  
* **Quick Actions:** Shortcuts to "Scan Barcode," "New Estimate," and "New Eye Record."

### **4.3. Patient & Clinical Records**

Secure capture of customer and optometry data.

* **Patient Profile:** Name, Phone Number, Age, Gender.  
* **Prescription Data (Rx):** Structured fields for Right Eye (OD) and Left Eye (OS) covering SPH, CYL, Axis, V/S (Vision / Visual Acuity), ADD, Spl (Special / Single Vision), D.V. (Distance Vision), N.V. (Near Vision), and PD.  
* **Historical Timeline:** A unified view of a patient's past prescriptions and purchase history.

### **4.4. Order Management (Estimates & Delivery)**

Tracks the transaction lifecycle.

* **Estimate / Order Creation:**  
  * Link to a Patient Profile and Rx.  
  * **Barcode POS:** Scan a frame/accessory barcode to instantly add it to the estimate.  
  * Select specific lens matrices.  
* **Payment Tracking:** Record advances, calculate pending balances, and generate digital/printable receipts containing the store's custom logo.  
* **Kanban Delivery Queue:** Track orders through statuses: *Pending (Lab)* \-\> *Ready for Pickup* \-\> *Delivered & Settled*.

### **4.5. Advanced Inventory & Stock Management**

* **Barcode & SKU Engine:**  
  * System automatically generates a unique SKU/Barcode for every new batch of frames or accessories entered.  
  * Provide a printable format compatible with standard thermal barcode printers.  
* **Hardware Integration:** UI fields must be optimized to accept rapid input from standard USB/Bluetooth barcode scanners.  
* **Lens Matrix:** A specialized grid view for lenses to track stock based on power (SPH vs CYL matrix).  
* **Stock Audits:** Allow staff to scan physical items in the shop to quickly reconcile against system quantities.  
* **Note:** Operations should work even if the tenant does not have a barcode reader machine.

### **4.6. Financials & Analytics**

* **Ledger View:** Chronological list of transactions (advances, final payments).  
* **Store Analytics & Filters:** Reports on Total Revenue, Cost of Goods Sold (COGS), Gross Profit, and Best-Selling Brands.  
* **Pending Dues Report:** Easily identify customers who owe balances.

### **4.7. Global Search**

* **Omni-Search:** Searching a phone number or name returns Patient Profiles, Eye Records, and Orders. Searching a SKU returns exact stock location and availability.

## **5\. Non-Functional Requirements**

* **Data Isolation & Security (Critical):** Tenant architecture must strictly isolate databases or use row-level security to ensure Store A cannot access Store B's data under any circumstances. Compliance with standard data privacy regulations.  
* **Scalability:** The cloud infrastructure must dynamically scale to support hundreds of subscribing stores and concurrent users.  
* **Performance:** Barcode scanning must register in the UI instantaneously (\<0.5 seconds) to prevent checkout bottlenecks.  
* **Responsive Web App:** Must be fully functional on desktop PCs (front counter) and tablets (floor staff assisting customers).  
* Must handle data with pagination/lazy loading to prevent delays.

## **6\. Future Scope (Phase 2 & 3\)**

* **Multi-Branch Support:** Allow a single subscriber to manage multiple store locations with centralized inventory transfers.  
* **WhatsApp API Integration:** Automated digital receipts and "Ready for Pickup" notifications for the store's customers.  
* **Vendor Procurement:** Automated purchase orders sent directly to lens manufacturing labs when local stock falls below a threshold.  
* **White-labeling:** Allow higher-tier subscribers to map the system to their own custom domain name (e.g., portal.sahajoptical.com).