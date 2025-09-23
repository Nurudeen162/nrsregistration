import { z } from 'zod';
import { FormSection, FormField } from "../db/models/index.js";

export const initiateSchema = z.object({ nin: z.string().min(5) });
export const otpVerifySchema = z.object({ registrationId: z.string(), otp: z.string().length(6) });
export const selectCategorySchema = z.object({ registrationId: z.string().uuid(), category: z.enum(['INDIVIDUAL_BUSINESS','INDIVIDUAL_EMPLOYMENT']) });
export const submitFormSchema = z.object({ registrationId: z.string().uuid(), payload: z.record(z.any()), formId: z.string().uuid(), declaration: z.boolean() });

export function validate(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    next();
  }
}



const isValidDate = (s) => !Number.isNaN(Date.parse(s || ""));

function asStringArray(maybe) {
  if (!maybe) return null;
  if (Array.isArray(maybe)) {
    const vals = maybe
      .map((o) => (typeof o === "string" ? o : o?.value))
      .filter((v) => typeof v === "string")
      .map(String);
    return vals.length ? vals : null;
  }
  return null;
}

export function mapFieldToZod(field) {
  let schema;

  switch (field.type) {
    case "text":
    case "textarea":
    case "address":
      schema = z.string();
      break;
    case "email":
      schema = z.string().email(`${field.label} must be a valid email`);
      break;
    case "phone":
      schema = z.string().min(6, `${field.label} looks too short`);
      break;
    case "date":
      schema = z.string().refine(isValidDate, `${field.label} must be a valid date`);
      break;
    case "url":
      schema = z.string().url(`${field.label} must be a valid URL`);
      break;
    case "select":
    case "radio": {
      const allowed = asStringArray(field.options);
      // Always require a non-empty string; if we have allowed values, check against them
      schema = z
        .string()
        .min(1, `${field.label} is required`)
        .refine((v) => (allowed ? allowed.includes(String(v)) : true),
                `${field.label} has an invalid value`);
      break;
    }
    case "checkbox":
      // Could be boolean OR array of strings
      schema = z.union([z.boolean(), z.array(z.string())]);
      break;
    case "file":
      // Files are uploaded separately; treat as any here.
      schema = z.any();
      break;
    default:
      schema = z.any();
  }

  // Regex/pattern rule support (if you stored rules.pattern)
  const pattern = field?.rules?.pattern;
  if (pattern && typeof pattern === "string") {
    try {
      const rx = new RegExp(pattern);
      schema = schema.refine((v) => (typeof v === "string" ? rx.test(v) : true), `${field.label} is invalid`);
    } catch {
      /* ignore bad regex */
    }
  }

  return field.required ? schema : schema.optional();
}

export const submitFormEnvelope = z.object({
  registrationId: z.string().uuid(),
  formId: z.string().uuid(),
  payload: z.record(z.any()),
  declaration: z.literal(true), // must be checked
});

export async function validateDynamicSubmission(req, res, next) {

  if (req.body?.declaration === "true") {
    req.body.declaration = true;
  }
  // Step 1: envelope
  const env = submitFormEnvelope.safeParse(req.body);
  if (!env.success) return res.status(400).json({ error: env.error.flatten() });

  const { formId, payload } = env.data;

  // Step 2: load fields
  const sections = await FormSection.findAll({ where: { formId }, attributes: ["id"] });
  if (!sections.length) return res.status(404).json({ error: "Form not found" });

  const fields = await FormField.findAll({
    where: { sectionId: sections.map((s) => s.id) },
    order: [["createdAt", "ASC"]],
  });
  if (!fields.length) return res.status(400).json({ error: "Form has no fields" });

  // Step 3: build schema shape (avoid giving Zod undefined)
  const shape = Object.fromEntries(
    fields.map((f) => [f.key, mapFieldToZod(f)])
  );

  // Step 4: validate payload
  let PayloadSchema;
  try {
    PayloadSchema = z.object(shape).strict(); // disallow unknown keys
  } catch (e) {
    // If anything odd slipped into shape
    return res.status(500).json({ error: "Validator construction failed" });
  }

  const parsed = PayloadSchema.safeParse(payload);
  if (!parsed.success) {
    return res.status(400).json({
      error: "Validation failed",
      issues: parsed.error.issues.map((i) => ({
        path: i.path.join("."),
        message: i.message,
      })),
    });
  }

  next();
}