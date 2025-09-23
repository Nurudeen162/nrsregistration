import axios from 'axios';
import { config } from '../config/index.js';
import { cli } from 'winston/lib/winston/config/index.js';

// In‑memory token cache
let tokenCache = { accessToken: null, refreshToken: null, expiresAt: 0 };

export class NimcError extends Error {
  constructor({ status, message, httpStatus, raw }) {
    super(message);
    this.name = 'NimcError';
    this.status = String(status);
    this.httpStatus = httpStatus ?? (Number(status) || 400);
    this.raw = raw;
  }
}


function buildLoginBody() {
  const { clientId, clientSecret } = config.nimc;
  if (!clientId || !clientSecret) throw new Error('NIMC login body missing. Set NIMC_USERNAME/NIMC_PASSWORD or NIMC_LOGIN_BODY.');
  return { clientId, clientSecret }; // adjust keys to match the API exactly if different
}

async function nimcLogin() {
  const body = buildLoginBody();
  const url = `${config.nimc.baseUrl}/api/v1/auth/login`;
  const { data } = await axios.post(url, body, {
    headers: {
      'Content-Type': 'application/json',
      'X-API-KEY': config.nimc.apiKey,
    },
    timeout: 15000,
  });

  if (!(data && data.accessToken)) {
    throw new Error(`NIMC login failed: ${data?.message || 'no accessToken in response'}`);
  }

  tokenCache = {
    accessToken: data.accessToken,
    refreshToken: data.refreshToken || null,
    // If API doesn’t return expiry, use a TTL from env (default 15m)
    expiresAt: Date.now() + (config.nimc.tokenTtlSec || 900) * 1000,
  };
  return tokenCache.accessToken;
}

async function getToken() {
  if (tokenCache.accessToken && Date.now() < tokenCache.expiresAt) {
    return tokenCache.accessToken;
  }
  return nimcLogin();
}

export async function fetchIdentityByNIN(nin) {
  const tryOnce = async () => {
    const token = await getToken();
    const url = `${config.nimc.baseUrl}/nimc/checkNIN`;
    const { data } = await axios.post(url, { nin }, {
      headers: {
        'Content-Type': 'application/json',
        'X-API-KEY': config.nimc.apiKey,
        'Authorization': `Bearer ${token}`,
      },
      timeout: 15000,
    });
    return data;
  };

  
  const { data, status: httpStatus, message } = await tryOnce();
  console.log('NIMC response:', { data, httpStatus, message });
  if (!data || httpStatus !== '200') {
    throw new NimcError({
      status: httpStatus,
      message: message || 'NIMC error',
      httpStatus,
      raw: data
    });
  }
  
  // Normalize a minimal identity snapshot expected by the app
  return {
    nin,
    firstName: data.firstName,
    lastName: data.lastName,
    middleName: data.middleName,
    phone: data.telephoneNum,
    gender: data.gender,
    raw: data,
  };
  
}