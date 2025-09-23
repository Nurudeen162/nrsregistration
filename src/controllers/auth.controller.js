import { User, Registration } from '../db/models/index.js';
import { sendTinEmail } from '../services/email.service.js';
import { issuePasswordSetupToken, consumeValidToken, hashPassword, verifyPassword, jwtFor, findOrCreatePublicUser } from '../services/auth.service.js';


export async function requestLink(req, res, next) {
    try {
    const { registrationId, email } = req.body;
    if (!registrationId || !email) return res.status(400).json({ error: 'registrationId and email are required' });
    
    
    const reg = await Registration.findByPk(registrationId);
    if (!reg) return res.status(404).json({ error: 'Registration not found' });
    
    
    const user = await findOrCreatePublicUser(email);
    
    
    // attach owner to the registration if not set
    if (!reg.ownerUserId) { reg.ownerUserId = user.id; await reg.save(); }
    
    
    const tokenRow = await issuePasswordSetupToken(user.id, reg.id);
    const link = `${req.headers['x-app-origin'] || req.app.locals.appOrigin || process.env.APP_ORIGIN || 'http://localhost:4010'}/set-password?token=${encodeURIComponent(tokenRow.token)}`;
    
    
    await sendTinEmail(user.email, "Password Setup", "email-otp", { FullName: "", OTP: link, Expiry: "" });
    res.json({ message: 'Password setup email sent' });
    } catch (e) { next(e); }
    
}

export async function setPassword(req, res, next) {
    try {
    const { token, password } = req.body;
    if (!token || !password || password.length < 8) return res.status(400).json({ error: 'token and strong password required' });
    
    
    const row = await consumeValidToken(token, 'PASSWORD_SETUP');
    const user = await User.findByPk(row.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    
    user.passwordHash = await hashPassword(password);
    user.emailVerifiedAt = new Date();
    await user.save();
    
    
    res.json({ message: 'Password has been set. You can now log in.' });
    } catch (e) { next(e); }
}

export async function login(req, res, next) {
    try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'email and password required' });
    
    
    const user = await User.findOne({ where: { email: String(email).toLowerCase() } });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    
    
    const ok = await verifyPassword(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    
    
    user.lastLoginAt = new Date();
    await user.save();
    
    
    const token = jwtFor(user);
    res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
    } catch (e) { next(e); }
}