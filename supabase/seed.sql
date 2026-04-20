-- Seed data: 1 owner, 2 cleaners, 1 property, 4 rooms, 5 bookings

-- Owner
INSERT INTO app_users (id, phone, full_name, role) VALUES
  ('11111111-1111-1111-1111-111111111111', '0900000001', 'Chị Lan (Chủ nhà)', 'owner'),
  ('22222222-2222-2222-2222-222222222222', '0900000002', 'Cô Mai (Dọn phòng)', 'cleaner'),
  ('33333333-3333-3333-3333-333333333333', '0900000003', 'Cô Hồng (Dọn phòng)', 'cleaner');

-- Property
INSERT INTO properties (id, owner_id, name, address, latitude, longitude) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111',
   'Homestay Sunshine Đà Lạt', '123 Trần Hưng Đạo, Đà Lạt', 11.9404, 108.4583);

-- Staff profiles
INSERT INTO staff_profiles (user_id, property_id, hourly_rate, weekend_multiplier, holiday_multiplier, bank_account, bank_name) VALUES
  ('22222222-2222-2222-2222-222222222222', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 55000, 1.20, 1.50, '0123456789', 'Vietcombank'),
  ('33333333-3333-3333-3333-333333333333', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 50000, 1.20, 1.50, '0987654321', 'Techcombank');

-- Rooms
INSERT INTO rooms (id, property_id, name, status, default_clean_minutes) VALUES
  ('b1111111-0000-0000-0000-000000000001', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Phòng Ocean 101', 'available', 45),
  ('b1111111-0000-0000-0000-000000000002', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Phòng Mountain 102', 'occupied', 45),
  ('b1111111-0000-0000-0000-000000000003', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Phòng Sunset 201', 'dirty', 60),
  ('b1111111-0000-0000-0000-000000000004', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Phòng Garden 202', 'available', 45);

-- Bookings (mix: past, current, future)
INSERT INTO bookings (room_id, guest_name, guest_phone, checkin_at, checkout_at, status, notes) VALUES
  -- Phòng 101: vừa check-out sáng nay → sẽ tự tạo task
  ('b1111111-0000-0000-0000-000000000001', 'Anh Tuấn', '0911111111',
   now() - INTERVAL '2 days', now() - INTERVAL '2 hours', 'checked_out', 'Khách VIP'),

  -- Phòng 102: đang ở
  ('b1111111-0000-0000-0000-000000000002', 'Chị Hương', '0922222222',
   now() - INTERVAL '1 day', now() + INTERVAL '2 days', 'checked_in', NULL),

  -- Phòng 201: vừa check-out, có booking kế tiếp trong 3h → priority HIGH
  ('b1111111-0000-0000-0000-000000000003', 'Anh Bình', '0933333333',
   now() - INTERVAL '2 days', now() - INTERVAL '30 minutes', 'checked_out', 'Có thú cưng'),
  ('b1111111-0000-0000-0000-000000000003', 'Chị Thu', '0944444444',
   now() + INTERVAL '3 hours', now() + INTERVAL '2 days', 'upcoming', NULL),

  -- Phòng 202: booking tương lai
  ('b1111111-0000-0000-0000-000000000004', 'Gia đình Nam', '0955555555',
   now() + INTERVAL '1 day', now() + INTERVAL '3 days', 'upcoming', '4 người lớn, 2 trẻ em');

-- Assign 1 task cho Cô Mai để có data demo
UPDATE cleaning_tasks
SET assigned_to = '22222222-2222-2222-2222-222222222222', status = 'assigned'
WHERE room_id = 'b1111111-0000-0000-0000-000000000001';
