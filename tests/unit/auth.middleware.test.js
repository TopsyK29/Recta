const { auth, secGated } = require('../src/middleware/auth');
const jwt = require('jsonwebtoken');

describe('Auth Middleware', () => {
  let mockReq;
  let mockRes;
  let nextFunction;

  beforeEach(() => {
    mockReq = {
      header: jest.fn()
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    nextFunction = jest.fn();
    process.env.JWT_SECRET = 'test-secret';
  });

  it('should call next if valid token is provided', () => {
    const user = { id: 'user-123' };
    const token = jwt.sign({ user }, process.env.JWT_SECRET);
    mockReq.header.mockReturnValue(`Bearer ${token}`);

    auth(mockReq, mockRes, nextFunction);

    expect(nextFunction).toHaveBeenCalled();
    expect(mockReq.user).toEqual(expect.objectContaining(user));
  });

  it('should return 401 if no token is provided', () => {
    mockReq.header.mockReturnValue(null);

    auth(mockReq, mockRes, nextFunction);

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
      error: expect.objectContaining({ code: 'UNAUTHORIZED' })
    }));
  });

  it('should return 401 if invalid token is provided', () => {
    mockReq.header.mockReturnValue('Bearer invalid-token');

    auth(mockReq, mockRes, nextFunction);

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
      error: expect.objectContaining({ code: 'INVALID_TOKEN' })
    }));
  });
});

describe('SEC Gated Middleware', () => {
  let mockReq;
  let mockRes;
  let nextFunction;

  beforeEach(() => {
    mockReq = {
      user: {}
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    nextFunction = jest.fn();
  });

  it('should call next if sec_acknowledged is true', () => {
    mockReq.user.sec_acknowledged = true;

    secGated(mockReq, mockRes, nextFunction);

    expect(nextFunction).toHaveBeenCalled();
  });

  it('should return 403 if sec_acknowledged is false', () => {
    mockReq.user.sec_acknowledged = false;

    secGated(mockReq, mockRes, nextFunction);

    expect(mockRes.status).toHaveBeenCalledWith(403);
    expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
      error: expect.objectContaining({ code: 'SEC_ACKNOWLEDGMENT_REQUIRED' })
    }));
  });
});
