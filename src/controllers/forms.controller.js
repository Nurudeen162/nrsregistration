import { FormDefinition, FormSection, FormField } from '../db/models/index.js';

export const getFormBySlug = async (req, res) => {
  const { slug } = req.params;
  const form = await FormDefinition.findOne({ where: { slug, isActive: true }, include: [{ model: FormSection, include: [FormField] }], order: [[FormSection, 'order', 'ASC']] });
  if (!form) return res.status(404).json({ error: 'Form not found' });
  res.json(form);
};