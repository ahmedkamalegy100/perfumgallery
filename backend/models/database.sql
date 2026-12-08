-- ========================================
-- SHOPI E-COMMERCE DATABASE SCHEMA
-- ========================================
-- Database: shopi_db
-- Complete schema including all tables
-- ========================================

-- ========================================
-- USERS TABLE (Customers)
-- ========================================
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  address TEXT,
  city VARCHAR(100),
  country VARCHAR(100),
  postal_code VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========================================
-- ADMINS TABLE (Admin Users)
-- ========================================
CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'admin',
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  last_login TIMESTAMP NULL,
  INDEX idx_email (email),
  INDEX idx_status (status),
  INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert default super admin (password: admin123)
-- Hash: $2b$10$z.kcrtvRgKzaIB6rJDi/wO5a88K1IN2vaiyqjnfotMsuKOQ3rdNJ6
INSERT INTO admins (name, email, password_hash, role, status) 
VALUES (
  'Super Admin',
  'admin@selection.com',
  '$2b$10$z.kcrtvRgKzaIB6rJDi/wO5a88K1IN2vaiyqjnfotMsuKOQ3rdNJ6',
  'super_admin',
  'active'
) ON DUPLICATE KEY UPDATE name = name;

-- ========================================
-- PRODUCTS TABLE
-- ========================================
CREATE TABLE IF NOT EXISTS watches (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(100) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  brand VARCHAR(100) NOT NULL,
  gender ENUM('men', 'women', 'unisex') DEFAULT 'unisex',
  price DECIMAL(10, 2) NOT NULL,
  stock INT DEFAULT 0,
  description TEXT,
  image_front VARCHAR(500),
  image_back VARCHAR(500),
  category VARCHAR(50) DEFAULT 'watches',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_code (code),
  INDEX idx_brand (brand),
  INDEX idx_gender (gender),
  INDEX idx_stock (stock)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS clothes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(100) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  brand VARCHAR(100) NOT NULL,
  gender ENUM('men', 'women', 'unisex') DEFAULT 'unisex',
  price DECIMAL(10, 2) NOT NULL,
  stock INT DEFAULT 0,
  description TEXT,
  image_front VARCHAR(500),
  image_back VARCHAR(500),
  category VARCHAR(50) DEFAULT 'clothes',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_code (code),
  INDEX idx_brand (brand),
  INDEX idx_gender (gender),
  INDEX idx_stock (stock)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS bags (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(100) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  brand VARCHAR(100) NOT NULL,
  gender ENUM('men', 'women', 'unisex') DEFAULT 'unisex',
  price DECIMAL(10, 2) NOT NULL,
  stock INT DEFAULT 0,
  description TEXT,
  image_front VARCHAR(500),
  image_back VARCHAR(500),
  category VARCHAR(50) DEFAULT 'bags',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_code (code),
  INDEX idx_brand (brand),
  INDEX idx_gender (gender),
  INDEX idx_stock (stock)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS perfumes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(100) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  brand VARCHAR(100) NOT NULL,
  gender ENUM('men', 'women', 'unisex') DEFAULT 'unisex',
  price DECIMAL(10, 2) NOT NULL,
  stock INT DEFAULT 0,
  description TEXT,
  image_front VARCHAR(500),
  image_back VARCHAR(500),
  category VARCHAR(50) DEFAULT 'perfumes',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_code (code),
  INDEX idx_brand (brand),
  INDEX idx_gender (gender),
  INDEX idx_stock (stock)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========================================
-- ORDERS TABLE
-- ========================================
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  order_number VARCHAR(100) UNIQUE NOT NULL,
  customer_name VARCHAR(255) NOT NULL,
  customer_email VARCHAR(255) NOT NULL,
  customer_phone VARCHAR(50),
  shipping_address TEXT NOT NULL,
  city VARCHAR(100),
  postal_code VARCHAR(20),
  total_amount DECIMAL(10, 2) NOT NULL,
  payment_method VARCHAR(50),
  payment_status ENUM('pending', 'paid', 'failed') DEFAULT 'pending',
  order_status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_order_number (order_number),
  INDEX idx_customer_email (customer_email),
  INDEX idx_payment_status (payment_status),
  INDEX idx_order_status (order_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========================================
-- ORDER ITEMS TABLE
-- ========================================
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_code VARCHAR(100) NOT NULL,
  product_name VARCHAR(255) NOT NULL,
  product_category VARCHAR(50) NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  subtotal DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  INDEX idx_order_id (order_id),
  INDEX idx_product_code (product_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========================================
-- CART TABLE
-- ========================================
CREATE TABLE IF NOT EXISTS cart (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  session_id VARCHAR(255),
  product_code VARCHAR(100) NOT NULL,
  product_category VARCHAR(50) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_session_id (session_id),
  INDEX idx_product_code (product_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========================================
-- STOCK NOTIFICATION REQUESTS TABLE
-- ========================================
CREATE TABLE IF NOT EXISTS notify_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_code VARCHAR(100) NOT NULL,
  product_name VARCHAR(255) NOT NULL,
  product_category VARCHAR(50) NOT NULL,
  product_price VARCHAR(50),
  product_brand VARCHAR(100),
  customer_name VARCHAR(255) NOT NULL,
  customer_email VARCHAR(255) NOT NULL,
  customer_phone VARCHAR(50),
  status ENUM('pending', 'notified') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  notified_at TIMESTAMP NULL,
  INDEX idx_product_code (product_code),
  INDEX idx_customer_email (customer_email),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========================================
-- ADMIN ACTIVITY LOGS TABLE (Optional)
-- ========================================
CREATE TABLE IF NOT EXISTS admin_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  admin_id INT NOT NULL,
  admin_email VARCHAR(255) NOT NULL,
  action VARCHAR(100) NOT NULL,
  details TEXT,
  ip_address VARCHAR(50),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE,
  INDEX idx_admin_id (admin_id),
  INDEX idx_action (action),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========================================
-- PRODUCTS BACKUP TABLE (Optional)
-- ========================================
CREATE TABLE IF NOT EXISTS products_backup_old (
  id INT AUTO_INCREMENT PRIMARY KEY,
  original_id INT,
  code VARCHAR(100),
  name VARCHAR(255),
  brand VARCHAR(100),
  category VARCHAR(50),
  gender VARCHAR(20),
  price DECIMAL(10, 2),
  stock INT,
  description TEXT,
  image_front VARCHAR(500),
  image_back VARCHAR(500),
  deleted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_by INT,
  INDEX idx_original_id (original_id),
  INDEX idx_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========================================
-- VIEWS (Optional - for reporting)
-- ========================================

-- View: All products from all categories
CREATE OR REPLACE VIEW all_products AS
SELECT 'watches' as category, id, code, name, brand, gender, price, stock, image_front, image_back, created_at FROM watches
UNION ALL
SELECT 'clothes' as category, id, code, name, brand, gender, price, stock, image_front, image_back, created_at FROM clothes
UNION ALL
SELECT 'bags' as category, id, code, name, brand, gender, price, stock, image_front, image_back, created_at FROM bags
UNION ALL
SELECT 'perfumes' as category, id, code, name, brand, gender, price, stock, image_front, image_back, created_at FROM perfumes;

-- View: Low stock products
CREATE OR REPLACE VIEW low_stock_products AS
SELECT * FROM all_products WHERE stock < 10 ORDER BY stock ASC;

-- View: Active admins
CREATE OR REPLACE VIEW active_admins AS
SELECT id, name, email, role, last_login, created_at 
FROM admins 
WHERE status = 'active' 
ORDER BY last_login DESC;

-- ========================================
-- INITIAL DATA (Optional)
-- ========================================

-- Add more default admins if needed
-- INSERT INTO admins (name, email, password_hash, role, status) 
-- VALUES ('John Manager', 'john@selection.com', '$2b$10$...', 'admin', 'active');

-- ========================================
-- INDEXES FOR PERFORMANCE
-- ========================================

-- Additional composite indexes for common queries
ALTER TABLE orders ADD INDEX idx_status_date (order_status, created_at);
ALTER TABLE orders ADD INDEX idx_customer_status (customer_email, order_status);
ALTER TABLE notify_requests ADD INDEX idx_product_status (product_code, status);

-- ========================================
-- SCHEMA COMPLETE
-- ========================================
-- Last updated: 2026-02-14
-- Version: 2.0
-- Features: Multi-admin support, role-based access, activity logging
```