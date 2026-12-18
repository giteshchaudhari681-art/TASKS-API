import { Request, Response } from 'express';
import { registerUser } from '../services/auth.service';
import { RegisterInput } from '../validators/auth.validator';

export async function register(req: Request, res: Response): Promise<void> {
  const user = await registerUser(req.body as RegisterInput);

  res.status(201).json({
    success: true,
    data: { user },
  });
}
