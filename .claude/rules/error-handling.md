# Error Handling Rules
- **Global Error Middleware**: Use a centralized error handler in the Express backend.
- **Custom Error Class**: Implement `AppError` extending `Error` to include `statusCode` and `isOperational` flag.
- **Async Wrapper**: Use an `catchAsync` utility to wrap controller functions and catch errors automatically.
- **Frontend**: Use a dedicated Error Boundary for UI and a global notification system for API errors.
- **Logging**: Log all errors with relevant context (request ID, user ID, stack trace in development).
