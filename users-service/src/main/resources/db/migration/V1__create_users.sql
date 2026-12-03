CREATE TABLE IF NOT EXISTS users (
    id        VARCHAR(36)  PRIMARY KEY,
    full_name VARCHAR(200) NOT NULL,
    email     VARCHAR(320) NOT NULL,
    role      VARCHAR(20)  NOT NULL
);
