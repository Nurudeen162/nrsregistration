import { CorporateRegistration, FormSubmission, FormDefinition, Document } from '../db/models/index.js';
import { verifyRC } from '../services/cac.client.js';
import { generateTIN } from '../services/tin.service.js';
import { sendTinEmail } from '../services/email.service.js';
import { config } from '../config/index.js';
import { OtpToken } from '../db/models/index.js';
import { verifyOtp } from '../services/otp.service.js';

function random6() { return Math.floor(100000 + Math.random()*900000).toString(); }

export async function init(req, res, next){
  try {
    
    const code = random6();
    const { companyType, rcNumber } = req.body;
    const TYPES = ['COMPANY','BUSINESS_NAME','INCORPORATED_TRUSTEE','LIMITED_LIABILITY_PARTNERSHIP','LIMITED_PARTNERSHIP'];
    if (!TYPES.includes(companyType)) return res.status(400).json({ error: 'Invalid companyType' });
    if (!rcNumber) return res.status(400).json({ error: 'rcNumber is required' });

    
    const cac = await verifyRC(rcNumber, companyType);
    const reg = await CorporateRegistration.create({ companyType, rcNumber, cacSnapshot: cac, status: 'CAC_VERIFIED', createdByUserId: req.user?.id || null });

    const expiresAt = new Date(Date.now() + config.otpTtlSec * 1000);

    

    const email = cac.raw.entity_email || reg.cacSnapshot.entity_email; // prefer form email
    await OtpToken.create({ registrationId: reg.id, email, code, expiresAt });
    if (email) await sendTinEmail(email, "CAC OTP Verification", "email-otp", { FullName: cac.raw.entity_name, OTP: code, Expiry: expiresAt.toISOString() });

    const form = await FormDefinition.findOne({ where: { category: "CR_CORPORATE", isActive: true, audience: 'PUBLIC' }, order: [['version','DESC']] });
    res.json({ registrationId: reg.id, company: cac, formId: form?.id});
  } catch (e) { next(e); }
}

export const verify = async (req, res) => {
  const { registrationId, otp } = req.body;
  console.log(registrationId)
  const ok = await verifyOtp(registrationId, otp);
  
  if (!ok) return res.status(400).json({ error: 'Invalid or expired OTP' });
  const reg = await CorporateRegistration.findByPk(registrationId);
  reg.status = 'CAC_VERIFIED';
  await reg.save();
  res.json({ ok: true });
};

export const getTaxpayerDetails = async (req, res) => {
  const { rcNumber } = req.body;
  console.log(registrationId)
  
  if (!rcNumber) return res.status(400).json({ error: 'RC Number is required' });
  const reg = await CorporateRegistration.findOne({ where: { rcNumber } });
  res.json({ reg });
};

export async function upload(req, res, next){
  try {
    const { registrationId } = req.params;
    const reg = await CorporateRegistration.findByPk(registrationId);
    if (!reg) return res.status(404).json({ error: 'Registration not found' });


    const rows = [];
    for (const f of (req.files || [])) {
    rows.push(await Document.create({
    corpRegistrationId: registrationId,
    kind: 'SUPPORTING_DOC',
    filename: f.originalname,
    mime: f.mimetype,
    size: f.size,
    path: f.path,
    }));
    }
    res.json({ uploaded: rows.length });
  } catch (e) { next(e); }
}


export async function submit(req, res, next){
  try {
    const { registrationId, formId, payload, declaration } = req.body;
    if (declaration !== true) return res.status(400).json({ error: 'Declaration required' });


    const reg = await CorporateRegistration.findByPk(registrationId);
    if (!reg) return res.status(404).json({ error: 'Registration not found' });

    await FormSubmission.create({ registrationId, formId, payload });

    reg.taxOfficeState = payload.taxOfficeState;
    reg.taxOfficeName = payload.taxOfficeName;


    // Require uploaded docs if form mandates them
    // const docs = await Document.findAll({ where: { corpRegistrationId: registrationId } });
    // if (!docs.length) return res.status(400).json({ error: 'Missing required documents' });


    reg.tin = generateTIN(reg.rcNumber);
    reg.status = 'TIN_GENERATED';
    await reg.save();


    const email = reg.cacSnapshot?.email || payload.email;
    try { if (email) await sendTinEmail(email, reg.tin); } catch {}


    res.json({ message: 'Corporate registration complete', registrationId: reg.id, tin: reg.tin });
    } 
    catch (e) { 
      next(e); 
    }
}


export async function list(req, res){
const { companyType, limit = 20, offset = 0 } = req.query;
const where = companyType ? { companyType } : {};
const rows = await CorporateRegistration.findAndCountAll({ where, limit: +limit, offset: +offset, order: [['createdAt','DESC']] });
res.json(rows);
}


export async function search(req, res){
const { q = '', limit = 20, offset = 0 } = req.query;
const rows = await CorporateRegistration.findAndCountAll({ limit: +limit, offset: +offset, order: [['createdAt','DESC']] });
const needle = q.toLowerCase();
const filtered = rows.rows.filter(r => {
const base = JSON.stringify(r.cacSnapshot || {}).toLowerCase();
return base.includes(needle) || (r.rcNumber || '').toLowerCase().includes(needle);
});
res.json({ count: filtered.length, rows: filtered });
}