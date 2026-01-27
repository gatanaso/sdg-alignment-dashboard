import { Router } from 'express';
import { eq } from 'drizzle-orm';
import { db, sdgs } from '../db';

const router: Router = Router();

// GET /api/v1/sdgs - List all SDGs
router.get('/', async (_req, res) => {
  try {
    const allSdgs = await db.select().from(sdgs);
    res.json(allSdgs);
  } catch (error) {
    console.error('Error fetching SDGs:', error);
    res.status(500).json({ error: 'Failed to fetch SDGs' });
  }
});

// GET /api/v1/sdgs/:id - Get SDG by ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const [sdg] = await db.select().from(sdgs).where(eq(sdgs.id, id));

    if (!sdg) {
      res.status(404).json({ error: 'SDG not found' });
    }

    res.json(sdg);
  } catch (error) {
    console.error('Error fetching SDG by ID:', error);
    res.status(500).json({ error: 'Failed to fetch SDG' });
  }
});

export default router;
