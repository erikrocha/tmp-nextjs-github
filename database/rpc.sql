-- ============================================================
-- Supabase RPC functions for spatial queries
-- Run this AFTER schema.sql and seed.sql
-- ============================================================

-- 1. Find stops near a point (ordered by distance)
CREATE OR REPLACE FUNCTION find_nearby_stops(
  lng float8,
  lat float8,
  radius_meters float8 DEFAULT 500
)
RETURNS TABLE(id int, name varchar, city_id int, location jsonb, distance float8)
LANGUAGE sql STABLE
AS $$
  SELECT id, name, city_id,
         ST_AsGeoJSON(location, 6)::jsonb AS location,
         ST_Distance(location, ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography) AS distance
  FROM stops
  WHERE ST_DWithin(location, ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography, radius_meters)
  ORDER BY distance
  LIMIT 5;
$$;

-- 2. Get all routes that pass through given stops (with bus info)
CREATE OR REPLACE FUNCTION get_routes_through_stops(stop_ids int[])
RETURNS TABLE(
  route_id int, stop_id int, sequence int,
  route_name varchar, direction varchar,
  bus_id int, bus_code varchar, bus_name varchar, bus_color varchar,
  arrival_time_minutes int
)
LANGUAGE sql STABLE
AS $$
  SELECT rs.route_id, rs.stop_id, rs.sequence,
         r.name, r.direction,
         b.id, b.code, b.name, b.color,
         rs.arrival_time_minutes
  FROM route_stops rs
  JOIN routes r ON r.id = rs.route_id
  JOIN buses b ON b.id = r.bus_id
  WHERE rs.stop_id = ANY(stop_ids)
  ORDER BY rs.route_id, rs.sequence;
$$;

-- 3. Get LINESTRING geometry for a route
CREATE OR REPLACE FUNCTION get_route_geometry(p_route_id int)
RETURNS TABLE(geometry jsonb, distance_meters float8)
LANGUAGE sql STABLE
AS $$
  SELECT ST_AsGeoJSON(rg.geometry, 6)::jsonb AS geometry, rg.distance_meters
  FROM route_geometry rg
  WHERE rg.route_id = p_route_id
  LIMIT 1;
$$;

-- 4. Get all stops along a route with sequence and times
CREATE OR REPLACE FUNCTION get_route_stops(p_route_id int)
RETURNS TABLE(id int, name varchar, city_id int, location jsonb, sequence int, arrival_time_minutes int)
LANGUAGE sql STABLE
AS $$
  SELECT s.id, s.name, s.city_id,
         ST_AsGeoJSON(s.location, 6)::jsonb AS location,
         rs.sequence, rs.arrival_time_minutes
  FROM route_stops rs
  JOIN stops s ON s.id = rs.stop_id
  WHERE rs.route_id = p_route_id
  ORDER BY rs.sequence;
$$;

-- 5. Find potential transfer stops between two sets of routes
CREATE OR REPLACE FUNCTION get_transfer_stops(
  origin_route_ids int[],
  dest_route_ids int[]
)
RETURNS TABLE(origin_route_id int, dest_route_id int, transfer_stop_id int, origin_seq int, dest_seq int)
LANGUAGE sql STABLE
AS $$
  SELECT rs1.route_id, rs2.route_id, rs1.stop_id, rs1.sequence, rs2.sequence
  FROM route_stops rs1
  JOIN route_stops rs2 ON rs2.stop_id = rs1.stop_id AND rs2.route_id = ANY(dest_route_ids)
  WHERE rs1.route_id = ANY(origin_route_ids)
    AND rs2.route_id != rs1.route_id;
$$;

-- 6. Get a single stop by ID
CREATE OR REPLACE FUNCTION get_stop_by_id(stop_id int)
RETURNS TABLE(id int, name varchar, city_id int, location jsonb)
LANGUAGE sql STABLE
AS $$
  SELECT id, name, city_id,
         ST_AsGeoJSON(location, 6)::jsonb AS location
  FROM stops
  WHERE id = stop_id
  LIMIT 1;
$$;

-- 7. Get route details with bus info
CREATE OR REPLACE FUNCTION get_route_details(route_id int)
RETURNS TABLE(id int, name varchar, direction varchar, bus_id int, bus_code varchar, bus_name varchar, bus_color varchar)
LANGUAGE sql STABLE
AS $$
  SELECT r.id, r.name, r.direction,
         b.id, b.code, b.name, b.color
  FROM routes r
  JOIN buses b ON b.id = r.bus_id
  WHERE r.id = route_id
  LIMIT 1;
$$;

-- 8. Get schedules for a route on a given day type
CREATE OR REPLACE FUNCTION get_schedules_by_route(p_route_id int, p_day_type varchar)
RETURNS TABLE(id int, day_type varchar, departure_time text, frequency_minutes int,
              route_name varchar, bus_code varchar, bus_name varchar, bus_color varchar)
LANGUAGE sql STABLE
AS $$
  SELECT s.id, s.day_type, s.departure_time::text, s.frequency_minutes,
         r.name, b.code, b.name, b.color
  FROM schedules s
  JOIN routes r ON r.id = s.route_id
  JOIN buses b ON b.id = r.bus_id
  WHERE s.route_id = p_route_id AND s.day_type = p_day_type
  ORDER BY s.departure_time;
$$;
