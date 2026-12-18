import { Request, Response } from 'express';
import { loginUser, registerUser } from '../services/auth.service';
import { LoginInput, RegisterInput } from '../validators/auth.validator';

export async function register(req: Request, res: Response): Promise<void> {
  const user = await registerUser(req.body as RegisterInput);

  res.status(201).json({
    success: true,
    data: { user },
  });
}

export async function login(req: Request, res: Response): Promise<void> {
  const result = await loginUser(req.body as LoginInput);

  res.status(200).json({
    success: true,
    data: result,
  });
}
