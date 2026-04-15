INSERT IGNORE INTO roles (name) VALUES
    ('EMPLOYEE'),
    ('MANAGER'),
    ('ADMIN');

INSERT IGNORE INTO system_config (config_key, config_value, description) VALUES
    ('MAX_HOURS_THRESHOLD',   '9',  'Maximum working hours per day before flagging overwork'),
    ('HIGH_STRESS_THRESHOLD', '8',  'Stress level threshold considered high risk (1-10 scale)'),
    ('BURNOUT_WINDOW_DAYS',   '14', 'Number of past days to analyse for burnout prediction'),
    ('CONSECUTIVE_HIGH_DAYS', '5',  'Consecutive days above hour threshold to trigger HIGH burnout');

INSERT IGNORE INTO users (username, email, password, full_name, role_id, is_active, is_first_login)
VALUES (
    'admin',
    'admin@workloadmonitor.com',
    '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    'System Administrator',
    (SELECT id FROM roles WHERE name = 'ADMIN'),
    1,
    0
);
