-- Sample accounts for local development. Remove or skip this migration before production.
INSERT INTO users (id, full_name, email, role) VALUES
    ('u-001', 'Ava Chen',      'ava.chen@example.com',      'Customer'),
    ('u-002', 'Marcus Reed',   'marcus.reed@example.com',   'Admin'),
    ('u-003', 'Priya Nair',    'priya.nair@example.com',    'Support'),
    ('u-004', 'Diego Alvarez', 'diego.alvarez@example.com', 'Customer');
