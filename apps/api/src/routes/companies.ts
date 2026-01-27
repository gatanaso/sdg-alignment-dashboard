import { Router } from 'express';
import { eq } from 'drizzle-orm';
import { db, companies } from '../db';
import { getCompanyAlignments } from '../services/alignment-service';

const router: Router = Router();

// GET /api/v1/companies - List all companies
router.get('/', async (_req, res) => {
  try {
    const allCompanies = await db.select().from(companies);
    res.json(allCompanies);
  } catch (error) {
    console.error('Error fetching companies:', error);
    res.status(500).json({ error: 'Failed to fetch companies' });
  }
});

// GET /api/v1/companies/:id - Get company by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [company] = await db
      .select()
      .from(companies)
      .where(eq(companies.id, id));

    if (!company) {
      res.status(404).json({ error: 'Company not found' });
      return;
    }

    res.json(company);
  } catch (error) {
    console.error('Error fetching company by ID:', error);
    res.status(500).json({ error: 'Failed to fetch company' });
  }
});

// GET /api/v1/companies/:id/alignments - Get pre-calculated alignments
router.get('/:id/alignments', async (req, res) => {
  try {
    const { id } = req.params;
    const alignments = await getCompanyAlignments(id);
    res.json(alignments);
  } catch (error) {
    console.error('Error fetching company alignments:', error);
    res.status(500).json({ error: 'Failed to fetch company alignments' });
  }
});

export default router;
