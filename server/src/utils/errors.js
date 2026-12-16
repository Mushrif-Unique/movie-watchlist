export class AppError extends Error {
  constructor(statusCode, code, message, details = []) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export class ValidationError extends AppError {
  constructor(details = [], message = 'Invalid input') {
    super(400, 'VALIDATION_ERROR', message, details);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(404, 'NOT_FOUND', message, []);
  }
}

export class StorageError extends AppError {
  constructor(message = 'Failed to access movie storage') {
    super(500, 'STORAGE_ERROR', message, []);
  }
}
