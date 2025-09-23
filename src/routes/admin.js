import { Router } from 'express';
import { requireAdmin } from '../middleware/auth.js';
import { audit } from '../middleware/audit.js';
import * as admin from '../controllers/admin.controller.js';
import { upload } from '../services/storage.service.js';
import * as adminNrp from '../controllers/nrp.admin.controller.js';
import * as cr from '../controllers/cr.controller.js';
import * as forms from '../controllers/forms.controller.js';
import { validate, initiateSchema, selectCategorySchema, validateDynamicSubmission, otpVerifySchema } from '../middleware/validate.js';
import { validateNrpDynamic } from '../middleware/validate.nrp.dynamic.js';
import { validateFormDynamic } from '../middleware/validate.form.dynamic.js';

const r = Router();

//r.use(requireAdmin);

r.get('/forms/:slug', forms.getFormBySlug);

r.post('/registrations/initiate', requireAdmin, audit('ADMIN_INITIATE'), validate(initiateSchema), admin.adminInitiate); // bypass OTP
r.post('/registrations/select-category', requireAdmin, audit('ADMIN_SELECT_CATEGORY'), validate(selectCategorySchema), admin.adminSelectCategory);
r.post('/registrations/submit', requireAdmin, audit('ADMIN_SUBMIT'), upload.array('files', 5), validateDynamicSubmission, admin.adminSubmitForm);
//r.post('/registrations', audit('NRP_ADMIN_SUBMIT'), validateNrpDynamic, adminNrp.adminSubmit);
r.post('/init', requireAdmin, audit('CR_ADMIN_INIT'), cr.init); // inititate resident corporate registration
r.post('/verify-otp', requireAdmin, validate(otpVerifySchema), cr.verify);
// Step 2: submit dynamic form (tax office + declaration)
r.post('/registrations', requireAdmin, audit('CR_ADMIN_SUBMIT'), validateFormDynamic, cr.submit);

export default r;