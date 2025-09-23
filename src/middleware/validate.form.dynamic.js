import { z } from 'zod';
import { FormSection, FormField } from '../db/models/index.js';


export const dynamicEnvelope = z.object({
formId: z.string().uuid(),
registrationId: z.string().uuid(),
payload: z.record(z.any()),
declaration: z.literal(true),
});


const isValidDate = (s) => !Number.isNaN(Date.parse(String(s || '')));
const asStringArray = (maybe) => Array.isArray(maybe)
? maybe.map(o => (typeof o === 'string' ? o : o?.value)).filter(Boolean).map(String)
: null;


function mapFieldToZod(field) {
  let schema;
  switch (field.type) {
    case 'text': case 'textarea': case 'address': schema = z.string(); break;
    case 'email': schema = z.string().email(`${field.label} must be a valid email`); break;
    case 'phone': schema = z.string().min(6, `${field.label} looks too short`); break;
    case 'date': schema = z.string().refine(isValidDate, `${field.label} must be a valid date (YYYY-MM-DD)`); break;
    case 'url': schema = z.string().url(`${field.label} must be a valid URL`); break;
    case 'select': case 'radio': {
      const allowed = asStringArray(field.options);
      schema = z.string().min(1, `${field.label} is required`).refine(v => (allowed ? allowed.includes(String(v)) : true), `${field.label} has an invalid value`);
      break;
    }
    case 'checkbox': schema = z.union([z.boolean(), z.array(z.string())]); break;
    case 'file': schema = z.any(); break; // presence enforced by controller
    default: schema = z.any();
  }


  const pattern = field?.rules?.pattern;
  if (pattern && typeof pattern === 'string') {
    try { const rx = new RegExp(pattern); schema = schema.refine(v => (typeof v === 'string' ? rx.test(v) : true), `${field.label} is invalid`); } catch {}
  }


  return field.required ? schema : schema.optional();
}


export async function validateFormDynamic(req, res, next) {
  const env = dynamicEnvelope.safeParse(req.body);
  if (!env.success) return res.status(400).json({ error: 'Validation failed', issues: env.error.issues });
  // const { formId, payload } = env.data;


  // try {
  // const sections = await FormSection.findAll({ where: { formId }, attributes: ['id'], order: [['order','ASC']] });
  // if (!sections.length) return res.status(404).json({ error: 'Form not found' });


  // const fields = await FormField.findAll({ where: { sectionId: sections.map(s => s.id) } });
  // if (!fields.length) return res.status(400).json({ error: 'Form has no fields' });


  // const shape = Object.fromEntries(fields.map(f => [f.key, mapFieldToZod(f)]));
  // const PayloadSchema = z.object(shape).strict();


  // const parsed = PayloadSchema.safeParse(payload);
  // if (!parsed.success) {
  // return res.status(400).json({
  // error: 'Validation failed',
  // issues: parsed.error.issues.map(i => ({ path: i.path.join('.'), message: i.message })),
  // });
  // }


  // req.requiredFiles = fields.filter(f => f.type === 'file' && f.required).map(f => ({ key: f.key, label: f.label }));
  
  // } catch (e) { next(e); }
  next();
}