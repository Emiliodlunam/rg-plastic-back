// src/middlewares/__tests__/auth.middleware.test.js
const jwt = require('jsonwebtoken');
const { verifyToken } = require('../auth.middleware');

// Mock de authService
jest.mock('../../modules/auth/auth.service', () => ({
  findUserByUsername: jest.fn(),
}));

const authService = require('../../modules/auth/auth.service');

describe('Auth Middleware - verifyToken', () => {
  let mockReq;
  let mockRes;
  let mockNext;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup de mocks para req, res, next
    mockReq = {
      headers: {},
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    mockNext = jest.fn();

    // Configurar JWT_SECRET para tests
    process.env.JWT_SECRET = 'test-secret';
  });

  it('debe rechazar si no hay header de autorización', async () => {
    await verifyToken(mockReq, mockRes, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({
      success: false,
      message: 'Acceso denegado. Token no proporcionado.',
    });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('debe rechazar si el header no empieza con Bearer', async () => {
    mockReq.headers.authorization = 'Basic sometoken';

    await verifyToken(mockReq, mockRes, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({
      success: false,
      message: 'Acceso denegado. Token no proporcionado.',
    });
  });

  it('debe rechazar si el token es inválido', async () => {
    mockReq.headers.authorization = 'Bearer token-invalido';

    await verifyToken(mockReq, mockRes, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({
      success: false,
      message: 'Token inválido.',
    });
  });

  it('debe rechazar si el usuario no existe en la BD', async () => {
    const token = jwt.sign({ username: 'testuser' }, process.env.JWT_SECRET);
    mockReq.headers.authorization = `Bearer ${token}`;
    authService.findUserByUsername.mockResolvedValue(null);

    await verifyToken(mockReq, mockRes, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({
      success: false,
      message: 'Usuario no encontrado.',
    });
  });

  it('debe permitir acceso con token válido y usuario existente', async () => {
    const mockUser = { id: 1, username: 'testuser', role: 'admin' };
    const token = jwt.sign({ username: 'testuser' }, process.env.JWT_SECRET);
    mockReq.headers.authorization = `Bearer ${token}`;
    authService.findUserByUsername.mockResolvedValue(mockUser);

    await verifyToken(mockReq, mockRes, mockNext);

    expect(mockNext).toHaveBeenCalled();
    expect(mockReq.user).toEqual(mockUser);
    expect(mockRes.status).not.toHaveBeenCalled();
  });

  it('debe extraer correctamente el token del header', async () => {
    const mockUser = { id: 1, username: 'testuser' };
    const token = jwt.sign({ username: 'testuser' }, process.env.JWT_SECRET);
    mockReq.headers.authorization = `Bearer ${token}`;
    authService.findUserByUsername.mockResolvedValue(mockUser);

    await verifyToken(mockReq, mockRes, mockNext);

    expect(authService.findUserByUsername).toHaveBeenCalledWith('testuser');
  });
});
