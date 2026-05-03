// ApiError — the single error type thrown by every service function.
//
// WHY a class instead of a plain object:
//   - `instanceof ApiError` works in catch blocks — no type casting needed
//   - `field` property enables field-level server errors (e.g. highlighting
//     the email input when "email already exists" is returned by the API)
//   - HTTP status code is preserved for conditional error handling
//     (401 = unauthenticated, 403 = unverified, 409 = conflict, 422 = validation)
//
// Usage in a service:
//   throw new ApiError('Email already exists.', 409, 'email');
//
// Usage in a catch block:
//   catch (err) {
//     if (err instanceof ApiError) {
//       if (err.field) setFieldError(err.field, err.message);
//       else setGenericError(err.message);
//     }
//   }

export class ApiError extends Error {
  readonly statusCode: number;
  // When set, the error maps to a specific form field.
  // UI can use this to highlight that field directly.
  readonly field?: string;

  constructor(message: string, statusCode = 400, field?: string) {
    super(message);
    this.name       = 'ApiError';
    this.statusCode = statusCode;
    this.field      = field;

    // Required for correct instanceof checks when targeting ES5
    Object.setPrototypeOf(this, ApiError.prototype);
  }

  // HTTP status category helpers
  get isUnauthorized() { return this.statusCode === 401; }
  get isForbidden()    { return this.statusCode === 403; }
  get isConflict()     { return this.statusCode === 409; }
  get isValidation()   { return this.statusCode === 422; }
  get isServerError()  { return this.statusCode >= 500;  }
}
