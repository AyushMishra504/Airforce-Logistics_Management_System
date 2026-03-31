-- ============================================
-- MILITARY LOGISTICS DATABASE SYSTEM
-- Indian Air Force (IAF) Schema & Seed Data
-- ============================================

-- Create database (run this separately if needed)
-- CREATE DATABASE military_logistics;

-- ============================================
-- TABLE DEFINITIONS
-- ============================================

-- 1. Squadron Table (must be created first — referenced by others)
CREATE TABLE IF NOT EXISTS Squadron (
    squadron_id SERIAL PRIMARY KEY,
    squadron_name VARCHAR(100) NOT NULL,
    base_location VARCHAR(100) NOT NULL
);

-- 2. Aircraft Table
CREATE TABLE IF NOT EXISTS Aircraft (
    aircraft_id SERIAL PRIMARY KEY,
    model VARCHAR(50) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Active'
        CHECK (status IN ('Active', 'Under Maintenance', 'Retired', 'Grounded')),
    squadron_id INT REFERENCES Squadron(squadron_id) ON DELETE SET NULL
);

-- 3. Personnel Table
CREATE TABLE IF NOT EXISTS Personnel (
    personnel_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    rank VARCHAR(50) NOT NULL,
    role VARCHAR(50) NOT NULL,
    squadron_id INT REFERENCES Squadron(squadron_id) ON DELETE SET NULL
);

-- 4. Maintenance Table
CREATE TABLE IF NOT EXISTS Maintenance (
    maintenance_id SERIAL PRIMARY KEY,
    aircraft_id INT REFERENCES Aircraft(aircraft_id) ON DELETE CASCADE,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    status VARCHAR(20) NOT NULL DEFAULT 'Pending'
        CHECK (status IN ('Pending', 'In Progress', 'Completed')),
    description TEXT,
    engineer_id INT REFERENCES Personnel(personnel_id) ON DELETE SET NULL
);

-- 5. Runway Schedule Table
CREATE TABLE IF NOT EXISTS Runway_Schedule (
    schedule_id SERIAL PRIMARY KEY,
    aircraft_id INT REFERENCES Aircraft(aircraft_id) ON DELETE CASCADE,
    runway_no INT NOT NULL,
    takeoff_time TIMESTAMP,
    landing_time TIMESTAMP,
    operation_type VARCHAR(20) DEFAULT 'Routine'
        CHECK (operation_type IN ('Routine', 'Training', 'Combat', 'Reconnaissance', 'Emergency'))
);

-- ============================================
-- SCHEMA EVOLUTION (ALTER TABLE demo)
-- ============================================

ALTER TABLE Aircraft
ADD COLUMN IF NOT EXISTS last_serviced DATE;

-- ============================================
-- VIEWS
-- ============================================

-- View 1: Active Aircraft with Squadron info
CREATE OR REPLACE VIEW active_aircraft AS
SELECT a.aircraft_id, a.model, a.status, a.last_serviced,
       s.squadron_name, s.base_location
FROM Aircraft a
JOIN Squadron s ON a.squadron_id = s.squadron_id
WHERE a.status = 'Active';

-- View 2: Maintenance Summary Dashboard
CREATE OR REPLACE VIEW maintenance_summary AS
SELECT m.maintenance_id, a.model AS aircraft_model, a.aircraft_id,
       m.date, m.status, m.description,
       p.name AS engineer_name, p.rank AS engineer_rank
FROM Maintenance m
JOIN Aircraft a ON m.aircraft_id = a.aircraft_id
LEFT JOIN Personnel p ON m.engineer_id = p.personnel_id;

-- ============================================
-- TRIGGER: Auto-update Aircraft status on Maintenance insert
-- ============================================

CREATE OR REPLACE FUNCTION update_aircraft_status()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'Pending' OR NEW.status = 'In Progress' THEN
        UPDATE Aircraft
        SET status = 'Under Maintenance'
        WHERE aircraft_id = NEW.aircraft_id;
    ELSIF NEW.status = 'Completed' THEN
        UPDATE Aircraft
        SET status = 'Active',
            last_serviced = NEW.date
        WHERE aircraft_id = NEW.aircraft_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop trigger if exists, then create
DROP TRIGGER IF EXISTS maintenance_trigger ON Maintenance;

CREATE TRIGGER maintenance_trigger
AFTER INSERT OR UPDATE ON Maintenance
FOR EACH ROW
EXECUTE FUNCTION update_aircraft_status();

-- ============================================
-- SEED DATA — Indian Air Force
-- ============================================

-- Squadrons (Real IAF Squadrons)
INSERT INTO Squadron (squadron_name, base_location) VALUES
('No. 1 Squadron "Tigers"', 'AFS Gwalior, Madhya Pradesh'),
('No. 2 Squadron "Winged Arrows"', 'AFS Kalaikunda, West Bengal'),
('No. 17 Squadron "Golden Arrows"', 'AFS Ambala, Haryana'),
('No. 45 Squadron "Flying Daggers"', 'AFS Sulur, Tamil Nadu'),
('No. 101 Squadron "Falcons"', 'AFS Hasimara, West Bengal'),
('No. 7 Squadron "Battle Axes"', 'AFS Pathankot, Punjab'),
('No. 18 Squadron "Flying Bullets"', 'AFS Kalaikunda, West Bengal'),
('No. 10 Squadron "Winged Dagger"', 'AFS Jodhpur, Rajasthan')
ON CONFLICT DO NOTHING;

-- Aircraft (Real IAF Aircraft Models)
INSERT INTO Aircraft (model, status, squadron_id, last_serviced) VALUES
('Sukhoi Su-30MKI', 'Active', 1, '2026-02-15'),
('Sukhoi Su-30MKI', 'Active', 1, '2026-01-20'),
('Dassault Rafale', 'Active', 3, '2026-03-01'),
('Dassault Rafale', 'Active', 3, '2026-02-28'),
('HAL Tejas Mk1', 'Active', 4, '2026-03-10'),
('HAL Tejas Mk1', 'Under Maintenance', 4, '2025-12-05'),
('Mirage 2000', 'Active', 2, '2026-01-15'),
('MiG-29 UPG', 'Active', 5, '2026-02-10'),
('MiG-29 UPG', 'Grounded', 5, '2025-10-20'),
('SEPECAT Jaguar', 'Active', 6, '2026-01-30'),
('SEPECAT Jaguar', 'Retired', 6, NULL),
('HAL Tejas Mk1A', 'Active', 7, '2026-03-15'),
('Sukhoi Su-30MKI', 'Active', 8, '2026-03-20'),
('Dassault Rafale', 'Active', 3, '2026-03-18'),
('MiG-21 Bison', 'Retired', 2, NULL)
ON CONFLICT DO NOTHING;

-- Personnel (Indian names & IAF Ranks)
INSERT INTO Personnel (name, rank, role, squadron_id) VALUES
('Wg Cdr Rajesh Sharma', 'Wing Commander', 'Commanding Officer', 1),
('Sqn Ldr Vikram Singh', 'Squadron Leader', 'Pilot', 1),
('Flt Lt Arjun Mehta', 'Flight Lieutenant', 'Pilot', 3),
('Gp Capt Suresh Nair', 'Group Captain', 'Base Commander', 3),
('Wg Cdr Priya Deshmukh', 'Wing Commander', 'Commanding Officer', 4),
('Sgt Ravi Kumar', 'Sergeant', 'Aircraft Technician', 1),
('Cpl Anil Yadav', 'Corporal', 'Maintenance Engineer', 2),
('Flt Lt Neha Kapoor', 'Flight Lieutenant', 'Pilot', 5),
('Sqn Ldr Amit Patel', 'Squadron Leader', 'Maintenance Officer', 4),
('Wg Cdr Deepak Joshi', 'Wing Commander', 'Commanding Officer', 6),
('Sgt Manoj Tiwari', 'Sergeant', 'Avionics Technician', 3),
('Cpl Sunil Reddy', 'Corporal', 'Ground Crew', 7),
('Flt Lt Kavita Rao', 'Flight Lieutenant', 'Pilot', 8),
('LAC Ramesh Gupta', 'Leading Aircraftman', 'Maintenance Engineer', 5),
('Sqn Ldr Pooja Iyer', 'Squadron Leader', 'Navigation Officer', 2)
ON CONFLICT DO NOTHING;

-- Maintenance Records
INSERT INTO Maintenance (aircraft_id, date, status, description, engineer_id) VALUES
(6, '2026-03-25', 'In Progress', 'Engine overhaul and compressor blade replacement', 9),
(9, '2026-03-20', 'Pending', 'Landing gear inspection and hydraulic system check', 14),
(1, '2026-02-15', 'Completed', 'Routine 500-hour service and avionics calibration', 6),
(3, '2026-03-01', 'Completed', 'Radar system upgrade and software patch', 11),
(10, '2026-01-30', 'Completed', 'Ejection seat inspection and parachute repack', 7),
(8, '2026-02-10', 'Completed', 'Airframe stress test and corrosion treatment', 14),
(12, '2026-03-28', 'Pending', 'Pre-delivery inspection for new Tejas Mk1A', 12)
ON CONFLICT DO NOTHING;

-- Runway Schedule
INSERT INTO Runway_Schedule (aircraft_id, runway_no, takeoff_time, landing_time, operation_type) VALUES
(1, 1, '2026-03-31 06:00:00', '2026-03-31 08:30:00', 'Training'),
(3, 2, '2026-03-31 07:00:00', '2026-03-31 09:00:00', 'Combat'),
(5, 1, '2026-03-31 10:00:00', '2026-03-31 11:30:00', 'Routine'),
(8, 3, '2026-03-31 09:00:00', '2026-03-31 11:00:00', 'Reconnaissance'),
(13, 2, '2026-03-31 12:00:00', '2026-03-31 14:00:00', 'Training'),
(7, 1, '2026-03-31 14:00:00', '2026-03-31 16:00:00', 'Routine'),
(4, 3, '2026-04-01 06:30:00', '2026-04-01 08:30:00', 'Combat'),
(12, 2, '2026-04-01 09:00:00', '2026-04-01 10:30:00', 'Training')
ON CONFLICT DO NOTHING;
