import { Logger } from '@nestjs/common';
import type { Request, Response } from 'express';
import { EventEmitter } from 'node:events';
import { logHttpRequest } from './log-http-request.middleware';

describe('logHttpRequest', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  function sendRequest(statusCode: number): jest.Mock {
    const mockRequest = {
      method: 'GET',
      originalUrl: '/api/v1/health?token=secret',
    } as Request;
    const mockResponse = Object.assign(new EventEmitter(), { statusCode });
    const mockNext: jest.Mock = jest.fn();
    logHttpRequest(mockRequest, mockResponse as unknown as Response, mockNext);
    mockResponse.emit('finish');
    return mockNext;
  }

  it('logs a successful request without its query string', () => {
    const mockLog = jest
      .spyOn(Logger.prototype, 'log')
      .mockImplementation(() => undefined);
    const mockNext: jest.Mock = sendRequest(200);
    expect(mockNext).toHaveBeenCalledTimes(1);
    expect(mockLog).toHaveBeenCalledWith(
      expect.stringMatching(/^GET \/api\/v1\/health 200 \d+ms$/),
    );
  });

  it('warns on a client error', () => {
    const mockWarn = jest
      .spyOn(Logger.prototype, 'warn')
      .mockImplementation(() => undefined);
    sendRequest(401);
    expect(mockWarn).toHaveBeenCalledWith(
      expect.stringContaining('GET /api/v1/health 401'),
    );
  });

  it('reports a server error', () => {
    const mockError = jest
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);
    sendRequest(500);
    expect(mockError).toHaveBeenCalledWith(
      expect.stringContaining('GET /api/v1/health 500'),
    );
  });
});
