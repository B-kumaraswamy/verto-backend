import { Request, Response } from 'express';
import { employeeModel } from '../models/employeeModel';
import { createEmployeeSchema, updateEmployeeSchema, idParamSchema } from '../schemas/employeeSchema';

export const employeeController = {
  getAll: async (req: Request, res: Response) => {
    try {
      const { search } = req.query;
      
      if (search && typeof search === 'string') {
        const employees = employeeModel.search(search);
        return res.json(employees);
      }

      const employees = employeeModel.findAll();
      res.json(employees);
    } catch (error) {
      console.error('Error fetching employees:', error);
      res.status(500).json({ error: 'Failed to fetch employees' });
    }
  },

  getById: async (req: Request, res: Response) => {
    try {
      const validation = idParamSchema.safeParse(req.params);
      if (!validation.success) {
        return res.status(400).json({ error: validation.error });
      }

      const employee = employeeModel.findById(Number(req.params.id));
      if (!employee) {
        return res.status(404).json({ error: 'Employee not found' });
      }

      res.json(employee);
    } catch (error) {
      console.error('Error fetching employee:', error);
      res.status(500).json({ error: 'Failed to fetch employee' });
    }
  },

  create: async (req: Request, res: Response) => {
    try {
      const validation = createEmployeeSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: validation.error });
      }

      // Check if email already exists
      const existingEmployee = employeeModel.findByEmail(validation.data.email);
      if (existingEmployee) {
        return res.status(409).json({ error: 'Email already exists' });
      }

      const employee = employeeModel.create(validation.data);
      res.status(201).json(employee);
    } catch (error) {
      console.error('Error creating employee:', error);
      res.status(500).json({ error: 'Failed to create employee' });
    }
  },

  update: async (req: Request, res: Response) => {
    try {
      const idValidation = idParamSchema.safeParse(req.params);
      if (!idValidation.success) {
        return res.status(400).json({ error: idValidation.error });
      }

      const dataValidation = updateEmployeeSchema.safeParse(req.body);
      if (!dataValidation.success) {
        return res.status(400).json({ error: dataValidation.error });
      }

      const id = Number(req.params.id);
      const existingEmployee = employeeModel.findById(id);
      if (!existingEmployee) {
        return res.status(404).json({ error: 'Employee not found' });
      }

      // Check if email is being updated and already exists
      if (dataValidation.data.email && dataValidation.data.email !== existingEmployee.email) {
        const emailExists = employeeModel.findByEmail(dataValidation.data.email);
        if (emailExists) {
          return res.status(409).json({ error: 'Email already exists' });
        }
      }

      const updatedEmployee = employeeModel.update(id, dataValidation.data);
      res.json(updatedEmployee);
    } catch (error) {
      console.error('Error updating employee:', error);
      res.status(500).json({ error: 'Failed to update employee' });
    }
  },

  delete: async (req: Request, res: Response) => {
    try {
      const validation = idParamSchema.safeParse(req.params);
      if (!validation.success) {
        return res.status(400).json({ error: validation.error });
      }

      const id = Number(req.params.id);
      const deleted = employeeModel.delete(id);

      if (!deleted) {
        return res.status(404).json({ error: 'Employee not found' });
      }

      res.status(204).send();
    } catch (error) {
      console.error('Error deleting employee:', error);
      res.status(500).json({ error: 'Failed to delete employee' });
    }
  }
};