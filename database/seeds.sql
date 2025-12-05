-- Insert roles
INSERT INTO roles (name, description) VALUES
  ('admin', 'Administrador del sistema'),
  ('cashier', 'Cajero - gestión de pagos'),
  ('waiter', 'Mesero - toma de órdenes'),
  ('kitchen', 'Cocinero - preparación de platillos'),
  ('customer', 'Cliente - realiza pedidos')
ON CONFLICT DO NOTHING;

-- Insert test user (admin)
INSERT INTO users (email, password_hash, first_name, last_name, role_id, phone)
VALUES (
  'admin@restaurant.com',
  '$2b$10$953nOihNW7.L7dqEcX9XEeSxIEWLk/D3hChxRgOYOtrHTXIWsDcJi',
  'Admin',
  'User',
  1,
  '5551234567'
) ON CONFLICT DO NOTHING;

-- Insert tables
INSERT INTO restaurant_tables (table_number, capacity, section, qr_code)
VALUES
  (1, 2, 'main', 'QR-001'),
  (2, 4, 'main', 'QR-002'),
  (3, 6, 'patio', 'QR-003'),
  (4, 2, 'bar', 'QR-004')
ON CONFLICT DO NOTHING;

-- Insert menu categories
INSERT INTO menu_categories (name, description, position)
VALUES
  ('Bebidas', 'Bebidas diversas', 1),
  ('Entradas', 'Aperitivos y entrada', 2),
  ('Platos Principales', 'Platos fuertes', 3),
  ('Postres', 'Postres y dulces', 4)
ON CONFLICT DO NOTHING;

-- Insert sample menu items
INSERT INTO menu_items (category_id, name, description, price, preparation_time)
SELECT id, 'Café', 'Café espresso', 3.50, 5
FROM menu_categories WHERE name = 'Bebidas'
ON CONFLICT DO NOTHING;
