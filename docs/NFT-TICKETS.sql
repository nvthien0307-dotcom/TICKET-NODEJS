-- Phân quyền--
CREATE TYPE USER_ROLE AS ENUM ('buyer', 'organizer', 'admin');
-- Bảng 1: User
CREATE TABLE users (
    id              SERIAL PRIMARY KEY,
    email           VARCHAR(255) UNIQUE NOT NULL,
    password_hash   VARCHAR(255),            -- NULL nếu login chỉ bằng wallet
    wallet_address  VARCHAR(42) UNIQUE,       -- địa chỉ ETH, NULL nếu chưa connect
    full_name       VARCHAR(255) NOT NULL,
    role            user_role NOT NULL DEFAULT 'buyer',
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Status khi organizer đăng ký
CREATE TYPE request_status AS ENUM ('pending', 'approved', 'rejected');
-- Bảng 2: dùng cho luồng buyer xin làm organizer
CREATE TABLE role_requests (
    id              SERIAL PRIMARY KEY,
    user_id         INTEGER NOT NULL REFERENCES users(id),
    requested_role  user_role NOT NULL DEFAULT 'organizer',
	company_name 	varchar(255) NOT NULL,
	tax_code		VARCHAR(20) NOT NULL,
    status          request_status NOT NULL DEFAULT 'pending',
    reviewed_by     INTEGER REFERENCES users(id),
    reviewed_at     TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
	);

-- Bảng 3: Event
CREATE TABLE IF NOT EXISTS events (
    id              SERIAL PRIMARY KEY,
    organizer_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, -- Khóa ngoại trỏ về users.id
    title           VARCHAR(255) NOT NULL,
    description     TEXT,
    location        VARCHAR(255) NOT NULL,
    banner_image    VARCHAR(500),
    start_time      TIMESTAMPTZ NOT NULL,
    end_time        TIMESTAMPTZ NOT NULL,
    is_published    BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
--Bảngg 4: Tickets
CREATE TABLE IF NOT EXISTS ticket_types (
    id              SERIAL PRIMARY KEY,
    event_id        INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE, --ON DELETE CASCADE xóa cha thì mọi con đều xóa theo không cần xóa tay
    name            VARCHAR(100) NOT NULL,              -- VD: 'STANDARD PASS', 'VIP PASS'
    price           NUMERIC(18, 2) NOT NULL DEFAULT 0.00,
    total_quantity  INTEGER NOT NULL,                   -- Tổng lượng vé phát hành
    sold_quantity   INTEGER NOT NULL DEFAULT 0,          -- Số vé đã bán
    features        JSONB,                              -- Lưu mảng thuộc tính/quyền lợi vé
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Ràng buộc logic dữ liệu
    CONSTRAINT chk_quantity CHECK (sold_quantity <= total_quantity AND sold_quantity >= 0)
);

--Định nghĩa Type Enum cho Status
CREATE type TicketStatus as enum ('pending','valid','used');

CREATE TABLE user_tickets (
    id  SERIAL PRIMARY KEY,
    user_id INT NOT null REFERENCES USERS(id) ON DELETE CASCADE,
    event_id INT NOT null  REFERENCES events(id) ON DELETE CASCADE,
    ticket_type_id INT NOT null REFERENCES ticket_types(id) ON DELETE CASCADE,
    quantity INT NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    tx_hash VARCHAR(255) NULL,
    status  TicketStatus NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

--Thêm cột
ALTER TABLE role_requests ADD COLUMN company_name VARCHAR(255);
--Thêm cột
ALTER TABLE users ADD balance DECIMAL(10, 2) NOT NULL DEFAULT 0;
ALTER TABLE role_requests ADD COLUMN rejection_reason TEXT;
//Thêm trạng thái vào e-num
ALTER TYPE TicketStatus ADD VALUE 'expired';
--chạy cập nhật dữ liệu
ALTER TABLE users ALTER COLUMN balance TYPE DECIMAL(18, 2);


--XÓA sạch dữ liệu trong bảng đưa id về 1
TRUNCATE TABLE user_tickets RESTART IDENTITY CASCADE;


--Xóa user theo email
delete from users where email ='buyer1@gmail.com'
--Xóa user theo id
delete from role_requests where id BETWEEN 2 AND 10
--Xóa theo id
DELETE FROM events where id BETWEEN 7 AND 9
--Xóa cột
ALTER TABLE role_requests DROP COLUMN ten_cot;
--Xóa bảng 
DROP TABLE IF EXISTS organizer_staff CASCADE;
--xóa theo where
delete from ticket_types  where id = 4

-- Bước 1: Đổi tên Type cũ thành user_role_old
ALTER TYPE user_role RENAME TO user_role_old;
-- Bước 2: Tạo Type mới đã được xóa bớt giá trị
CREATE TYPE user_role AS ENUM ('buyer', 'organizer', 'admin');
-- Bước 3: Cập nhật cột role trong bảng users sang Type mới
-- (Dùng USING để ép kiểu dữ liệu cũ sang kiểu mới)
ALTER TABLE users ALTER COLUMN role TYPE user_role USING role::text::user_role;
-- Bước 4: Xóa bảng đổi tên

--Lệnh đẩy update từ prisma lên database
npx prisma migrate dev --name remove_location_from_events

--Update nội dung của cột
UPDATE events SET is_published = true;
--Update nội dung của cột
UPDATE events 
SET banner_image = '../assets/images/6.jpg' 
WHERE id = 6;
--Update nội dung của cột
UPDATE events 
SET location = 'Nguyen Hue Walking Street, TP.HCM' 
WHERE id = 6;

Nguyen Hue Walking Street, TP.HCM

--Kiểm tra database hiện tại
SELECT current_database();
--Xem tất cả database đang có
SELECT datname FROM pg_database;

--Cập nhật nội dung
UPDATE role_requests
SET status = 'approved'
WHERE id = 1;

--Tạo event mẫu
INSERT INTO events 
(organizer_id, title, description, location, banner_image, start_time, end_time, is_published)

VALUES (
  4,
  'Electric Dreams 2027',
  'A massive electronic music experience with world-class DJs, spectacular lights and unforgettable performances.',
  'Sân vận động Thống Nhất, TP.HCM',
  '../assets/images/9.jpg',
  '2027-01-16 18:00:00+07',
  '2027-01-16 23:00:00+07',
  TRUE
);

INSERT INTO ticket_types 
(event_id, name, price, total_quantity, sold_quantity, features)

VALUES
(
  9,
  'STANDARD PASS',
  70.00,
  2000,
  0,
  '[
    {"label": "General Admission", "value": "GA Zone"},
    {"label": "Souvenir NFT Ticket", "value": "Included"},
    {"label": "Priority Fast-Track", "value": "No"}
  ]'::jsonb
),
(
  9,
  'PREMIUM PASS',
  105.00,
  1200,
  0,
  '[
    {"label": "Premium Standing Zone", "value": "Zone A"},
    {"label": "Souvenir NFT Ticket", "value": "Included"},
    {"label": "Priority Fast-Track", "value": "Yes"}
  ]'::jsonb
),
(
  9,
  'VIP PASS',
  170.00,
  500,
  0,
  '[
    {"label": "VIP Viewing Area", "value": "Front Stage"},
    {"label": "Food & Drinks", "value": "Unlimited"},
    {"label": "Priority Fast-Track", "value": "Yes"}
  ]'::jsonb
);

--Xem tất cả nội dung bảng
SELECT * FROM users;
SELECT * FROM role_requests;
SELECT * FROM ticket_types;
SELECT * FROM events;
SELECT * FROM user_tickets;



