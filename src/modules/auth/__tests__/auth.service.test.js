// src/modules/auth/__tests__/auth.service.test.js
const authService = require('../auth.service');

// Mock de la base de datos
jest.mock('../../../config/postgres', () => ({
  query: jest.fn(),
}));

// Mock de hash utils
jest.mock('../../../utils/hash', () => ({
  hashPassword: jest.fn(),
  comparePassword: jest.fn(),
}));

const db = require('../../../config/postgres');
const { hashPassword } = require('../../../utils/hash');

describe('Auth Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('findUserByUsername', () => {
    it('debe retornar un usuario cuando existe', async () => {
      // Arrange
      const mockUser = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        role: 'admin',
        is_active: true,
      };
      db.query.mockResolvedValue({ rows: [mockUser] });

      // Act
      const result = await authService.findUserByUsername('testuser');

      // Assert
      expect(result).toEqual(mockUser);
      expect(db.query).toHaveBeenCalledTimes(1);
      expect(db.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT'),
        ['testuser']
      );
    });

    it('debe retornar undefined cuando el usuario no existe', async () => {
      // Arrange
      db.query.mockResolvedValue({ rows: [] });

      // Act
      const result = await authService.findUserByUsername('nonexistent');

      // Assert
      expect(result).toBeUndefined();
    });

    it('debe buscar solo usuarios activos', async () => {
      // Arrange
      db.query.mockResolvedValue({ rows: [] });

      // Act
      await authService.findUserByUsername('testuser');

      // Assert
      const queryCall = db.query.mock.calls[0][0];
      expect(queryCall).toContain('is_active = TRUE');
    });
  });

  describe('registerUser', () => {
    it('debe crear un nuevo usuario correctamente', async () => {
      // Arrange
      const userData = {
        employee_id: 1,
        username: 'newuser',
        password: 'password123',
        email: 'new@example.com',
        role: 'user',
      };
      const hashedPassword = '$2b$10$hashedpassword';
      const createdUser = {
        id: 1,
        username: 'newuser',
        email: 'new@example.com',
        role: 'user',
        created_at: new Date(),
      };
      
      hashPassword.mockResolvedValue(hashedPassword);
      db.query.mockResolvedValue({ rows: [createdUser] });

      // Act
      const result = await authService.registerUser(userData);

      // Assert
      expect(result).toEqual(createdUser);
      expect(hashPassword).toHaveBeenCalledWith('password123');
      expect(db.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO users'),
        [1, 'newuser', hashedPassword, 'new@example.com', 'user']
      );
    });

    it('debe hashear la contraseña antes de guardar', async () => {
      // Arrange
      const userData = {
        employee_id: 1,
        username: 'test',
        password: 'plaintext',
        email: 'test@test.com',
        role: 'user',
      };
      hashPassword.mockResolvedValue('hashed');
      db.query.mockResolvedValue({ rows: [{}] });

      // Act
      await authService.registerUser(userData);

      // Assert
      expect(hashPassword).toHaveBeenCalledWith('plaintext');
      // Verificar que el password hasheado se usa en la query
      const queryValues = db.query.mock.calls[0][1];
      expect(queryValues).toContain('hashed');
      expect(queryValues).not.toContain('plaintext');
    });

    it('debe retornar el usuario sin el password hash', async () => {
      // Arrange
      const userData = {
        employee_id: 1,
        username: 'test',
        password: 'secret',
        email: 'test@test.com',
        role: 'user',
      };
      hashPassword.mockResolvedValue('hashed');
      db.query.mockResolvedValue({ 
        rows: [{ 
          id: 1, 
          username: 'test', 
          email: 'test@test.com',
          role: 'user',
          created_at: new Date()
          // Nota: no incluye password_hash
        }] 
      });

      // Act
      const result = await authService.registerUser(userData);

      // Assert
      expect(result).not.toHaveProperty('password');
      expect(result).not.toHaveProperty('password_hash');
    });
  });
});
