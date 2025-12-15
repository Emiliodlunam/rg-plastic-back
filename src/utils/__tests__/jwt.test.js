// src/utils/__tests__/jwt.test.js
const jwt = require('jsonwebtoken');
const { generateToken } = require('../jwt');

describe('JWT Utils', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    // Restaurar y configurar variables de entorno para cada test
    process.env = { ...originalEnv };
    process.env.JWT_SECRET = 'test-secret-key';
    process.env.JWT_EXPIRES_IN = '1h';
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  describe('generateToken', () => {
    it('debe generar un token JWT válido', () => {
      const payload = { id: 1, username: 'testuser' };
      
      const token = generateToken(payload);
      
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      // Los tokens JWT tienen 3 partes separadas por puntos
      expect(token.split('.')).toHaveLength(3);
    });

    it('debe incluir el payload en el token', () => {
      const payload = { id: 123, role: 'admin' };
      
      const token = generateToken(payload);
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      expect(decoded.id).toBe(123);
      expect(decoded.role).toBe('admin');
    });

    it('debe incluir campos estándar de JWT', () => {
      const payload = { id: 1 };
      
      const token = generateToken(payload);
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // iat = issued at (timestamp)
      expect(decoded.iat).toBeDefined();
      // exp = expiration (timestamp)
      expect(decoded.exp).toBeDefined();
    });

    it('debe generar tokens diferentes para diferentes payloads', () => {
      const payload1 = { id: 1 };
      const payload2 = { id: 2 };
      
      const token1 = generateToken(payload1);
      const token2 = generateToken(payload2);
      
      expect(token1).not.toBe(token2);
    });

    it('debe poder verificarse con el secret correcto', () => {
      const payload = { id: 1, username: 'test' };
      const token = generateToken(payload);
      
      expect(() => {
        jwt.verify(token, process.env.JWT_SECRET);
      }).not.toThrow();
    });

    it('debe fallar verificación con secret incorrecto', () => {
      const payload = { id: 1 };
      const token = generateToken(payload);
      
      expect(() => {
        jwt.verify(token, 'wrong-secret');
      }).toThrow();
    });
  });
});
