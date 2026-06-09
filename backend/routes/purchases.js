const express = require('express');
const router = express.Router();
const db = require('../db');
const { logAudit } = require('../utils/logger');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

/**
 * GET /api/purchases
 * Fetches all purchases with associated vendor names
 */
router.get('/', authenticateToken, async (req, res) => {
  try {
    const queryStr = `
      SELECT p.id, p.product_name, p.category, p.quantity, p.unit_price, p.total_price, 
             p.vendor_id, p.purchase_date, p.notes, p.created_at, p.updated_at,
             v.vendor_name
      FROM purchases p
      LEFT JOIN vendors v ON p.vendor_id = v.id
      ORDER BY p.purchase_date DESC, p.id DESC
    `;
    const [purchases] = await db.query(queryStr);
    return res.status(200).json({ success: true, purchases });
  } catch (error) {
    console.error('Fetch purchases error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve purchase transactions.' });
  }
});

/**
 * GET /api/purchases/:id
 * Fetches detail of a single purchase transaction
 */
router.get('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const queryStr = `
      SELECT p.*, v.vendor_name
      FROM purchases p
      LEFT JOIN vendors v ON p.vendor_id = v.id
      WHERE p.id = ?
    `;
    const [purchases] = await db.query(queryStr, [id]);
    if (purchases.length === 0) {
      return res.status(404).json({ success: false, message: 'Purchase record not found.' });
    }
    return res.status(200).json({ success: true, purchase: purchases[0] });
  } catch (error) {
    console.error('Fetch single purchase error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve purchase specifications.' });
  }
});

/**
 * POST /api/purchases
 * Creates a new purchase transaction (Admin Only)
 */
router.post('/', authenticateToken, authorizeRoles('Admin'), async (req, res) => {
  const { product_name, category, quantity, unit_price, vendor_id, purchase_date, notes } = req.body;

  // Validations
  if (!product_name || !category || quantity === undefined || unit_price === undefined || !vendor_id || !purchase_date) {
    return res.status(400).json({ success: false, message: 'Missing required purchase fields.' });
  }

  const parsedQty = parseInt(quantity, 10);
  const parsedPrice = parseFloat(unit_price);

  if (isNaN(parsedQty) || parsedQty <= 0) {
    return res.status(400).json({ success: false, message: 'Quantity must be a positive integer.' });
  }

  if (isNaN(parsedPrice) || parsedPrice <= 0) {
    return res.status(400).json({ success: false, message: 'Unit price must be a positive number.' });
  }

  // Auto-calculated total price
  const total_price = parsedQty * parsedPrice;

  try {
    // Check if vendor exists
    const [vendorCheck] = await db.query('SELECT vendor_name FROM vendors WHERE id = ?', [vendor_id]);
    if (vendorCheck.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid vendor ID specified.' });
    }
    
    const vendorName = vendorCheck[0].vendor_name;

    const [result] = await db.query(
      'INSERT INTO purchases (product_name, category, quantity, unit_price, total_price, vendor_id, purchase_date, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [product_name, category, parsedQty, parsedPrice, total_price, vendor_id, purchase_date, notes]
    );

    const newId = result.insertId;
    await logAudit(
      'Purchase Authorized', 
      req.user.id, 
      `Authorized purchase of "${product_name}" (${parsedQty} units @ $${parsedPrice.toFixed(2)}) from supplier "${vendorName}" (ID ${vendor_id}). Total: $${total_price.toFixed(2)}.`
    );

    return res.status(201).json({
      success: true,
      message: 'Purchase registered successfully.',
      purchase: { 
        id: newId, 
        product_name, 
        category, 
        quantity: parsedQty, 
        unit_price: parsedPrice, 
        total_price, 
        vendor_id, 
        vendor_name: vendorName,
        purchase_date, 
        notes 
      }
    });

  } catch (error) {
    console.error('Create purchase error:', error);
    return res.status(500).json({ success: false, message: 'Failed to process purchase transaction.' });
  }
});

/**
 * PUT /api/purchases/:id
 * Updates an existing purchase transaction (Admin Only)
 */
router.put('/:id', authenticateToken, authorizeRoles('Admin'), async (req, res) => {
  const { id } = req.params;
  const { product_name, category, quantity, unit_price, vendor_id, purchase_date, notes } = req.body;

  // Validations
  if (!product_name || !category || quantity === undefined || unit_price === undefined || !vendor_id || !purchase_date) {
    return res.status(400).json({ success: false, message: 'Missing required purchase fields.' });
  }

  const parsedQty = parseInt(quantity, 10);
  const parsedPrice = parseFloat(unit_price);

  if (isNaN(parsedQty) || parsedQty <= 0) {
    return res.status(400).json({ success: false, message: 'Quantity must be a positive integer.' });
  }

  if (isNaN(parsedPrice) || parsedPrice <= 0) {
    return res.status(400).json({ success: false, message: 'Unit price must be a positive number.' });
  }

  // Auto-calculated total price
  const total_price = parsedQty * parsedPrice;

  try {
    const [purchaseCheck] = await db.query('SELECT * FROM purchases WHERE id = ?', [id]);
    if (purchaseCheck.length === 0) {
      return res.status(404).json({ success: false, message: 'Purchase record not found.' });
    }

    const [vendorCheck] = await db.query('SELECT vendor_name FROM vendors WHERE id = ?', [vendor_id]);
    if (vendorCheck.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid vendor ID specified.' });
    }
    
    const vendorName = vendorCheck[0].vendor_name;

    await db.query(
      'UPDATE purchases SET product_name = ?, category = ?, quantity = ?, unit_price = ?, total_price = ?, vendor_id = ?, purchase_date = ?, notes = ? WHERE id = ?',
      [product_name, category, parsedQty, parsedPrice, total_price, vendor_id, purchase_date, notes, id]
    );

    await logAudit(
      'Purchase Updated', 
      req.user.id, 
      `Updated purchase details for ID ${id} ("${product_name}", Total: $${total_price.toFixed(2)}) by Admin.`
    );

    return res.status(200).json({
      success: true,
      message: 'Purchase transaction details updated successfully.',
      purchase: { 
        id, 
        product_name, 
        category, 
        quantity: parsedQty, 
        unit_price: parsedPrice, 
        total_price, 
        vendor_id, 
        vendor_name: vendorName,
        purchase_date, 
        notes 
      }
    });

  } catch (error) {
    console.error('Update purchase error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update purchase transaction specifications.' });
  }
});

/**
 * DELETE /api/purchases/:id
 * Deletes a purchase transaction (Admin Only)
 */
router.delete('/:id', authenticateToken, authorizeRoles('Admin'), async (req, res) => {
  const { id } = req.params;

  try {
    const [purchase] = await db.query('SELECT product_name, total_price FROM purchases WHERE id = ?', [id]);
    if (purchase.length === 0) {
      return res.status(404).json({ success: false, message: 'Purchase record not found.' });
    }

    const prodName = purchase[0].product_name;
    const price = purchase[0].total_price;

    await db.query('DELETE FROM purchases WHERE id = ?', [id]);
    await logAudit('Purchase Revoked', req.user.id, `Revoked purchase of "${prodName}" (ID ${id}, Value: $${price}) by Admin.`);

    return res.status(200).json({
      success: true,
      message: `Purchase transaction for "${prodName}" has been successfully deleted.`
    });
  } catch (error) {
    console.error('Delete purchase error:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete the purchase transaction.' });
  }
});

module.exports = router;
