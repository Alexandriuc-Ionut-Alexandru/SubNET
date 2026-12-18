import { Router, type Request, type Response } from 'express';
import { plainToInstance } from 'class-transformer';
import type { ZonesAccessor } from '../../NivelAccessDate/ZonesAccessor';
import { UserDto } from '../models/UserDto';

// Lab8: endpoint read-only folosit de front-end pentru lista de selectie "Proprietar"
//   GET /api/users -> 200 UserDto[]
export class UsersController {
  constructor(private readonly accessor: ZonesAccessor) {}

  get router(): Router {
    const r = Router();
    r.get('/', this.getAll);
    return r;
  }

  getAll = async (_req: Request, res: Response) => {
    const users = await this.accessor.getAllUsers();
    res.json(plainToInstance(UserDto, users, { excludeExtraneousValues: true }));
  };
}
