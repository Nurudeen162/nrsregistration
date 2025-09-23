import axios from 'axios';
import { config } from '../config/index.js';


const api = axios.create({ baseURL: config.cac.baseUrl, timeout: config.cac.timeoutMs || 15000 });
api.interceptors.request.use((req) => {
req.headers = req.headers || {};
if (config.cac.apiKey) req.headers['X_API_KEY'] = config.cac.apiKey;
return req;
});


export async function verifyRC(rcNumber, companyType){
try {
// Adjust to the real CAC path/body
const {data} = await api.post('/api/vas/validation/single-service', { rc_number: rcNumber, entity_type: companyType });

const d = data?.data || data || {};
return {
companyName: d.companyName || d.name,
companyType: d.companyType || companyType,
rcNumber: d.rcNumber || rcNumber,
registrationDate: d.registrationDate,
email: d.email,
numberOfAffiliates: d.numberOfAffiliates || d.affiliatesCount,
address: d.address,
shareCapital: d.shareCapital,
city: d.city,
status: d.status,
lga: d.lga,
state: d.state,
classification: d.classification,
raw: d
};
} catch (e) {
if (e.response) {
const msg = e.response.data?.message || 'CAC verification failed';
const err = new Error(msg); err.status = e.response.status; err.upstream = e.response.data; throw err;
}
const err = new Error(`CAC network error: ${e.code || e.message}`); err.status = 502; throw err;
}
}