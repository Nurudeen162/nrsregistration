import { NonResidentRegistration, FormSubmission } from '../db/models/index.js';
import { generateTIN } from '../services/tin.service.js';
import { sendTinEmail } from '../services/email.service.js';


export const adminSubmit = async (req, res) => {
const { type, formId, payload, declaration } = req.body;
if (!declaration) return res.status(400).json({ error: 'Declaration required' });

const existReg = await NonResidentRegistration.findOne({where: {idNumber: payload.passportNumber || payload.companyRegId}});

if(existReg) return res.status(400).json({message: `Registration with this ${payload.passportNumber ? 'passport': 'registration'} Number already exist`})

const idNumber = type === 'CORPORATE' ? payload.companyRegId : payload.passportNumber;
const identity = type === 'CORPORATE'
? { companyName: payload.companyName, companyEmail: payload.companyEmail }
: { fullName: payload.fullName, email: payload.email };

console.log(identity);
const reg = await NonResidentRegistration.create({ type, idNumber, identitySnapshot: identity, status: 'FORM_SUBMITTED', assisted: true, createdByUserId: "5149aeed-0172-4ef5-95de-cfc53cb15b73" });


await FormSubmission.create({ registrationId: reg.id, formId, payload });


reg.tin = generateTIN(payload.companyRegId || payload.passportNumber);
reg.status = 'TIN_GENERATED';
await reg.save();


// const email = payload.companyEmail || payload.email;
// if (email) await sendTinEmail(email, reg.tin);


res.json({ message: 'Admin registration complete', tin: reg.tin, registrationId: reg.id });
};