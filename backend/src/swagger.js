'use strict';
const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'RVUlibflow API',
      version: '1.0.0',
      description: 'RV University Library Management System API',
      contact: {
        name: 'RV University Library Team',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        Student: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            email: { type: 'string' },
            phone: { type: 'string' },
            usn: { type: 'string' },
            branch: { type: 'string' },
            semester: { type: 'integer' },
            section: { type: 'string' },
          },
        },
        Staff: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            email: { type: 'string' },
            phone: { type: 'string' },
            staffId: { type: 'string' },
            department: { type: 'string' },
            designation: { type: 'string' },
          },
        },
        Book: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            author: { type: 'string' },
            isbn: { type: 'string' },
            totalCopies: { type: 'integer' },
            availableCopies: { type: 'integer' },
          },
        },
        BorrowRecord: {
          type: 'object',
          properties: {
            studentId: { type: 'string' },
            book: { type: 'string' },
            borrowDate: { type: 'string', format: 'date-time' },
            dueDate: { type: 'string', format: 'date-time' },
            status: { type: 'string', enum: ['active', 'overdue', 'returned'] },
            fineAmount: { type: 'number' },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
    paths: {
      '/api/auth/register/student': {
        post: {
          summary: 'Register a new student',
          tags: ['Authentication'],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name', 'email', 'password', 'phone', 'usn', 'branch', 'semester', 'section'],
                  properties: {
                    name: { type: 'string' },
                    email: { type: 'string' },
                    password: { type: 'string' },
                    phone: { type: 'string' },
                    usn: { type: 'string' },
                    branch: { type: 'string' },
                    semester: { type: 'integer' },
                    section: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: {
            201: { description: 'Student registered successfully' },
            409: { description: 'Duplicate field' },
          },
        },
      },
      '/api/auth/register/staff': {
        post: {
          summary: 'Register a new staff member',
          tags: ['Authentication'],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name', 'email', 'password', 'phone', 'staffId', 'department', 'designation'],
                  properties: {
                    name: { type: 'string' },
                    email: { type: 'string' },
                    password: { type: 'string' },
                    phone: { type: 'string' },
                    staffId: { type: 'string' },
                    department: { type: 'string' },
                    designation: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: {
            201: { description: 'Staff registered successfully' },
            409: { description: 'Duplicate field' },
          },
        },
      },
      '/api/auth/login': {
        post: {
          summary: 'Login to get OTP',
          tags: ['Authentication'],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password'],
                  properties: {
                    email: { type: 'string' },
                    password: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'OTP sent to phone' },
            401: { description: 'Invalid credentials' },
          },
        },
      },
      '/api/auth/login/verify-otp': {
        post: {
          summary: 'Verify OTP and get tokens',
          tags: ['Authentication'],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['phone', 'code'],
                  properties: {
                    phone: { type: 'string' },
                    code: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'Login successful, tokens returned' },
            400: { description: 'Invalid OTP' },
          },
        },
      },
      '/api/auth/refresh-token': {
        post: {
          summary: 'Refresh access token',
          tags: ['Authentication'],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['refreshToken'],
                  properties: {
                    refreshToken: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'Access token refreshed' },
            401: { description: 'Invalid or expired token' },
          },
        },
      },
      '/api/auth/logout': {
        post: {
          summary: 'Logout',
          tags: ['Authentication'],
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Logged out successfully' },
          },
        },
      },
      '/api/books': {
        get: {
          summary: 'Get borrow records',
          tags: ['Books'],
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'search', in: 'query', schema: { type: 'string' } },
            { name: 'status', in: 'query', schema: { type: 'string', enum: ['active', 'overdue', 'returned', 'all'] } },
            { name: 'page', in: 'query', schema: { type: 'integer' } },
            { name: 'limit', in: 'query', schema: { type: 'integer' } },
          ],
          responses: {
            200: { description: 'Borrow records fetched' },
          },
        },
      },
      '/api/books/issue': {
        post: {
          summary: 'Issue book to student',
          tags: ['Books'],
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['studentId', 'bookId', 'dueDate'],
                  properties: {
                    studentId: { type: 'string' },
                    bookId: { type: 'string' },
                    dueDate: { type: 'string', format: 'date-time' },
                  },
                },
              },
            },
          },
          responses: {
            201: { description: 'Book issued successfully' },
          },
        },
      },
      '/api/books/overdue': {
        get: {
          summary: 'Get overdue books',
          tags: ['Books'],
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Overdue books fetched' },
          },
        },
      },
      '/api/books/{id}/return': {
        post: {
          summary: 'Return a borrowed book',
          tags: ['Books'],
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' }, description: 'Borrow record ID' },
          ],
          responses: {
            200: { description: 'Book returned successfully' },
            404: { description: 'Borrow record not found' },
          },
        },
      },
      '/api/books/{id}/fine/pay': {
        patch: {
          summary: 'Mark fine as paid',
          tags: ['Books'],
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' }, description: 'Borrow record ID' },
          ],
          responses: {
            200: { description: 'Fine marked as paid' },
            400: { description: 'Invalid request' },
          },
        },
      },
      '/api/entry/record-entry': {
        post: {
          summary: 'Record student entry',
          tags: ['Entry Logs'],
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    studentId: { type: 'string', description: 'MongoDB ObjectId or USN' },
                    usn: { type: 'string', description: 'Student USN (alternative to studentId)' },
                  },
                },
              },
            },
          },
          responses: {
            201: { description: 'Entry recorded' },
            400: { description: 'Bad request or capacity exceeded' },
          },
        },
      },
      '/api/entry/record-exit': {
        post: {
          summary: 'Record student exit',
          tags: ['Entry Logs'],
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    studentId: { type: 'string', description: 'MongoDB ObjectId or USN' },
                    usn: { type: 'string', description: 'Student USN (alternative to studentId)' },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'Exit recorded' },
            400: { description: 'No active entry found' },
          },
        },
      },
      '/api/entry/scan-usn': {
        post: {
          summary: 'Scan USN for auto entry/exit',
          tags: ['Entry Logs'],
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['usn'],
                  properties: {
                    usn: { type: 'string', description: 'Student USN' },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'Entry or exit recorded' },
            400: { description: 'Capacity exceeded or invalid USN' },
          },
        },
      },
      '/api/entry/logs': {
        get: {
          summary: 'Get entry logs',
          tags: ['Entry Logs'],
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'date', in: 'query', schema: { type: 'string', format: 'date' }, description: 'Filter by date (YYYY-MM-DD)' },
            { name: 'page', in: 'query', schema: { type: 'integer' } },
            { name: 'limit', in: 'query', schema: { type: 'integer' } },
          ],
          responses: {
            200: { description: 'Entry logs fetched' },
          },
        },
      },
      '/api/entry/inside': {
        get: {
          summary: 'Get students currently inside',
          tags: ['Entry Logs'],
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Currently inside students' },
          },
        },
      },
      '/api/entry/student/{usn}': {
        get: {
          summary: 'Get student entry status by USN',
          tags: ['Entry Logs'],
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'usn', in: 'path', required: true, schema: { type: 'string' }, description: 'Student USN' },
          ],
          responses: {
            200: { description: 'Student status fetched' },
            404: { description: 'Student not found' },
          },
        },
      },
      '/api/staff/profile': {
        get: {
          summary: 'Get staff profile',
          tags: ['Staff'],
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Profile fetched' },
          },
        },
        patch: {
          summary: 'Update staff profile',
          tags: ['Staff'],
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    phone: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'Profile updated' },
          },
        },
      },
      '/api/staff/dashboard': {
        get: {
          summary: 'Get staff dashboard',
          tags: ['Staff'],
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Dashboard data fetched' },
          },
        },
      },
      '/api/staff/students': {
        get: {
          summary: 'List students',
          tags: ['Staff'],
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'search', in: 'query', schema: { type: 'string' } },
            { name: 'page', in: 'query', schema: { type: 'integer' } },
            { name: 'limit', in: 'query', schema: { type: 'integer' } },
          ],
          responses: {
            200: { description: 'Students fetched' },
          },
        },
      },
      '/api/staff/students/{id}': {
        get: {
          summary: 'Get student details',
          tags: ['Staff'],
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' }, description: 'Student ID' },
          ],
          responses: {
            200: { description: 'Student details fetched' },
            404: { description: 'Student not found' },
          },
        },
      },
      '/health': {
        get: {
          summary: 'Health check',
          tags: ['Health'],
          responses: {
            200: { description: 'API is running' },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = { swaggerSpec, options };