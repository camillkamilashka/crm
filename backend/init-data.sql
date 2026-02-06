-- Insert demo admin
INSERT INTO employees (login, password_hash, full_name, role, is_active) 
VALUES ('admin', 'demo', 'Администратор', 'admin', true)
ON CONFLICT (login) DO NOTHING;

-- Insert demo clinic
INSERT INTO clinics (name, contact_person, phone, email) 
VALUES ('Тестовая клиника', 'Иванов Иван', '+7 999 123-45-67', 'test@clinic.ru')
ON CONFLICT (name) DO NOTHING;

-- Insert test orders
INSERT INTO orders (order_number, clinic_id, patient_name, patient_phone, deadline, total_price, status, priority) 
VALUES 
  ('ORD-001', 1, 'Иванов Иван', '+7 999 111-22-33', NOW() + INTERVAL '2 days', 15000, 'new', 0),
  ('ORD-002', 1, 'Петров Петр', '+7 999 222-33-44', NOW() + INTERVAL '1 day', 20000, 'in_progress', 1),
  ('ORD-003', 1, 'Сидорова Анна', '+7 999 333-44-55', NOW() + INTERVAL '3 days', 18000, 'new', 0);
