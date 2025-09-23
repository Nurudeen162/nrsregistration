import crypto from 'crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { User, AuthToken } from '../db/models/index.js';


export function jwtFor(user) {
const payload = { id: user.id, role: user.role || 'PUBLIC' };
return jwt.sign(payload, config.jwtSecret, { expiresIn: '12h' });
}


export async function hashPassword(plain) {
const rounds = config.bcryptRounds || 12;
return bcrypt.hash(plain, rounds);
}


export async function verifyPassword(plain, hash) {
return bcrypt.compare(plain, hash);
}


export function newTokenString() { return crypto.randomBytes(32).toString('hex'); }


export async function issuePasswordSetupToken(userId, registrationId) {
const token = newTokenString();
const expiresAt = new Date(Date.now() + (config.passwordLinkTtlMin || 60) * 60 * 1000);
return AuthToken.create({ userId, registrationId, purpose: 'PASSWORD_SETUP', token, expiresAt });
}


export async function consumeValidToken(token, purpose) {
const row = await AuthToken.findOne({ where: { token, purpose } });
if (!row) throw Object.assign(new Error('Invalid token'), { status: 400 });
if (row.consumedAt) throw Object.assign(new Error('Token already used'), { status: 400 });
if (row.expiresAt < new Date()) throw Object.assign(new Error('Token expired'), { status: 400 });
row.consumedAt = new Date();
await row.save();
return row;
}


export async function findOrCreatePublicUser(email) {
const norm = String(email).trim().toLowerCase();
let user = await User.findOne({ where: { email: norm } });
if (!user) {
user = await User.create({ email: norm, passwordHash: await hashPassword(newTokenString()), role: 'PUBLIC' });
}
return user;
}