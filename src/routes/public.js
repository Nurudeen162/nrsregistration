import { Router } from 'express';
import { upload } from '../services/storage.service.js';
import * as ctrl from '../controllers/registration.controller.js';
import * as nrp from '../controllers/nrp.controller.js';
import * as cr from '../controllers/cr.controller.js';
import { validate, validateDynamicSubmission, initiateSchema, otpVerifySchema, selectCategorySchema } from '../middleware/validate.js';
import { validateNrpDynamic } from '../middleware/validate.nrp.dynamic.js';
import { validateFormDynamic } from '../middleware/validate.form.dynamic.js';

const r = Router();

// Public Flow
r.post('/registrations/initiate', validate(initiateSchema), ctrl.initiate); // BR-01..03 //indiviual in business & indiv in emplyment
r.post('/registrations/verify-otp', validate(otpVerifySchema), ctrl.verify); // BR-04
r.post('/registrations/select-category', validate(selectCategorySchema), ctrl.selectCategory); // BR-05..07 -> returns form
r.post('/registrations/upload-docs', upload.array('files', 5), ctrl.uploadDocs); // BR-06 uploads
r.post('/registrations/submit',upload.array('files', 5), validateDynamicSubmission, ctrl.submitForm); // BR-08..11
r.post('/registrations', validateNrpDynamic, nrp.submit); //non-resident sumittion
r.post('/init', cr.init); // inititate resident corporate registration
r.post('/verify-otp', validate(otpVerifySchema), cr.verify); // inititate resident corporate registration
// Step 2: submit dynamic form (tax office + declaration)
r.post('/registrations/corporate', validateFormDynamic, cr.submit);
r.post('/corporate/details', cr.getTaxpayerDetails);

r.get('/list', cr.list);
r.get('/search', cr.search);

export default r;

