import { Router } from 'express';
import * as auth from '../controllers/auth.controller.js';


const r = Router();


r.post('/request-link', auth.requestLink); // { registrationId, email }
r.post('/set-password', auth.setPassword); // { token, password }
r.post('/login', auth.login); // { email, password }


export default r;