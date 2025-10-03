import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/server';
import { db } from '../src/config/database';

// Clean up database before each test
beforeEach(() => {
  db.exec('DELETE FROM employees');
});

// Close database connection after all tests
afterAll(() => {
  db.close();
});

describe('Employee API', () => {
  describe('POST /api/employees', () => {
    it('should create a new employee', async () => {
      const newEmployee = {
        name: 'John Doe',
        email: 'john@example.com',
        position: 'Software Engineer'
      };

      const response = await request(app)
        .post('/api/employees')
        .send(newEmployee)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.name).toBe(newEmployee.name);
      expect(response.body.email).toBe(newEmployee.email);
      expect(response.body.position).toBe(newEmployee.position);
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');
    });

    it('should return 400 for invalid employee data', async () => {
      const invalidEmployee = {
        name: '',
        email: 'invalid-email',
        position: ''
      };

      const response = await request(app)
        .post('/api/employees')
        .send(invalidEmployee)
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 409 for duplicate email', async () => {
      const employee = {
        name: 'John Doe',
        email: 'john@example.com',
        position: 'Software Engineer'
      };

      await request(app)
        .post('/api/employees')
        .send(employee)
        .expect(201);

      const response = await request(app)
        .post('/api/employees')
        .send({ ...employee, name: 'Jane Doe' })
        .expect(409);

      expect(response.body.error).toBe('Email already exists');
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/employees')
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/employees', () => {
    it('should return empty array when no employees', async () => {
      const response = await request(app)
        .get('/api/employees')
        .expect(200);

      expect(response.body).toEqual([]);
    });

    it('should return all employees', async () => {
      const employees = [
        { name: 'John Doe', email: 'john@example.com', position: 'Engineer' },
        { name: 'Jane Smith', email: 'jane@example.com', position: 'Manager' }
      ];

      for (const emp of employees) {
        await request(app).post('/api/employees').send(emp);
      }

      const response = await request(app)
        .get('/api/employees')
        .expect(200);

      expect(response.body).toHaveLength(2);
      expect(response.body[0]).toHaveProperty('id');
      expect(response.body[0]).toHaveProperty('name');
    });

    it('should search employees by name', async () => {
      await request(app)
        .post('/api/employees')
        .send({ name: 'John Doe', email: 'john@example.com', position: 'Engineer' });

      await request(app)
        .post('/api/employees')
        .send({ name: 'Jane Smith', email: 'jane@example.com', position: 'Manager' });

      const response = await request(app)
        .get('/api/employees?search=John')
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].name).toBe('John Doe');
    });

    it('should search employees by email', async () => {
      await request(app)
        .post('/api/employees')
        .send({ name: 'John Doe', email: 'john@example.com', position: 'Engineer' });

      const response = await request(app)
        .get('/api/employees?search=john@')
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].email).toBe('john@example.com');
    });
  });

  describe('GET /api/employees/:id', () => {
    it('should return employee by id', async () => {
      const createResponse = await request(app)
        .post('/api/employees')
        .send({ name: 'John Doe', email: 'john@example.com', position: 'Engineer' });

      const id = createResponse.body.id;

      const response = await request(app)
        .get(`/api/employees/${id}`)
        .expect(200);

      expect(response.body.id).toBe(id);
      expect(response.body.name).toBe('John Doe');
    });

    it('should return 404 for non-existent employee', async () => {
      const response = await request(app)
        .get('/api/employees/9999')
        .expect(404);

      expect(response.body.error).toBe('Employee not found');
    });

    it('should return 400 for invalid id', async () => {
      await request(app)
        .get('/api/employees/invalid')
        .expect(400);
    });
  });

  describe('PUT /api/employees/:id', () => {
    it('should update employee', async () => {
      const createResponse = await request(app)
        .post('/api/employees')
        .send({ name: 'John Doe', email: 'john@example.com', position: 'Engineer' });

      const id = createResponse.body.id;

      const response = await request(app)
        .put(`/api/employees/${id}`)
        .send({ name: 'John Updated', position: 'Senior Engineer' })
        .expect(200);

      expect(response.body.name).toBe('John Updated');
      expect(response.body.position).toBe('Senior Engineer');
      expect(response.body.email).toBe('john@example.com'); // Email unchanged
    });

    it('should return 404 for non-existent employee', async () => {
      const response = await request(app)
        .put('/api/employees/9999')
        .send({ name: 'Updated Name' })
        .expect(404);

      expect(response.body.error).toBe('Employee not found');
    });

    it('should return 409 when updating to existing email', async () => {
      await request(app)
        .post('/api/employees')
        .send({ name: 'John Doe', email: 'john@example.com', position: 'Engineer' });

      const createResponse = await request(app)
        .post('/api/employees')
        .send({ name: 'Jane Smith', email: 'jane@example.com', position: 'Manager' });

      const response = await request(app)
        .put(`/api/employees/${createResponse.body.id}`)
        .send({ email: 'john@example.com' })
        .expect(409);

      expect(response.body.error).toBe('Email already exists');
    });

    it('should validate email format on update', async () => {
      const createResponse = await request(app)
        .post('/api/employees')
        .send({ name: 'John Doe', email: 'john@example.com', position: 'Engineer' });

      const response = await request(app)
        .put(`/api/employees/${createResponse.body.id}`)
        .send({ email: 'invalid-email' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('DELETE /api/employees/:id', () => {
    it('should delete employee', async () => {
      const createResponse = await request(app)
        .post('/api/employees')
        .send({ name: 'John Doe', email: 'john@example.com', position: 'Engineer' });

      const id = createResponse.body.id;

      await request(app)
        .delete(`/api/employees/${id}`)
        .expect(204);

      await request(app)
        .get(`/api/employees/${id}`)
        .expect(404);
    });

    it('should return 404 for non-existent employee', async () => {
      const response = await request(app)
        .delete('/api/employees/9999')
        .expect(404);

      expect(response.body.error).toBe('Employee not found');
    });

    it('should return 400 for invalid id', async () => {
      await request(app)
        .delete('/api/employees/invalid')
        .expect(400);
    });
  });

  describe('Health Check', () => {
    it('should return ok status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body.status).toBe('ok');
      expect(response.body).toHaveProperty('timestamp');
    });
  });

  describe('404 Handler', () => {
    it('should return 404 for unknown routes', async () => {
      const response = await request(app)
        .get('/api/unknown')
        .expect(404);

      expect(response.body.error).toBe('Route not found');
    });
  });
});