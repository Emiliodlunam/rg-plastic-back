// rg-plastic-api/jest.setup.js
// Configuración global para los tests

// Variables de entorno para testing
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key';
process.env.DB_HOST = 'localhost';
process.env.DB_PORT = '5432';
process.env.DB_USER = 'test_user';
process.env.DB_PASSWORD = 'test_password';
process.env.DB_NAME = 'rg_plastic_test';

// Silenciar logs durante tests (opcional - descomenta para debugging)
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  // Mantener error visible para debugging
  error: console.error,
};

// Timeout global para tests async
jest.setTimeout(10000);

// Limpiar todos los mocks después de cada test
afterEach(() => {
  jest.clearAllMocks();
});

// Cerrar conexiones después de todos los tests
afterAll(async () => {
  // Si tienes pool de conexiones, ciérralo aquí
  // await db.end();
});
