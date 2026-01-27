import { Router } from 'express';
import { eq } from 'drizzle-orm';
import { db, products, productAlignments, sdgs } from '../db';

const router: Router = Router();

// GET /api/v1/products - List all products
router.get('/', async (_req, res) => {
  try {
    const allProducts = await db.select().from(products);
    res.json(allProducts);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// GET /api/v1/products/:id - Get product by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.id, id));

    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    res.json(product);
  } catch (error) {
    console.error('Error fetching product by ID:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// GET /api/v1/products/:id/alignments - Get product alignments
router.get('/:id/alignments', async (req, res) => {
  try {
    const { id } = req.params;

    const alignments = await db
      .select({
        id: productAlignments.id,
        productId: productAlignments.productId,
        sdgId: productAlignments.sdgId,
        alignment: productAlignments.alignment,
        rationale: productAlignments.rationale,
        sdgName: sdgs.name,
      })
      .from(productAlignments)
      .innerJoin(sdgs, eq(productAlignments.sdgId, sdgs.id))
      .where(eq(productAlignments.productId, id));

    res.json(alignments);
  } catch (error) {
    console.error('Error fetching product alignments:', error);
    res.status(500).json({ error: 'Failed to fetch product alignments' });
  }
});

export default router;
