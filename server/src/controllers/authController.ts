import { Request, Response } from 'express';
import { registerUser, loginUser } from '../services/authService.js';

export const register = async (req: Request, res: Response) => {
  try {
    const user = await registerUser(req.body);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: user,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Registration failed';

    return res.status(400).json({
      success: false,
      message,
    });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const result = await loginUser(email, password);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Login failed';

    return res.status(401).json({
      success: false,
      message,
    });
  }
};