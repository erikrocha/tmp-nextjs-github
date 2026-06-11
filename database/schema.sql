-- Enable PostGIS extension (required for spatial queries)
CREATE EXTENSION IF NOT EXISTS postgis;

-- Cities
CREATE TABLE cities (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  bounds GEOMETRY(POLYGON, 4326),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Bus lines (e.g., "701A-10")
CREATE TABLE buses (
  id SERIAL PRIMARY KEY,
  code VARCHAR(20) NOT NULL,
  name VARCHAR(200) NOT NULL,
  color VARCHAR(7) NOT NULL DEFAULT '#2563EB',
  city_id INTEGER NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(code, city_id)
);

-- Bus stops (georeferenced with PostGIS geography)
CREATE TABLE stops (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  location GEOGRAPHY(POINT, 4326) NOT NULL,
  city_id INTEGER NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Routes (each bus line can have outbound and return)
CREATE TABLE routes (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  bus_id INTEGER NOT NULL REFERENCES buses(id) ON DELETE CASCADE,
  direction VARCHAR(20) NOT NULL CHECK (direction IN ('outbound', 'return')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(bus_id, direction)
);

-- Junction table: which stops belong to which route, in order
CREATE TABLE route_stops (
  id SERIAL PRIMARY KEY,
  route_id INTEGER NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
  stop_id INTEGER NOT NULL REFERENCES stops(id) ON DELETE CASCADE,
  sequence INTEGER NOT NULL,
  arrival_time_minutes INTEGER,
  UNIQUE(route_id, sequence)
);

-- Full route geometry as a LINESTRING for map rendering
CREATE TABLE route_geometry (
  id SERIAL PRIMARY KEY,
  route_id INTEGER NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
  geometry GEOGRAPHY(LINESTRING, 4326) NOT NULL,
  distance_meters DOUBLE PRECISION GENERATED ALWAYS AS (ST_Length(geometry)) STORED
);

-- Schedules (frequency-based)
CREATE TABLE schedules (
  id SERIAL PRIMARY KEY,
  route_id INTEGER NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
  day_type VARCHAR(20) NOT NULL CHECK (day_type IN ('weekday', 'saturday', 'sunday')),
  departure_time TIME NOT NULL,
  frequency_minutes INTEGER
);

-- Addresses for geocoding
CREATE TABLE addresses (
  id SERIAL PRIMARY KEY,
  street VARCHAR(200) NOT NULL,
  number VARCHAR(20),
  city_id INTEGER NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  location GEOGRAPHY(POINT, 4326) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Spatial indexes for fast proximity searches
CREATE INDEX idx_stops_location ON stops USING GIST (location);
CREATE INDEX idx_addresses_location ON addresses USING GIST (location);
CREATE INDEX idx_route_geometry_geometry ON route_geometry USING GIST (geometry);

-- B-tree indexes for joins and filtering
CREATE INDEX idx_stops_city_id ON stops(city_id);
CREATE INDEX idx_buses_city_id ON buses(city_id);
CREATE INDEX idx_routes_bus_id ON routes(bus_id);
CREATE INDEX idx_route_stops_route_id ON route_stops(route_id);
CREATE INDEX idx_route_stops_stop_id ON route_stops(stop_id);
CREATE INDEX idx_route_stops_sequence ON route_stops(route_id, sequence);
CREATE INDEX idx_route_geometry_route_id ON route_geometry(route_id);
CREATE INDEX idx_schedules_route_id ON schedules(route_id);
CREATE INDEX idx_addresses_city_id ON addresses(city_id);
