import { Registration, FormDefinition, FormSubmission } from '../db/models/index.js';
import { fetchIdentityByNIN } from '../services/nimc.client.js';
import { generateTIN } from '../services/tin.service.js';
import { sendTinEmail } from '../services/email.service.js';
import { uploadDocument } from '../services/uploadDocument.js';

export const adminInitiate = async (req, res) => {
  const { nin } = req.body;

  const existReg = await Registration.findOne({where: {nin: nin}});

  if(existReg) return res.status(400).json({message: "Registration with this NIN already exist"})
  
  try {

    const identity = await fetchIdentityByNIN(nin);

    const reg = await Registration.create({ nin, identitySnapshot: identity, status: 'OTP_VERIFIED', createdByUserId: req.user.id });

    res.json({ registrationId: reg.id, identity });
  }catch(err){

    // Try to extract NIMC's status/message from axios error or a custom NimcError
    const nimcStatus =
      err?.status ||                 // from a custom NimcError
      err?.response?.data?.status || // from axios error body
      err?.response?.status ||       // fallback to HTTP status
      400;

    const nimcMessage =
      err?.message ||
      err?.response?.data?.message ||
      'NIMC request failed';

    // Don't send HTTP 204 with a body; map it to 400
    const httpStatus = Number(nimcStatus) === 204 ? 400 : Number(nimcStatus) || 400;

    return res.status(httpStatus).json({
      status: String(nimcStatus),
      message: nimcMessage
    });

  }
};

export const adminSelectCategory = async (req, res) => {
  const { registrationId, category } = req.body;
  const reg = await Registration.findByPk(registrationId);
  if(!reg) return res.status(400).json({message: "Registration not found"})
  reg.category = category; 
  await reg.save();
  const form = await FormDefinition.findOne({ where: { category, isActive: true, audience: 'ADMIN' }, order: [['version','DESC']] })
    || await FormDefinition.findOne({ where: { category, isActive: true, audience: 'PUBLIC' }, order: [['version','DESC']] });
  res.json({ form });
};

export const adminSubmitForm = async (req, res) => {

  const { registrationId, formId, payload, declaration } = req.body;
  //req.body.payload = JSON.parse(req.body.payload);
  const files = req.files || [];

  if (!declaration) return res.status(400).json({ error: 'Declaration required' });

  const reg = await Registration.findByPk(registrationId);
  if(!reg) return res.status(400).json({message: "Registration not found"})
  
  const created = await uploadDocument({
      ownerId: reg.nin,
      type_id: registrationId,
      ownerTypeName: "taxpayer",
      uploadContextName: "registration-documents",
      titles: files.map(f => f.originalname),
      filePaths: files.map(f => f.path)
  });

  await FormSubmission.create({ registrationId, formId, payload });
  
  reg.status = 'FORM_SUBMITTED';
  const tin = generateTIN(reg.nin);
  reg.tin = tin;
  reg.status = 'TIN_GENERATED';
  await reg.save();

  try { if (email) await sendTinEmail(email, reg.tin); } catch {}

  res.json({ message: 'Registration complete', tin: reg.tin });
};