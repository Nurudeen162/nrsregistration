// Dynamic validator for Non-Resident Persons (NRP) forms
// Ensures all required fields from the DB-defined form are present and valid.

import { z } from 'zod';
import { FormSection, FormField } from '../db/models/index.js';

// Envelope schema for the submission
export const nrpEnvelope = z.object({
  type: z.enum(['CORPORATE','INDIVIDUAL']),
  formId: z.string().uuid(),
  payload: z.record(z.any()),
  declaration: z.literal(true), // user must check the declaration
});

const isValidDate = (s) => !Number.isNaN(Date.parse(String(s || '')));

const asStringArray = (maybe) => {
  if (!maybe) return null; if (!Array.isArray(maybe)) return null;
  const vals = maybe.map(o => (typeof o === 'string' ? o : o?.value)).filter(v => typeof v === 'string').map(String);
  return vals.length ? vals : null;
};

function mapFieldToZod(field) {
  let schema;
  switch (field.type) {
    case 'text':
    case 'textarea':
    case 'address':
      schema = z.string();
      break;
    case 'email':
      schema = z.string().email(`${field.label} must be a valid email`);
      break;
    case 'phone':
      schema = z.string().min(6, `${field.label} looks too short`);
      break;
    case 'date':
      // Accept YYYY-MM-DD; tweak if you want to accept more formats
      schema = z.string().refine(isValidDate, `${field.label} must be a valid date (YYYY-MM-DD)`);
      break;
    case 'url':
      schema = z.string().url(`${field.label} must be a valid URL`);
      break;
    case 'select':
    case 'radio': {
      const allowed = asStringArray(field.options);
      schema = z
        .string()
        .min(1, `${field.label} is required`)
        .refine((v) => (allowed ? allowed.includes(String(v)) : true), `${field.label} has an invalid value`);
      break;
    }
    case 'checkbox':
      // Could be boolean or an array (multi-select checkboxes)
      schema = z.union([z.boolean(), z.array(z.string())]);
      break;
    case 'file':
      // Files are uploaded via a separate endpoint; presence is enforced in controller
      schema = z.any();
      break;
    default:
      schema = z.any();
  }

  // Optional pattern rule support if rules.pattern is provided
  const pattern = field?.rules?.pattern;
  if (pattern && typeof pattern === 'string') {
    try {
      const rx = new RegExp(pattern);
      schema = schema.refine((v) => (typeof v === 'string' ? rx.test(v) : true), `${field.label} is invalid`);
    } catch { /* ignore bad regex */ }
  }

  return field.required ? schema : schema.optional();
}

export async function validateNrpDynamic(req, res, next) {
  // 1) Validate the envelope
  const env = nrpEnvelope.safeParse(req.body);
  if (!env.success) return res.status(400).json({ error: 'Validation failed', issues: env.error.issues });
  const { formId, payload } = env.data;

  try {
    // 2) Load fields for the given form
    const sections = await FormSection.findAll({ where: { formId }, attributes: ['id'], order: [['order','ASC']] });
    if (!sections.length) return res.status(404).json({ error: 'Form not found' });

    const fields = await FormField.findAll({ where: { sectionId: sections.map((s) => s.id) } });
    if (!fields.length) return res.status(400).json({ error: 'Form has no fields' });

    // 3) Build a Zod shape dynamically
    const shape = Object.fromEntries(fields.map((f) => [f.key, mapFieldToZod(f)]));

    let PayloadSchema;
    try {
      PayloadSchema = z.object(shape).strict(); // disallow extraneous keys
    } catch (e) {
      return res.status(500).json({ error: 'Validator construction failed' });
    }

    // 4) Validate the payload against dynamic schema
    const parsed = PayloadSchema.safeParse(payload);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation failed',
        issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      });
    }

    // 5) Pass along any required file keys so controllers can enforce uploads
    req.requiredFiles = fields
      .filter((f) => f.type === 'file' && f.required)
      .map((f) => ({ key: f.key, label: f.label }));

    next();
  } catch (e) {
    next(e);
  }
}