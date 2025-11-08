-- Create phone_contacts table
CREATE TABLE IF NOT EXISTS phone_contacts (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  address TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_name (name),
  INDEX idx_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample data
INSERT INTO phone_contacts (name, phone, latitude, longitude, address, notes) VALUES
('John Doe', '+62812345678', -6.2088, 106.8456, 'Jakarta Pusat, DKI Jakarta', 'Teman kantor'),
('Jane Smith', '+62823456789', -6.9175, 107.6191, 'Bandung, Jawa Barat', 'Klien penting'),
('Ahmad Yani', '+62834567890', -7.2575, 112.7521, 'Surabaya, Jawa Timur', 'Supplier'),
('Siti Nurhaliza', '+62845678901', -6.1751, 106.8650, 'Jakarta Timur, DKI Jakarta', 'Keluarga');
