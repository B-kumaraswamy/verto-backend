// backend/src/models/employeeModel.ts
import { db } from '../config/database';
import { Employee, CreateEmployeeInput, UpdateEmployeeInput } from '../types/employee';

const employeeSelect =
  `SELECT 
      id,
      name,
      email,
      position,
      created_at AS createdAt,
      updated_at AS updatedAt
    FROM employees`;

const isUpdatableField = (k: string): k is keyof UpdateEmployeeInput =>
  ['name', 'email', 'position'].includes(k);

export const employeeModel = {
  findAll: (): Employee[] => {
    const stmt = db.prepare(`${employeeSelect} ORDER BY created_at DESC`);
    return stmt.all() as Employee[];
  },

  findById: (id: number): Employee | undefined => {
    const stmt = db.prepare(`${employeeSelect} WHERE id = ?`);
    return stmt.get(id) as Employee | undefined;
  },

  findByEmail: (email: string): Employee | undefined => {
    const stmt = db.prepare(`${employeeSelect} WHERE email = ?`);
    return stmt.get(email) as Employee | undefined;
  },

  create: (data: CreateEmployeeInput): Employee => {
    const stmt = db.prepare(`
      INSERT INTO employees (name, email, position)
      VALUES (?, ?, ?)
    `);
    const result = stmt.run(data.name, data.email, data.position);
    return employeeModel.findById(Number(result.lastInsertRowid))!;
  },

  update: (id: number, data: UpdateEmployeeInput): Employee | undefined => {
    // Keep only allowed fields actually provided
    const entries = Object.entries(data).filter(([k, v]) => isUpdatableField(k) && v !== undefined);
    if (entries.length === 0) {
      return employeeModel.findById(id);
    }

    const setClause = entries.map(([k]) => `${k} = ?`).join(', ');
    const values = entries.map(([, v]) => v);

    const stmt = db.prepare(`UPDATE employees SET ${setClause} WHERE id = ?`);
    stmt.run(...values, id);

    return employeeModel.findById(id);
  },

  delete: (id: number): boolean => {
    const stmt = db.prepare('DELETE FROM employees WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  },

  search: (query: string): Employee[] => {
    const stmt = db.prepare(`
      ${employeeSelect}
      WHERE name LIKE ? OR email LIKE ? OR position LIKE ?
      ORDER BY created_at DESC
    `);
    const like = `%${query}%`;
    return stmt.all(like, like, like) as Employee[];
  }
};
