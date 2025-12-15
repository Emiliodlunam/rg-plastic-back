// src/middlewares/__tests__/role.middleware.test.js
const { checkRole } = require('../role.middleware');

describe('Role Middleware - checkRole', () => {
  let mockReq;
  let mockRes;
  let mockNext;

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockReq = {
      user: {},
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    mockNext = jest.fn();
  });

  it('debe permitir acceso si el usuario tiene el rol requerido', () => {
    mockReq.user.role = 'admin';
    const middleware = checkRole('admin');

    middleware(mockReq, mockRes, mockNext);

    expect(mockNext).toHaveBeenCalled();
    expect(mockRes.status).not.toHaveBeenCalled();
  });

  it('debe permitir acceso si el usuario tiene uno de los roles permitidos', () => {
    mockReq.user.role = 'manager';
    const middleware = checkRole('admin', 'manager', 'supervisor');

    middleware(mockReq, mockRes, mockNext);

    expect(mockNext).toHaveBeenCalled();
  });

  it('debe denegar acceso si el usuario no tiene el rol requerido', () => {
    mockReq.user.role = 'user';
    const middleware = checkRole('admin');

    middleware(mockReq, mockRes, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(403);
    expect(mockRes.json).toHaveBeenCalledWith({
      success: false,
      message: 'Acceso denegado. No tienes los permisos necesarios para esta acción.',
    });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('debe denegar acceso si el usuario no tiene ninguno de los roles permitidos', () => {
    mockReq.user.role = 'guest';
    const middleware = checkRole('admin', 'manager');

    middleware(mockReq, mockRes, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(403);
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('debe denegar acceso si el usuario no tiene rol definido', () => {
    mockReq.user.role = undefined;
    const middleware = checkRole('admin');

    middleware(mockReq, mockRes, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(403);
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('debe denegar acceso si el rol es null', () => {
    mockReq.user.role = null;
    const middleware = checkRole('admin');

    middleware(mockReq, mockRes, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(403);
  });

  it('debe ser case-sensitive al comparar roles', () => {
    mockReq.user.role = 'Admin'; // Con mayúscula
    const middleware = checkRole('admin'); // minúscula

    middleware(mockReq, mockRes, mockNext);

    // Debe fallar porque 'Admin' !== 'admin'
    expect(mockRes.status).toHaveBeenCalledWith(403);
  });

  it('debe funcionar con un solo rol permitido', () => {
    mockReq.user.role = 'superadmin';
    const middleware = checkRole('superadmin');

    middleware(mockReq, mockRes, mockNext);

    expect(mockNext).toHaveBeenCalled();
  });
});
