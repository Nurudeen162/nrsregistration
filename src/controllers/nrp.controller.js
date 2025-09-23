import { NonResidentRegistration, FormSubmission } from '../db/models/index.js';
import { generateTIN } from '../services/tin.service.js';
import { sendTinEmail } from '../services/email.service.js';


export const submit = async (req, res) => {
  const { type, formId, payload, declaration } = req.body;
  if (!declaration) return res.status(400).json({ error: 'Declaration required' });

  const existReg = await NonResidentRegistration.findOne({where: {idNumber: payload.passportNumber || payload.companyRegId}});

  if(existReg) return res.status(400).json({message: `Registration with this ${payload.passportNumber ? 'passport': 'registration'} Number already exist`})

  const idNumber = type === 'CORPORATE' ? payload.companyRegId : payload.passportNumber;

  // identitySnapshot can be derived minimally from payload
  const identity = type === 'CORPORATE'
  ? { companyName: payload.companyName, companyEmail: payload.companyEmail }
  : { fullName: payload.fullName, email: payload.email };

  const reg = await NonResidentRegistration.create({ type, idNumber, identitySnapshot: identity, status: 'FORM_SUBMITTED' });
  await FormSubmission.create({ registrationId: reg.id, formId, payload });

  
  reg.tin = generateTIN(payload.companyRegId || payload.passportNumber);
 
  reg.status = 'TIN_GENERATED';
  await reg.save();
  
  // const email = payload.companyEmail || payload.email;
  // if (email) await sendTinEmail(email, reg.tin);


  // Warning/Declaration strings should be shown on frontend; backend can echo if desired
  res.json({ message: 'Registration complete', tin: reg.tin, registrationId: reg.id });
};


export const list = async (req, res) => {
const { type, limit = 20, offset = 0 } = req.query;
const where = type ? { type } : {};
const rows = await NonResidentRegistration.findAndCountAll({ where, limit: +limit, offset: +offset, order: [['createdAt','DESC']] });
res.json(rows);
};


export const search = async (req, res) => {
  const { q = '', type, limit = 20, offset = 0 } = req.query;
  const { Op } = await import('sequelize');
  const where = { ...(type ? { type } : {}), identitySnapshot: { [Op.not]: null } };
  // Simple iLike against JSON string
  const rows = await NonResidentRegistration.findAndCountAll({
  where,
  limit: +limit,
  offset: +offset,
  order: [['createdAt','DESC']],
  });
  const needle = q.toLowerCase();
  const filtered = rows.rows.filter(r => JSON.stringify(r.identitySnapshot).toLowerCase().includes(needle));
  res.json({ count: filtered.length, rows: filtered });
};