// src/utils/__tests__/hash.test.js
const { hashPassword, comparePassword } = require('../hash');

describe('Hash Utils', () => {
  describe('hashPassword', () => {
    it('debe generar un hash diferente a la contraseña original', async () => {
      const password = 'miContraseñaSegura123';
      const hash = await hashPassword(password);
      
      expect(hash).not.toBe(password);
      expect(hash.length).toBeGreaterThan(password.length);
    });

    it('debe generar hashes diferentes para la misma contraseña', async () => {
      const password = 'miContraseña';
      const hash1 = await hashPassword(password);
      const hash2 = await hashPassword(password);
      
      // bcrypt genera salts diferentes cada vez
      expect(hash1).not.toBe(hash2);
    });

    it('debe generar un hash válido de bcrypt', async () => {
      const password = 'test123';
      const hash = await hashPassword(password);
      
      // Los hashes de bcrypt comienzan con $2a$ o $2b$
      expect(hash).toMatch(/^\$2[ab]\$/);
    });
  });

  describe('comparePassword', () => {
    it('debe retornar true cuando las contraseñas coinciden', async () => {
      const password = 'contraseñaCorrecta';
      const hash = await hashPassword(password);
      
      const result = await comparePassword(password, hash);
      
      expect(result).toBe(true);
    });

    it('debe retornar false cuando las contraseñas no coinciden', async () => {
      const password = 'contraseñaCorrecta';
      const wrongPassword = 'contraseñaIncorrecta';
      const hash = await hashPassword(password);
      
      const result = await comparePassword(wrongPassword, hash);
      
      expect(result).toBe(false);
    });

    it('debe ser case-sensitive', async () => {
      const password = 'MiContraseña';
      const hash = await hashPassword(password);
      
      const result = await comparePassword('micontraseña', hash);
      
      expect(result).toBe(false);
    });

    it('debe manejar contraseñas vacías', async () => {
      const password = '';
      const hash = await hashPassword(password);
      
      const result = await comparePassword('', hash);
      
      expect(result).toBe(true);
    });

    it('debe manejar caracteres especiales', async () => {
      const password = '¡Hólá@Múñdô#2024!';
      const hash = await hashPassword(password);
      
      const result = await comparePassword(password, hash);
      
      expect(result).toBe(true);
    });
  });
});
