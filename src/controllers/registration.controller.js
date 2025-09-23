import { Registration, FormDefinition, FormSubmission, Document } from '../db/models/index.js';
import { fetchIdentityByNIN } from '../services/nimc.client.js';
import { sendOtp, verifyOtp } from '../services/otp.service.js';
import { generateTIN } from '../services/tin.service.js';
import { sendTinEmail } from '../services/email.service.js';
import { uploadDocument } from '../services/uploadDocument.js';

export const initiate = async (req, res) => {
  const { nin } = req.body;

  const existReg = await Registration.findOne({where: {nin: nin}});

  if(existReg) return res.status(400).json({message: "Registration with this NIN already exist"})
  
  try {
    // Fetch identity details using the provided NIN

    const identity = await fetchIdentityByNIN(nin);
    // const identity = {
    //   fullName: "John Doe",
    //   phone: "08160463938",
    // }
    // console.log(identity) 

    const reg = await Registration.create({
      nin,
      identitySnapshot: identity,
      status: 'OTP_SENT'
    });

    const success = await sendOtp(reg.id, identity.phone, identity.firstName + " " + identity.surName);

    if (!success) {
      return res.status(500).json({
        success: false,
        message: "Failed to send OTP. Please try again later."
      });
    }

    return res.json({ registrationId: reg.id, identity });

  } catch (err) {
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


export const verify = async (req, res) => {
  const { registrationId, otp } = req.body;
  console.log(registrationId)
  const ok = await verifyOtp(registrationId, otp);
  
  if (!ok) return res.status(400).json({ error: 'Invalid or expired OTP' });
  const reg = await Registration.findByPk(registrationId);
  reg.status = 'OTP_VERIFIED';
  await reg.save();
  res.json({ ok: true });
};

export const selectCategory = async (req, res) => {
  const { registrationId, category } = req.body;
  const reg = await Registration.findByPk(registrationId);
  if(!reg) return res.status(400).json({message: "Registration not found"})
  if(reg.status !== "OTP_VERIFIED") return res.status(400).json({message: "Please verify your OTP first"})
  reg.category = category;
  await reg.save();
  const form = await FormDefinition.findOne({ where: { category: category, isActive: true, audience: 'PUBLIC' }, order: [['version','DESC']] });
  res.json({ form });
};

export const submitForm = async (req, res) => {
  const { registrationId, formId, payload, declaration } = req.body;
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

  console.log(created)
  
  await FormSubmission.create({ registrationId, formId, payload });
  
  reg.status = 'FORM_SUBMITTED';
  console.log(registrationId)
  // Generate TIN
  const tin = generateTIN(reg.nin);
  reg.tin = tin;
  reg.status = 'TIN_GENERATED';
  await reg.save();
  // Email
  const email = payload.email || reg.identitySnapshot?.email; // prefer form email

  try { if (email) await sendTinEmail(email, reg.tin); } catch {}
  
  res.json({ message: 'Registration complete', tin });
};

export const uploadDocs = async (req, res) => {
  const { registrationId } = req.body;
  const files = req.files || [];
  console.log(files)
  const created = await uploadDocument({
    ownerId: registrationId,
    ownerTypeName: "taxpayer",
    uploadContextName: "registration-documents",
    titles: files.map(f => f.originalname),
    filePaths: files.map(f => f.path)
  });
  res.json({ created });
};