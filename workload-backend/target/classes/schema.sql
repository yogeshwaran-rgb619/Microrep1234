CREATE TABLE IF NOT EXISTS roles (
    id   BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS users (
    id                    BIGINT AUTO_INCREMENT PRIMARY KEY,
    username              VARCHAR(100) NOT NULL UNIQUE,
    email                 VARCHAR(255) NOT NULL UNIQUE,
    password              VARCHAR(255) NOT NULL,
    full_name             VARCHAR(255) NOT NULL,
    role_id               BIGINT       NOT NULL,
    reporting_manager_id  BIGINT       NULL,
    is_active             TINYINT(1)   NOT NULL DEFAULT 1,
    is_first_login        TINYINT(1)   NOT NULL DEFAULT 1,
    created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_users_role    FOREIGN KEY (role_id) REFERENCES roles(id),
    CONSTRAINT fk_users_manager FOREIGN KEY (reporting_manager_id) REFERENCES users(id)
        ON DELETE SET NULL,
    INDEX idx_users_email (email),
    INDEX idx_users_role  (role_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS workload_entries (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id        BIGINT         NOT NULL,
    entry_date     DATE           NOT NULL,
    working_hours  DECIMAL(4,2)   NOT NULL,
    stress_level   INT            NOT NULL,
    task_category  VARCHAR(100)   NOT NULL,
    work_intensity VARCHAR(20)    NOT NULL,
    created_at     DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_we_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_we_user_date (user_id, entry_date)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS burnout_results (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id        BIGINT       NOT NULL,
    burnout_level  VARCHAR(20)  NOT NULL,
    calculated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reason         TEXT,
    period_start   DATE,
    period_end     DATE,
    CONSTRAINT fk_br_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_br_user (user_id),
    INDEX idx_br_calculated (calculated_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS login_logs (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id     BIGINT       NULL,
    email       VARCHAR(255) NOT NULL,
    login_time  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ip_address  VARCHAR(50),
    status      VARCHAR(20)  NOT NULL,
    CONSTRAINT fk_ll_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_ll_email (email),
    INDEX idx_ll_time  (login_time)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS system_config (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    config_key   VARCHAR(100) NOT NULL UNIQUE,
    config_value VARCHAR(255) NOT NULL,
    description  TEXT,
    updated_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_sc_key (config_key)
) ENGINE=InnoDB;
