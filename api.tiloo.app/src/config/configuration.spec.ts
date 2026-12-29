import { configuration } from './configuration.js';

const originalCorsOrigin = process.env.CORS_ORIGIN;
const originalJwtSecret = process.env.JWT_SECRET;

beforeEach(() => {
  process.env.JWT_SECRET = 'test-secret';
});

afterAll(() => {
  if (originalCorsOrigin === undefined) delete process.env.CORS_ORIGIN;
  else process.env.CORS_ORIGIN = originalCorsOrigin;
  if (originalJwtSecret === undefined) delete process.env.JWT_SECRET;
  else process.env.JWT_SECRET = originalJwtSecret;
});

describe('application configuration', () => {
  it('uses the existing local origins by default', () => {
    delete process.env.CORS_ORIGIN;

    expect(configuration().cors.origin).toEqual([
      'http://localhost:3001',
      'http://localhost:3002',
      'http://localhost:3000',
    ]);
  });

  it('parses a comma-separated CORS origin list', () => {
    process.env.CORS_ORIGIN = 'https://dashboard.example, https://parents.example,';

    expect(configuration().cors.origin).toEqual([
      'https://dashboard.example',
      'https://parents.example',
    ]);
  });
});
