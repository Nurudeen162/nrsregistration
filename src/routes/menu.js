import { Router } from 'express';
import { getMenu } from '../controllers/menu.controller.js';
const r = Router();
r.get('/', getMenu);
export default r;