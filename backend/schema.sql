-- ============================================================
-- Velvet Vogue — MySQL Database Schema for XAMPP phpMyAdmin
-- Database Name: velvet_vogue_db
-- ============================================================

-- Step 1: Create the database if it doesn't already exist
CREATE DATABASE IF NOT EXISTS `velvet_vogue_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Step 2: Select and use the database
USE `velvet_vogue_db`;

-- ============================================================
-- Table 1: products
-- Stores all fashion products displayed on the website
-- ============================================================
CREATE TABLE IF NOT EXISTS `products` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,             -- Unique ID for each product
  `name` VARCHAR(255) NOT NULL,                    -- Product title (e.g. The Sculptor Coat)
  `category` VARCHAR(100) NOT NULL,                -- Category (outerwear, dresses, tops, accessories)
  `brand` VARCHAR(100) DEFAULT 'Velvet Vogue Core', -- Brand name
  `price` DECIMAL(10, 2) NOT NULL,                 -- Current selling price
  `old_price` DECIMAL(10, 2) DEFAULT NULL,         -- Optional original price before discount
  `badge` VARCHAR(50) DEFAULT NULL,                -- Optional badge ('new', 'sale', or NULL)
  `in_stock` TINYINT(1) DEFAULT 1,                 -- Stock status (1 = true, 0 = false)
  `colour_name` VARCHAR(100) DEFAULT 'Black',       -- Color name (e.g. Camel, Midnight Blue)
  `colour_hex` VARCHAR(20) DEFAULT '#000000',      -- Color HEX code (e.g. #C19A6B)
  `description` TEXT,                              -- Detailed product description
  `sizes` TEXT,                                    -- Comma-separated sizes (e.g. "XS, S, M, L, XL")
  `images` TEXT,                                   -- JSON array or comma-separated image URLs
  `svg_bg` VARCHAR(20) DEFAULT '#1a1209',          -- Fallback illustration background color
  `svg_figure` VARCHAR(20) DEFAULT '#c9a96e',      -- Fallback illustration figure color
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP -- Record creation date & time
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Table 2: subscribers
-- Stores customer email subscriptions from newsletter form
-- ============================================================
CREATE TABLE IF NOT EXISTS `subscribers` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,             -- Unique ID for each subscriber
  `email` VARCHAR(255) NOT NULL UNIQUE,            -- Customer email address (must be unique)
  `subscribed_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP -- Date and time when subscribed
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Table 3: orders
-- Stores customer checkout purchases and cart items
-- ============================================================
CREATE TABLE IF NOT EXISTS `orders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,             -- Unique ID for each order
  `total_amount` DECIMAL(10, 2) NOT NULL,          -- Total cart amount in dollars
  `items_json` TEXT NOT NULL,                      -- JSON representation of items in the cart
  `status` VARCHAR(50) DEFAULT 'Pending',          -- Order status (Pending, Processing, Completed)
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP -- Date and time when order was placed
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Table 4: promotions
-- Stores banner promotion popup settings managed by Admin
-- ============================================================
CREATE TABLE IF NOT EXISTS `promotions` (
  `id` INT PRIMARY KEY DEFAULT 1,                  -- Fixed single row ID
  `enabled` TINYINT(1) DEFAULT 0,                  -- Is promo enabled? (1 = true, 0 = false)
  `text` TEXT,                                     -- Promo message text
  `link` VARCHAR(255) DEFAULT '',                  -- Call to action link URL
  `type` VARCHAR(50) DEFAULT 'manual',             -- Popup display mode ('manual' or 'auto')
  `duration` INT DEFAULT 5,                        -- Auto-close duration in seconds
  `product_ids` TEXT,                              -- Comma-separated product IDs featured in promo
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Table 5: admin_users
-- Stores administrator account login details
-- ============================================================
CREATE TABLE IF NOT EXISTS `admin_users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,             -- Unique admin ID
  `username` VARCHAR(100) NOT NULL UNIQUE,         -- Admin username
  `password` VARCHAR(255) NOT NULL,                -- Admin password
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP -- Account creation timestamp
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ============================================================
-- SAMPLE DATA INSERTIONS
-- Populates default catalog items and default admin account
-- ============================================================

-- Insert default admin account (Username: admin / Password: admin123)
INSERT INTO `admin_users` (`username`, `password`) VALUES
('admin', 'admin123')
ON DUPLICATE KEY UPDATE `username`=`username`;

-- Insert default promotion configuration
INSERT INTO `promotions` (`id`, `enabled`, `text`, `link`, `type`, `duration`, `product_ids`) VALUES
(1, 0, '✦ SS 2026 Private Sale — Enjoy up to 30% off selected luxury pieces.', '', 'manual', 5, '1,2')
ON DUPLICATE KEY UPDATE `id`=`id`;

-- Insert initial sample fashion products
INSERT INTO `products` (`id`, `name`, `category`, `brand`, `price`, `old_price`, `badge`, `in_stock`, `colour_name`, `colour_hex`, `description`, `sizes`, `images`, `svg_bg`, `svg_figure`) VALUES
(1, 'The Sculptor Coat', 'outerwear', 'Velvet Vogue Core', 1290.00, NULL, 'new', 1, 'Camel', '#C19A6B', 'A masterwork in architectural tailoring. Double-faced cashmere wool sculpted into a silhouette that commands space.', 'XS, S, M, L, XL', '["cashmere_coat.png"]', '#1a1209', '#c9a96e'),
(2, 'Velvet Editorial Dress', 'dresses', 'Velvet Vogue Studio', 890.00, 1100.00, 'sale', 1, 'Midnight Blue', '#0d1020', 'Crushed velvet in midnight blue. A floor-length statement dress for the woman who writes her own narrative.', 'XS, S, M, L', '["dress.png"]', '#0d1020', '#d4a5a5'),
(3, 'Silk Cascade Blouse', 'tops', 'Velvet Vogue Core', 420.00, NULL, 'new', 1, 'Champagne', '#F7E7CE', 'Pure silk charmeuse falls in fluid layers. Effortlessly elegant, impossibly light.', 'XS, S, M, L, XL', '["silk_blouse.png"]', '#2d2215', '#e8d5b0'),
(4, 'Tortoise Chain Belt', 'accessories', 'Archive', 280.00, NULL, 'new', 1, 'Ebony', '#25201A', 'Oversized tortoiseshell links in 18k gold plate. The finishing touch that elevates everything.', 'ONE', '["gold_belt.png"]', '#1a1209', '#c9a96e'),
(5, 'Oversized Tailored Blazer', 'outerwear', 'Velvet Vogue Studio', 760.00, NULL, NULL, 1, 'Charcoal', '#36454F', 'Power dressing redefined. Oversized shoulders, a barely-buttoned front — authority made wearable.', 'XS, S, M, L, XL', '["blazer.png"]', '#1a1a1a', '#8a8480'),
(6, 'Cashmere Atelier Trench', 'outerwear', 'Velvet Vogue Core', 1450.00, 1680.00, 'sale', 1, 'Rosewood', '#65000B', 'Asymmetric draping in virgin wool and cashmere. A conversation piece tailored by master artisans in Florence.', 'XS, S, M, L', '["trench.png"]', '#1a1510', '#d4a5a5'),
(7, 'Structured Leather Tote', 'accessories', 'Archive', 950.00, NULL, 'new', 1, 'Cognac', '#9A463D', 'Full-grain leather. Brass hardware. A bag built to inherit. Handcrafted in Bologna.', 'ONE', '["leather_tote.png"]', '#0d0a06', '#c9a96e'),
(8, 'Noir Silk Trench', 'outerwear', 'Velvet Vogue Studio', 1120.00, NULL, 'new', 1, 'Black', '#000000', 'Heavyweight noir silk trench coat with double-breasted horn buttons and exaggerated lapels.', 'XS, S, M, L, XL', '["silk_trench.png"]', '#1e1a14', '#e8d5b0')
ON DUPLICATE KEY UPDATE `name`=VALUES(`name`), `images`=VALUES(`images`), `price`=VALUES(`price`);
