SET session_replication_role = replica;

--
-- PostgreSQL database dump
--

-- \restrict nyKQ36ux7d3ZNJgeDKaC02BZBevSTeq85QtrEXHkzilorf8af7oNRU6H4Hy5sfo

-- Dumped from database version 17.6
-- Dumped by pg_dump version 17.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: audit_log_entries; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."audit_log_entries" ("instance_id", "id", "payload", "created_at", "ip_address") VALUES
	('00000000-0000-0000-0000-000000000000', 'c6aa42dc-fead-4dea-8962-fb99a256053b', '{"action":"user_signedup","actor_id":"00000000-0000-0000-0000-000000000000","actor_username":"service_role","actor_via_sso":false,"log_type":"team","traits":{"provider":"email","user_email":"owner1@osms.dev","user_id":"165468e5-a3e8-416c-b4b0-650bd851cf08","user_phone":""}}', '2026-05-19 22:06:25.258913+00', ''),
	('00000000-0000-0000-0000-000000000000', '8ddc9a4b-400e-4e6a-aa93-fcbf659e29c9', '{"action":"user_signedup","actor_id":"00000000-0000-0000-0000-000000000000","actor_username":"service_role","actor_via_sso":false,"log_type":"team","traits":{"provider":"email","user_email":"owner2@osms.dev","user_id":"f2e77887-bbe2-4d39-be27-fdec41db460c","user_phone":""}}', '2026-05-19 22:06:25.439525+00', ''),
	('00000000-0000-0000-0000-000000000000', '92027120-8aa5-4b2a-a722-7e6ad2ad9290', '{"action":"login","actor_id":"165468e5-a3e8-416c-b4b0-650bd851cf08","actor_name":"Aarav Patel","actor_username":"owner1@osms.dev","actor_via_sso":false,"log_type":"account","traits":{"provider":"email"}}', '2026-05-19 22:13:00.698365+00', ''),
	('00000000-0000-0000-0000-000000000000', '6859ddaf-3e6b-41b4-95ac-e79a05da1b77', '{"action":"logout","actor_id":"165468e5-a3e8-416c-b4b0-650bd851cf08","actor_name":"Aarav Patel","actor_username":"owner1@osms.dev","actor_via_sso":false,"log_type":"account"}', '2026-05-19 22:37:42.282387+00', ''),
	('00000000-0000-0000-0000-000000000000', 'ba571f96-c89e-4a30-8855-73aa85a9a9b6', '{"action":"login","actor_id":"f2e77887-bbe2-4d39-be27-fdec41db460c","actor_name":"Priya Sharma","actor_username":"owner2@osms.dev","actor_via_sso":false,"log_type":"account","traits":{"provider":"email"}}', '2026-05-19 22:37:47.096815+00', '');


--
-- Data for Name: custom_oauth_providers; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: flow_state; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: users; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."users" ("instance_id", "id", "aud", "role", "email", "encrypted_password", "email_confirmed_at", "invited_at", "confirmation_token", "confirmation_sent_at", "recovery_token", "recovery_sent_at", "email_change_token_new", "email_change", "email_change_sent_at", "last_sign_in_at", "raw_app_meta_data", "raw_user_meta_data", "is_super_admin", "created_at", "updated_at", "phone", "phone_confirmed_at", "phone_change", "phone_change_token", "phone_change_sent_at", "email_change_token_current", "email_change_confirm_status", "banned_until", "reauthentication_token", "reauthentication_sent_at", "is_sso_user", "deleted_at", "is_anonymous") VALUES
	('00000000-0000-0000-0000-000000000000', '165468e5-a3e8-416c-b4b0-650bd851cf08', 'authenticated', 'authenticated', 'owner1@osms.dev', '$2a$10$nV8bZFT5SjnnFX2zBx7qE.i2zpiASvkDycDOp75VaAPwGJpI5LW6K', '2026-05-19 22:06:25.262245+00', NULL, '', NULL, '', NULL, '', '', NULL, '2026-05-19 22:13:00.700113+00', '{"provider": "email", "providers": ["email"]}', '{"full_name": "Aarav Patel", "email_verified": true}', NULL, '2026-05-19 22:06:25.249857+00', '2026-05-19 22:13:00.705511+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', 'f2e77887-bbe2-4d39-be27-fdec41db460c', 'authenticated', 'authenticated', 'owner2@osms.dev', '$2a$10$OWGkbL6YgaRayFs2vqzHeuKIezFNQPe05ZqG6.ZWsVyBlzQYngYNm', '2026-05-19 22:06:25.441012+00', NULL, '', NULL, '', NULL, '', '', NULL, '2026-05-19 22:37:47.098353+00', '{"provider": "email", "providers": ["email"]}', '{"full_name": "Priya Sharma", "email_verified": true}', NULL, '2026-05-19 22:06:25.434607+00', '2026-05-19 22:37:47.106866+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false);


--
-- Data for Name: identities; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."identities" ("provider_id", "user_id", "identity_data", "provider", "last_sign_in_at", "created_at", "updated_at", "id") VALUES
	('165468e5-a3e8-416c-b4b0-650bd851cf08', '165468e5-a3e8-416c-b4b0-650bd851cf08', '{"sub": "165468e5-a3e8-416c-b4b0-650bd851cf08", "email": "owner1@osms.dev", "email_verified": false, "phone_verified": false}', 'email', '2026-05-19 22:06:25.256585+00', '2026-05-19 22:06:25.256662+00', '2026-05-19 22:06:25.256662+00', '65046bd7-0c24-4004-9641-3dd7f8841c4b'),
	('f2e77887-bbe2-4d39-be27-fdec41db460c', 'f2e77887-bbe2-4d39-be27-fdec41db460c', '{"sub": "f2e77887-bbe2-4d39-be27-fdec41db460c", "email": "owner2@osms.dev", "email_verified": false, "phone_verified": false}', 'email', '2026-05-19 22:06:25.438321+00', '2026-05-19 22:06:25.438365+00', '2026-05-19 22:06:25.438365+00', 'f2c2c105-6ec5-4f50-9310-f52efadf211e');


--
-- Data for Name: instances; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: oauth_clients; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: sessions; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."sessions" ("id", "user_id", "created_at", "updated_at", "factor_id", "aal", "not_after", "refreshed_at", "user_agent", "ip", "tag", "oauth_client_id", "refresh_token_hmac_key", "refresh_token_counter", "scopes") VALUES
	('d6ca5ec2-619a-48cd-9983-a1403da79a7a', 'f2e77887-bbe2-4d39-be27-fdec41db460c', '2026-05-19 22:37:47.098476+00', '2026-05-19 22:37:47.098476+00', NULL, 'aal1', NULL, NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', '172.19.0.1', NULL, NULL, NULL, NULL, NULL);


--
-- Data for Name: mfa_amr_claims; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."mfa_amr_claims" ("session_id", "created_at", "updated_at", "authentication_method", "id") VALUES
	('d6ca5ec2-619a-48cd-9983-a1403da79a7a', '2026-05-19 22:37:47.107715+00', '2026-05-19 22:37:47.107715+00', 'password', 'e185ade8-829c-4bc6-b127-944a186c1aa5');


--
-- Data for Name: mfa_factors; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: mfa_challenges; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: oauth_authorizations; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: oauth_client_states; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: oauth_consents; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: one_time_tokens; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: refresh_tokens; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."refresh_tokens" ("instance_id", "id", "token", "user_id", "revoked", "created_at", "updated_at", "parent", "session_id") VALUES
	('00000000-0000-0000-0000-000000000000', 2, 'yy7g7go24azh', 'f2e77887-bbe2-4d39-be27-fdec41db460c', false, '2026-05-19 22:37:47.104942+00', '2026-05-19 22:37:47.104942+00', NULL, 'd6ca5ec2-619a-48cd-9983-a1403da79a7a');


--
-- Data for Name: sso_providers; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: saml_providers; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: saml_relay_states; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: sso_domains; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: webauthn_challenges; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: webauthn_credentials; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: tenants; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."tenants" ("id", "store_name", "tax_id", "logo_url", "created_at", "updated_at", "address") VALUES
	('46e8a140-56fe-410f-9c93-0158dde6ae84', 'Lumière Optical', '27ABCDE1234F1Z5', NULL, '2026-05-19 22:06:25.306117+00', '2026-05-19 22:06:25.306117+00', '14 Linking Road, Bandra West, Mumbai 400050'),
	('1d713fbd-1c02-4bd0-8f67-51034ce5c1f1', 'Clearview Eyewear', '29FGHIJ5678K2Y6', NULL, '2026-05-19 22:06:25.452367+00', '2026-05-19 22:06:25.452367+00', '88 MG Road, Indiranagar, Bengaluru 560038');


--
-- Data for Name: patients; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."patients" ("id", "tenant_id", "name", "phone", "age", "gender", "created_at") VALUES
	('225f84f5-01e0-428b-94ca-0a93b80e0e0f', '1d713fbd-1c02-4bd0-8f67-51034ce5c1f1', 'Rahul', '1111111111', 24, 'male', '2026-05-19 22:38:26.883893+00'),
	('9cbe650e-46db-4c58-9e0a-7ff05afeb44d', '1d713fbd-1c02-4bd0-8f67-51034ce5c1f1', 'Viraj Mavani', '8140740705', 25, 'male', '2026-05-19 22:40:00.832202+00');


--
-- Data for Name: profiles; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."profiles" ("id", "tenant_id", "full_name", "role", "created_at") VALUES
	('165468e5-a3e8-416c-b4b0-650bd851cf08', '46e8a140-56fe-410f-9c93-0158dde6ae84', 'Aarav Patel', 'store_admin', '2026-05-19 22:06:25.246424+00'),
	('f2e77887-bbe2-4d39-be27-fdec41db460c', '1d713fbd-1c02-4bd0-8f67-51034ce5c1f1', 'Priya Sharma', 'store_admin', '2026-05-19 22:06:25.434295+00');


--
-- Data for Name: eye_records; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."eye_records" ("id", "tenant_id", "patient_id", "recorded_by", "od_sph", "od_cyl", "od_axis", "od_add", "os_sph", "os_cyl", "os_axis", "os_add", "pd", "notes", "created_at", "od_va", "od_spl", "od_dv", "od_nv", "os_va", "os_spl", "os_dv", "os_nv") VALUES
	('1a2bb7f5-98a3-4351-8a85-34283ea89b39', '1d713fbd-1c02-4bd0-8f67-51034ce5c1f1', '225f84f5-01e0-428b-94ca-0a93b80e0e0f', 'f2e77887-bbe2-4d39-be27-fdec41db460c', 1.00, 2.00, 45, 1.00, 1.00, 2.00, 45, 1.00, NULL, 'Test', '2026-05-19 22:41:05.980792+00', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
	('37affd69-34ad-4088-9888-1e950df06ac0', '1d713fbd-1c02-4bd0-8f67-51034ce5c1f1', '225f84f5-01e0-428b-94ca-0a93b80e0e0f', 'f2e77887-bbe2-4d39-be27-fdec41db460c', 3.00, 2.00, 40, 1.00, 3.00, 2.00, 40, 1.00, 11, 'Test 2', '2026-05-19 22:43:19.989424+00', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);


--
-- Data for Name: inventory; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."inventory" ("id", "tenant_id", "sku", "barcode", "item_type", "brand", "model_name", "cost_price", "selling_price", "stock_qty", "min_alert_qty", "created_at") VALUES
	('74b96ea5-8974-4a9f-a076-624d16c87f7a', '1d713fbd-1c02-4bd0-8f67-51034ce5c1f1', 'FRM-RAYBA-32YMLB', '164254606109', 'frame', 'Ray-Ban', 'Aviator', 1500.00, 2500.00, 10, 9, '2026-05-19 22:45:31.262236+00'),
	('2acb8c46-d4aa-4957-80d4-245393d93837', '1d713fbd-1c02-4bd0-8f67-51034ce5c1f1', 'LNS-SUPER-NV6VAG', '783901286845', 'lens', 'Super', 'Lencs', 500.00, 1000.00, 20, 15, '2026-05-19 22:55:36.047165+00');


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."orders" ("id", "tenant_id", "patient_id", "eye_record_id", "status", "total_amount", "advance_paid", "created_at", "updated_at") VALUES
	('79daee70-9637-48f7-ad80-48657f37d5d1', '1d713fbd-1c02-4bd0-8f67-51034ce5c1f1', '225f84f5-01e0-428b-94ca-0a93b80e0e0f', '37affd69-34ad-4088-9888-1e950df06ac0', 'delivered', 5000.00, 1000.00, '2026-05-19 22:48:04.378597+00', '2026-05-19 22:49:31.687+00'),
	('6062905e-e5e2-42b0-9c21-c2c6370cf064', '1d713fbd-1c02-4bd0-8f67-51034ce5c1f1', '9cbe650e-46db-4c58-9e0a-7ff05afeb44d', NULL, 'delivered', 7000.00, 2000.00, '2026-05-19 22:56:28.774457+00', '2026-05-19 22:59:00.384+00');


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."order_items" ("id", "order_id", "inventory_id", "quantity", "unit_price") VALUES
	('811792ca-3a3e-48a8-91fb-23b99089c007', '79daee70-9637-48f7-ad80-48657f37d5d1', '74b96ea5-8974-4a9f-a076-624d16c87f7a', 2, 2500.00),
	('44133f53-bba5-4810-8ec1-634fdc0d9b17', '6062905e-e5e2-42b0-9c21-c2c6370cf064', '74b96ea5-8974-4a9f-a076-624d16c87f7a', 2, 2500.00),
	('bebd13f6-c80d-4a0c-8143-c17c2406e7ce', '6062905e-e5e2-42b0-9c21-c2c6370cf064', '2acb8c46-d4aa-4957-80d4-245393d93837', 2, 1000.00);


--
-- Data for Name: subscriptions; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: buckets; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

INSERT INTO "storage"."buckets" ("id", "name", "owner", "created_at", "updated_at", "public", "avif_autodetection", "file_size_limit", "allowed_mime_types", "owner_id", "type") VALUES
	('logos', 'logos', NULL, '2026-05-19 22:01:54.964871+00', '2026-05-19 22:01:54.964871+00', true, false, NULL, NULL, NULL, 'STANDARD')
ON CONFLICT (id) DO NOTHING;


--
-- Data for Name: buckets_analytics; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: buckets_vectors; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: iceberg_namespaces; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: iceberg_tables; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: objects; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: s3_multipart_uploads; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: s3_multipart_uploads_parts; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: vector_indexes; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: hooks; Type: TABLE DATA; Schema: supabase_functions; Owner: supabase_functions_admin
--



--
-- Name: refresh_tokens_id_seq; Type: SEQUENCE SET; Schema: auth; Owner: supabase_auth_admin
--

SELECT pg_catalog.setval('"auth"."refresh_tokens_id_seq"', 2, true);


--
-- Name: hooks_id_seq; Type: SEQUENCE SET; Schema: supabase_functions; Owner: supabase_functions_admin
--

SELECT pg_catalog.setval('"supabase_functions"."hooks_id_seq"', 1, false);


--
-- PostgreSQL database dump complete
--

-- \unrestrict nyKQ36ux7d3ZNJgeDKaC02BZBevSTeq85QtrEXHkzilorf8af7oNRU6H4Hy5sfo

RESET ALL;
