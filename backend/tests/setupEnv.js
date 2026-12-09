// Runs before every test file. Tests use a fresh in-memory database.
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret";
process.env.DATABASE_FILE = ":memory:";
