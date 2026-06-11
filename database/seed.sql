-- ============================================================
-- SEED DATA: São Paulo bus route system for local testing
-- ============================================================
-- Prerequisites: PostGIS must be enabled (run schema.sql first)
-- Usage: psql -d bus_routes -f database/seed.sql
-- ============================================================

BEGIN;

-- -----------------------------------------------------------
-- 1. CITY
-- -----------------------------------------------------------
INSERT INTO cities (name, slug, bounds)
VALUES (
  'São Paulo',
  'sao-paulo',
  ST_SetSRID(ST_MakePolygon(ST_MakeLine(ARRAY[
    ST_MakePoint(-46.73, -23.62),
    ST_MakePoint(-46.55, -23.62),
    ST_MakePoint(-46.55, -23.48),
    ST_MakePoint(-46.73, -23.48),
    ST_MakePoint(-46.73, -23.62)
  ])), 4326)
);

-- -----------------------------------------------------------
-- 2. BUS LINES
-- -----------------------------------------------------------
INSERT INTO buses (code, name, color, city_id) VALUES
  ('701A-10', 'Terminal Pirituba – Terminal Lapa via Av. Paulista', '#16A34A', 1),
  ('702U-10', 'Centro – Vila Mariana', '#2563EB', 1),
  ('8012-10', 'Lapa – Centro', '#DC2626', 1),
  ('8500-10', 'Pinheiros – Butantã via USP', '#EA580C', 1),
  ('917M-10', 'Brigadeiro – Berrini', '#7C3AED', 1);

-- -----------------------------------------------------------
-- 3. STOPS
-- -----------------------------------------------------------
INSERT INTO stops (name, location, city_id) VALUES
  -- Route 1 (701A-10 Green) stops
  ('Paraíso (Av. Paulista)', ST_SetSRID(ST_MakePoint(-46.6560, -23.5610), 4326)::geography, 1),
  ('Brigadeiro (Av. Paulista)', ST_SetSRID(ST_MakePoint(-46.6600, -23.5615), 4326)::geography, 1),
  ('Trianon-Masp',                ST_SetSRID(ST_MakePoint(-46.6650, -23.5618), 4326)::geography, 1),
  ('Consolação (Av. Paulista)',   ST_SetSRID(ST_MakePoint(-46.6700, -23.5625), 4326)::geography, 1),
  ('Paulista (Estação)',          ST_SetSRID(ST_MakePoint(-46.6740, -23.5630), 4326)::geography, 1),
  ('Clínicas (Av. Rebouças)',     ST_SetSRID(ST_MakePoint(-46.6790, -23.5650), 4326)::geography, 1),
  ('Sumaré (Av. Rebouças)',       ST_SetSRID(ST_MakePoint(-46.6840, -23.5670), 4326)::geography, 1),
  ('Pinheiros (Av. Rebouças)',    ST_SetSRID(ST_MakePoint(-46.6850, -23.5640), 4326)::geography, 1),

  -- Route 2 (702U-10 Blue) stops
  ('São Bento (Centro)',          ST_SetSRID(ST_MakePoint(-46.6370, -23.5440), 4326)::geography, 1),
  ('Sé (Praça da Sé)',            ST_SetSRID(ST_MakePoint(-46.6390, -23.5470), 4326)::geography, 1),
  ('Liberdade',                   ST_SetSRID(ST_MakePoint(-46.6390, -23.5520), 4326)::geography, 1),
  ('São Joaquim',                 ST_SetSRID(ST_MakePoint(-46.6390, -23.5570), 4326)::geography, 1),
  ('Paraíso (Av. Vergueiro)',     ST_SetSRID(ST_MakePoint(-46.6390, -23.5620), 4326)::geography, 1),
  ('Ana Rosa',                    ST_SetSRID(ST_MakePoint(-46.6390, -23.5670), 4326)::geography, 1),
  ('Santa Cruz',                  ST_SetSRID(ST_MakePoint(-46.6390, -23.5720), 4326)::geography, 1),
  ('Praça da Árvore',             ST_SetSRID(ST_MakePoint(-46.6390, -23.5770), 4326)::geography, 1),
  ('Saúde',                       ST_SetSRID(ST_MakePoint(-46.6390, -23.5820), 4326)::geography, 1),
  ('Vila Mariana',                ST_SetSRID(ST_MakePoint(-46.6390, -23.5870), 4326)::geography, 1),

  -- Route 3 (8012-10 Red) stops
  ('Lapa (Estação)',              ST_SetSRID(ST_MakePoint(-46.7070, -23.5270), 4326)::geography, 1),
  ('Barra Funda',                 ST_SetSRID(ST_MakePoint(-46.6950, -23.5350), 4326)::geography, 1),
  ('Marechal Deodoro',            ST_SetSRID(ST_MakePoint(-46.6830, -23.5400), 4326)::geography, 1),
  ('Santa Cecília',               ST_SetSRID(ST_MakePoint(-46.6710, -23.5430), 4326)::geography, 1),
  ('República',                   ST_SetSRID(ST_MakePoint(-46.6590, -23.5450), 4326)::geography, 1),
  ('Anhangabaú',                  ST_SetSRID(ST_MakePoint(-46.6470, -23.5460), 4326)::geography, 1),

  -- Route 4 (8500-10 Orange) stops
  ('Pinheiros (Estação)',         ST_SetSRID(ST_MakePoint(-46.6840, -23.5640), 4326)::geography, 1),
  ('Cidade Jardim',               ST_SetSRID(ST_MakePoint(-46.6900, -23.5655), 4326)::geography, 1),
  ('Hebraica',                    ST_SetSRID(ST_MakePoint(-46.6960, -23.5670), 4326)::geography, 1),
  ('PUC (Pontifícia Universidade)', ST_SetSRID(ST_MakePoint(-46.7020, -23.5680), 4326)::geography, 1),
  ('Rio Pequeno',                 ST_SetSRID(ST_MakePoint(-46.7080, -23.5690), 4326)::geography, 1),
  ('Butantã (Av. Eliseu de Almeida)', ST_SetSRID(ST_MakePoint(-46.7150, -23.5690), 4326)::geography, 1),
  ('USP (Cidade Universitária)',  ST_SetSRID(ST_MakePoint(-46.7210, -23.5690), 4326)::geography, 1),

  -- Route 5 (917M-10 Purple) stops
  ('Brigadeiro (Av. Brigadeiro)', ST_SetSRID(ST_MakePoint(-46.6540, -23.5620), 4326)::geography, 1),
  ('Ibirapuera (Av. Ibirapuera)', ST_SetSRID(ST_MakePoint(-46.6570, -23.5670), 4326)::geography, 1),
  ('Moema (Av. Ibirapuera)',      ST_SetSRID(ST_MakePoint(-46.6630, -23.5740), 4326)::geography, 1),
  ('Campo Belo',                  ST_SetSRID(ST_MakePoint(-46.6690, -23.5810), 4326)::geography, 1),
  ('Vereador (Av. Berrini)',      ST_SetSRID(ST_MakePoint(-46.6750, -23.5880), 4326)::geography, 1),
  ('Berrini (Av. Berrini)',       ST_SetSRID(ST_MakePoint(-46.6810, -23.5950), 4326)::geography, 1),
  ('Brooklin (Av. Berrini)',      ST_SetSRID(ST_MakePoint(-46.6860, -23.6000), 4326)::geography, 1),
  ('Berrini (Fim)',               ST_SetSRID(ST_MakePoint(-46.6970, -23.6060), 4326)::geography, 1);

-- -----------------------------------------------------------
-- 4. ROUTES (outbound for each bus line)
-- -----------------------------------------------------------
INSERT INTO routes (name, bus_id, direction) VALUES
  ('701A-10 – Av. Paulista (Leste→Oeste)',  1, 'outbound'),
  ('702U-10 – Centro→Vila Mariana',         2, 'outbound'),
  ('8012-10 – Lapa→Centro',                 3, 'outbound'),
  ('8500-10 – Pinheiros→Butantã',           4, 'outbound'),
  ('917M-10 – Brigadeiro→Berrini',          5, 'outbound');

-- -----------------------------------------------------------
-- 5. ROUTE-STOPS (ordered stops for each route)
-- -----------------------------------------------------------
-- Route 1 (701A-10 Green): stops 1-8
INSERT INTO route_stops (route_id, stop_id, sequence, arrival_time_minutes) VALUES
  (1, 1,  1,  0),
  (1, 2,  2,  2),
  (1, 3,  3,  4),
  (1, 4,  4,  6),
  (1, 5,  5,  8),
  (1, 6,  6, 11),
  (1, 7,  7, 14),
  (1, 8,  8, 16);

-- Route 2 (702U-10 Blue): stops 9-18
INSERT INTO route_stops (route_id, stop_id, sequence, arrival_time_minutes) VALUES
  (2, 9,  1,  0),
  (2, 10, 2,  2),
  (2, 11, 3,  4),
  (2, 12, 4,  6),
  (2, 13, 5,  8),
  (2, 14, 6, 10),
  (2, 15, 7, 12),
  (2, 16, 8, 14),
  (2, 17, 9, 16),
  (2, 18, 10, 18);

-- Route 3 (8012-10 Red): stops 19-24
INSERT INTO route_stops (route_id, stop_id, sequence, arrival_time_minutes) VALUES
  (3, 19, 1,  0),
  (3, 20, 2,  4),
  (3, 21, 3,  8),
  (3, 22, 4, 12),
  (3, 23, 5, 16),
  (3, 24, 6, 20),
  (3, 10, 7, 22); -- Sé (same stop as Route 2 stop 2)

-- Route 4 (8500-10 Orange): stops 25-31
INSERT INTO route_stops (route_id, stop_id, sequence, arrival_time_minutes) VALUES
  (4, 25, 1,  0),
  (4, 26, 2,  3),
  (4, 27, 3,  6),
  (4, 28, 4,  9),
  (4, 29, 5, 12),
  (4, 30, 6, 15),
  (4, 31, 7, 18);

-- Route 5 (917M-10 Purple): stops 32-39
INSERT INTO route_stops (route_id, stop_id, sequence, arrival_time_minutes) VALUES
  (5, 32, 1,  0),
  (5, 33, 2,  3),
  (5, 34, 3,  6),
  (5, 35, 4,  9),
  (5, 36, 5, 12),
  (5, 37, 6, 15),
  (5, 38, 7, 18),
  (5, 39, 8, 21);

-- -----------------------------------------------------------
-- 6. ROUTE GEOMETRY (LINESTRING for each route)
-- -----------------------------------------------------------
INSERT INTO route_geometry (route_id, geometry) VALUES
  -- Route 1: Av. Paulista + Rebouças (Paraíso → Pinheiros)
  (1, ST_SetSRID(ST_MakeLine(ARRAY[
    ST_MakePoint(-46.6560, -23.5610),
    ST_MakePoint(-46.6600, -23.5615),
    ST_MakePoint(-46.6650, -23.5618),
    ST_MakePoint(-46.6700, -23.5625),
    ST_MakePoint(-46.6740, -23.5630),
    ST_MakePoint(-46.6790, -23.5650),
    ST_MakePoint(-46.6840, -23.5670),
    ST_MakePoint(-46.6850, -23.5640)
  ]), 4326)::geography),

  -- Route 2: Centro → Vila Mariana (Av. Vergueiro)
  (2, ST_SetSRID(ST_MakeLine(ARRAY[
    ST_MakePoint(-46.6370, -23.5440),
    ST_MakePoint(-46.6390, -23.5470),
    ST_MakePoint(-46.6390, -23.5520),
    ST_MakePoint(-46.6390, -23.5570),
    ST_MakePoint(-46.6390, -23.5620),
    ST_MakePoint(-46.6390, -23.5670),
    ST_MakePoint(-46.6390, -23.5720),
    ST_MakePoint(-46.6390, -23.5770),
    ST_MakePoint(-46.6390, -23.5820),
    ST_MakePoint(-46.6390, -23.5870)
  ]), 4326)::geography),

  -- Route 3: Lapa → Centro
  (3, ST_SetSRID(ST_MakeLine(ARRAY[
    ST_MakePoint(-46.7070, -23.5270),
    ST_MakePoint(-46.6950, -23.5350),
    ST_MakePoint(-46.6830, -23.5400),
    ST_MakePoint(-46.6710, -23.5430),
    ST_MakePoint(-46.6590, -23.5450),
    ST_MakePoint(-46.6470, -23.5460),
    ST_MakePoint(-46.6390, -23.5470)
  ]), 4326)::geography),

  -- Route 4: Pinheiros → Butantã
  (4, ST_SetSRID(ST_MakeLine(ARRAY[
    ST_MakePoint(-46.6840, -23.5640),
    ST_MakePoint(-46.6900, -23.5655),
    ST_MakePoint(-46.6960, -23.5670),
    ST_MakePoint(-46.7020, -23.5680),
    ST_MakePoint(-46.7080, -23.5690),
    ST_MakePoint(-46.7150, -23.5690),
    ST_MakePoint(-46.7210, -23.5690)
  ]), 4326)::geography),

  -- Route 5: Brigadeiro → Berrini
  (5, ST_SetSRID(ST_MakeLine(ARRAY[
    ST_MakePoint(-46.6540, -23.5620),
    ST_MakePoint(-46.6570, -23.5670),
    ST_MakePoint(-46.6630, -23.5740),
    ST_MakePoint(-46.6690, -23.5810),
    ST_MakePoint(-46.6750, -23.5880),
    ST_MakePoint(-46.6810, -23.5950),
    ST_MakePoint(-46.6860, -23.6000),
    ST_MakePoint(-46.6970, -23.6060)
  ]), 4326)::geography);

-- -----------------------------------------------------------
-- 7. SCHEDULES
-- -----------------------------------------------------------
INSERT INTO schedules (route_id, day_type, departure_time, frequency_minutes) VALUES
  -- Route 1 (701A-10)
  (1, 'weekday',  '06:00', 10),
  (1, 'weekday',  '07:00', 8),
  (1, 'weekday',  '08:00', 8),
  (1, 'weekday',  '09:00', 10),
  (1, 'weekday',  '12:00', 12),
  (1, 'weekday',  '17:00', 8),
  (1, 'weekday',  '18:00', 8),
  (1, 'weekday',  '19:00', 10),
  (1, 'saturday', '07:00', 15),
  (1, 'saturday', '10:00', 15),
  (1, 'saturday', '14:00', 15),
  (1, 'saturday', '18:00', 15),
  (1, 'sunday',   '08:00', 20),
  (1, 'sunday',   '12:00', 20),
  (1, 'sunday',   '16:00', 20),

  -- Route 2 (702U-10)
  (2, 'weekday',  '06:00', 12),
  (2, 'weekday',  '08:00', 10),
  (2, 'weekday',  '12:00', 15),
  (2, 'weekday',  '17:00', 10),
  (2, 'weekday',  '19:00', 12),
  (2, 'saturday', '07:00', 18),
  (2, 'saturday', '12:00', 18),
  (2, 'saturday', '17:00', 18),
  (2, 'sunday',   '08:00', 25),
  (2, 'sunday',   '13:00', 25),

  -- Route 3 (8012-10)
  (3, 'weekday',  '05:30', 10),
  (3, 'weekday',  '07:00', 8),
  (3, 'weekday',  '09:00', 10),
  (3, 'weekday',  '12:00', 12),
  (3, 'weekday',  '17:00', 8),
  (3, 'weekday',  '20:00', 12),
  (3, 'saturday', '06:00', 15),
  (3, 'saturday', '10:00', 15),
  (3, 'saturday', '14:00', 15),
  (3, 'saturday', '18:00', 15),
  (3, 'sunday',   '07:00', 20),
  (3, 'sunday',   '11:00', 20),
  (3, 'sunday',   '15:00', 20),
  (3, 'sunday',   '19:00', 20),

  -- Route 4 (8500-10)
  (4, 'weekday',  '06:00', 10),
  (4, 'weekday',  '08:00', 10),
  (4, 'weekday',  '12:00', 15),
  (4, 'weekday',  '17:00', 10),
  (4, 'weekday',  '19:00', 12),
  (4, 'saturday', '07:00', 20),
  (4, 'saturday', '13:00', 20),
  (4, 'sunday',   '08:00', 30),
  (4, 'sunday',   '14:00', 30),

  -- Route 5 (917M-10)
  (5, 'weekday',  '06:00', 8),
  (5, 'weekday',  '07:00', 6),
  (5, 'weekday',  '08:00', 6),
  (5, 'weekday',  '09:00', 8),
  (5, 'weekday',  '12:00', 10),
  (5, 'weekday',  '17:00', 6),
  (5, 'weekday',  '18:00', 6),
  (5, 'weekday',  '19:00', 8),
  (5, 'saturday', '07:00', 12),
  (5, 'saturday', '10:00', 12),
  (5, 'saturday', '14:00', 12),
  (5, 'saturday', '18:00', 12),
  (5, 'sunday',   '08:00', 20),
  (5, 'sunday',   '12:00', 20),
  (5, 'sunday',   '16:00', 20),
  (5, 'sunday',   '19:00', 20);

-- -----------------------------------------------------------
-- 8. ADDRESSES (sample for geocoding)
-- -----------------------------------------------------------
INSERT INTO addresses (street, number, city_id, location) VALUES
  ('Avenida Paulista', '1000', 1, ST_SetSRID(ST_MakePoint(-46.6560, -23.5610), 4326)::geography),
  ('Avenida Paulista', '2000', 1, ST_SetSRID(ST_MakePoint(-46.6650, -23.5618), 4326)::geography),
  ('Avenida Paulista', '3000', 1, ST_SetSRID(ST_MakePoint(-46.6740, -23.5630), 4326)::geography),
  ('Rua da Consolação', '500', 1, ST_SetSRID(ST_MakePoint(-46.6700, -23.5625), 4326)::geography),
  ('Avenida Rebouças', '1000', 1, ST_SetSRID(ST_MakePoint(-46.6840, -23.5670), 4326)::geography),
  ('Avenida Rebouças', '2000', 1, ST_SetSRID(ST_MakePoint(-46.6850, -23.5640), 4326)::geography),
  ('Praça da Sé', '1', 1, ST_SetSRID(ST_MakePoint(-46.6390, -23.5470), 4326)::geography),
  ('Avenida Vergueiro', '1000', 1, ST_SetSRID(ST_MakePoint(-46.6390, -23.5620), 4326)::geography),
  ('Avenida Vergueiro', '3000', 1, ST_SetSRID(ST_MakePoint(-46.6390, -23.5770), 4326)::geography),
  ('Rua Lapa', '100', 1, ST_SetSRID(ST_MakePoint(-46.7070, -23.5270), 4326)::geography),
  ('Avenida Eliseu de Almeida', '500', 1, ST_SetSRID(ST_MakePoint(-46.7150, -23.5690), 4326)::geography),
  ('Avenida Brigadeiro Faria Lima', '1000', 1, ST_SetSRID(ST_MakePoint(-46.6540, -23.5620), 4326)::geography),
  ('Avenida Brigadeiro Faria Lima', '3000', 1, ST_SetSRID(ST_MakePoint(-46.6690, -23.5810), 4326)::geography),
  ('Avenida Berrini', '500', 1, ST_SetSRID(ST_MakePoint(-46.6810, -23.5950), 4326)::geography),
  ('Avenida Berrini', '1500', 1, ST_SetSRID(ST_MakePoint(-46.6970, -23.6060), 4326)::geography);

COMMIT;
