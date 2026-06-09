const express = require('express');
const router = express.Router();
const db = require('../db');
const { logAudit } = require('../utils/logger');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

/**
 * GET /api/vendors
 * Fetch all vendors with consolidated transaction metrics (total purchases, total spend)
 */
router.get('/', authenticateToken, async (req, res) => {
  try {
    const queryStr = `
      SELECT v.id, v.vendor_name, v.contact_person, v.phone, v.email, v.address, v.created_at,
             COUNT(p.id) AS total_purchases,
             COALESCE(SUM(p.total_price), 0.00) AS total_spend
      FROM vendors v
      LEFT JOIN purchases p ON v.id = p.vendor_id
      GROUP BY v.id
      ORDER BY v.vendor_name ASC
    `;
    const [vendors] = await db.query(queryStr);
    return res.status(200).json({ success: true, vendors });
  } catch (error) {
    console.error('Fetch vendors error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve vendor directories.' });
  }
});

/**
 * GET /api/vendors/:id/purchases
 * Fetches the transaction log history of a specific vendor
 */
router.get('/:id/purchases', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const [purchases] = await db.query(
      'SELECT id, product_name, category, quantity, unit_price, total_price, purchase_date, notes FROM purchases WHERE vendor_id = ? ORDER BY purchase_date DESC',
      [id]
    );
    return res.status(200).json({ success: true, purchases });
  } catch (error) {
    console.error('Fetch vendor purchases error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve vendor purchase histories.' });
  }
});

/**
 * POST /api/vendors
 * Creates a new vendor (Admin Only)
 */
router.post('/', authenticateToken, authorizeRoles('Admin'), async (req, res) => {
  const { vendor_name, contact_person, phone, email, address } = req.body;

  if (!vendor_name) {
    return res.status(400).json({ success: false, message: 'Vendor name is required.' });
  }

  try {
    const [result] = await db.query(
      'INSERT INTO vendors (vendor_name, contact_person, phone, email, address) VALUES (?, ?, ?, ?, ?)',
      [vendor_name, contact_person, phone, email, address]
    );

    const newId = result.insertId;
    await logAudit('Vendor Registered', req.user.id, `Vendor "${vendor_name}" registered under ID ${newId} by Admin.`);

    return res.status(201).json({
      success: true,
      message: 'Vendor registered successfully.',
      vendor: { id: newId, vendor_name, contact_person, phone, email, address }
    });
  } catch (error) {
    console.error('Create vendor error:', error);
    return res.status(500).json({ success: false, message: 'Failed to register the new vendor.' });
  }
});

/**
 * PUT /api/vendors/:id
 * Updates vendor details (Admin Only)
 */
router.put('/:id', authenticateToken, authorizeRoles('Admin'), async (req, res) => {
  const { id } = req.params;
  const { vendor_name, contact_person, phone, email, address } = req.body;

  if (!vendor_name) {
    return res.status(400).json({ success: false, message: 'Vendor name is required.' });
  }

  try {
    const [check] = await db.query('SELECT * FROM vendors WHERE id = ?', [id]);
    if (check.length === 0) {
      return res.status(404).json({ success: false, message: 'Vendor not found.' });
    }

    await db.query(
      'UPDATE vendors SET vendor_name = ?, contact_person = ?, phone = ?, email = ?, address = ? WHERE id = ?',
      [vendor_name, contact_person, phone, email, address, id]
    );

    await logAudit('Vendor Updated', req.user.id, `Vendor "${vendor_name}" (ID ${id}) updated by Admin.`);

    return res.status(200).json({
      success: true,
      message: 'Vendor details updated successfully.',
      vendor: { id, vendor_name, contact_person, phone, email, address }
    });
  } catch (error) {
    console.error('Update vendor error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update vendor specifications.' });
  }
});

/**
 * DELETE /api/vendors/:id
 * Deletes a vendor record (Admin Only)
 */
router.delete('/:id', authenticateToken, authorizeRoles('Admin'), async (req, res) => {
  const { id } = req.params;

  try {
    const [vendor] = await db.query('SELECT vendor_name FROM vendors WHERE id = ?', [id]);
    if (vendor.length === 0) {
      return res.status(404).json({ success: false, message: 'Vendor not found.' });
    }

    const vendorName = vendor[0].vendor_name;

    await db.query('DELETE FROM vendors WHERE id = ?', [id]);
    await logAudit('Vendor Deleted', req.user.id, `Vendor "${vendorName}" (ID ${id}) deleted by Admin.`);

    return res.status(200).json({
      success: true,
      message: `Vendor "${vendorName}" has been successfully deleted.`
    });
  } catch (error) {
    console.error('Delete vendor error:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete the vendor. Ensure no active purchases rely on this vendor.' });
  }
});

module.exports = router;
