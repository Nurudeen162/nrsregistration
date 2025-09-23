import { AuditLog } from '../db/models/index.js';

export function audit(action) {
  return async (req, res, next) => {
    res.on('finish', async () => {
      try {
        await AuditLog.create({
          userId: req.user?.id || null,
          registrationId: req.params?.registrationId || req.body?.registrationId || null,
          action,
          meta: { method: req.method, path: req.originalUrl, status: res.statusCode, body: req.body }
        });
      } catch (_) { /* ignore audit failure */ }
    });
    next();
  }
}