const { sendError } = require('../../src/utils/errors');

describe('Error Utility', () => {
  let mockRes;

  beforeEach(() => {
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
  });

  it('should send a correctly formatted error response', () => {
    sendError(mockRes, 400, 'TEST_CODE', 'Test Message');
    
    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: {
        code: 'TEST_CODE',
        message: 'Test Message'
      }
    });
  });

  it('should include details if provided', () => {
    const details = [{ field: 'email', message: 'invalid' }];
    sendError(mockRes, 422, 'VALIDATION_ERROR', 'Invalid input', details);
    
    expect(mockRes.json).toHaveBeenCalledWith({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid input',
        details
      }
    });
  });
});
