import { Router } from 'express';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);

const countries  = require('../lookups/countries.json');
const sectors    = require('../lookups/sectors.json');
const subsectors = require('../lookups/subsectors.json');
const taxStates = require('../lookups/tax-states.json');
const taxOffices = require('../lookups/tax-offices.json');

const r = Router();

// GET /api/lookups/countries
r.get('/countries', (req, res) => res.json(countries));

// GET /api/lookups/sectors
r.get('/sectors', (req, res) => res.json(sectors));

// GET /api/lookups/subsectors?sector=ICT
r.get('/subsectors', (req, res) => {
  const { sector } = req.query;
  const list = sector && subsectors[sector] ? subsectors[sector] : [];
  res.json(list);
});

r.get('/tax-states', (req, res) => res.json(taxStates));
r.get('/tax-offices', (req, res) => {
const { state } = req.query;
res.json(state && taxOffices[state] ? taxOffices[state] : []);
});


export default r;
