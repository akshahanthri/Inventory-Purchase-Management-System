const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

/**
 * GET /api/dashboard/stats
 * Aggregates all KPI indicators, chart trends, and activity logs for the front-end dashboard
 */
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    // 1. KPI Queries
    const [totalPurchasesRows] = await db.query('SELECT COALESCE(SUM(total_price), 0) AS total_spend FROM purchases');
    const [totalProductsRows] = await db.query('SELECT COALESCE(SUM(quantity), 0) AS total_items FROM purchases');
    const [totalVendorsRows] = await db.query('SELECT COUNT(*) AS vendor_count FROM vendors');
    
    // Calculate current month's purchase volume
    const currentMonthStart = new Date();
    currentMonthStart.setDate(1); // Set to first day of current month
    const startStr = currentMonthStart.toISOString().split('T')[0];
    const [monthlySpendRows] = await db.query('SELECT COALESCE(SUM(total_price), 0) AS monthly_spend FROM purchases WHERE purchase_date >= ?', [startStr]);

    const kpis = {
      totalSpend: parseFloat(totalPurchasesRows[0].total_spend),
      totalItems: parseInt(totalProductsRows[0].total_items, 10),
      vendorCount: parseInt(totalVendorsRows[0].vendor_count, 10),
      monthlySpend: parseFloat(monthlySpendRows[0].monthly_spend)
    };

    // 2. Line Chart: Monthly Purchase Trend (Grouped by Month/Year)
    const trendQuery = `
      SELECT DATE_FORMAT(purchase_date, '%Y-%m') AS month_key,
             DATE_FORMAT(purchase_date, '%b %Y') AS name, 
             COALESCE(SUM(total_price), 0) AS amount
      FROM purchases
      GROUP BY month_key, name
      ORDER BY month_key ASC
      LIMIT 12
    `;
    const [trendRows] = await db.query(trendQuery);
    const trendData = trendRows.map(row => ({
      name: row.name,
      amount: parseFloat(row.amount)
    }));

    // 3. Pie Chart: Vendor Spend Distribution
    const vendorQuery = `
      SELECT v.vendor_name AS name, COALESCE(SUM(p.total_price), 0) AS value
      FROM purchases p
      JOIN vendors v ON p.vendor_id = v.id
      GROUP BY v.id, v.vendor_name
      ORDER BY value DESC
      LIMIT 5
    `;
    const [vendorRows] = await db.query(vendorQuery);
    const vendorData = vendorRows.map(row => ({
      name: row.name,
      value: parseFloat(row.value)
    }));

    // 4. Bar Chart: Category Expenditures
    const categoryQuery = `
      SELECT category AS name, COALESCE(SUM(total_price), 0) AS value
      FROM purchases
      GROUP BY category
      ORDER BY value DESC
    `;
    const [categoryRows] = await db.query(categoryQuery);
    const categoryData = categoryRows.map(row => ({
      name: row.name,
      value: parseFloat(row.value)
    }));

    // 5. Recent Purchases (Last 5 transactions)
    const recentPurchasesQuery = `
      SELECT p.id, p.product_name, p.category, p.total_price, p.purchase_date, v.vendor_name
      FROM purchases p
      LEFT JOIN vendors v ON p.vendor_id = v.id
      ORDER BY p.purchase_date DESC, p.id DESC
      LIMIT 5
    `;
    const [recentPurchases] = await db.query(recentPurchasesQuery);

    // 6. Recent Activity Log (Last 5 system logs joined with user names for context)
    const recentActivityQuery = `
      SELECT a.id, a.action, a.description, a.timestamp, u.name AS user_name
      FROM audit_logs a
      LEFT JOIN users u ON a.user_id = u.id
      ORDER BY a.timestamp DESC, a.id DESC
      LIMIT 5
    `;
    const [recentActivity] = await db.query(recentActivityQuery);

    return res.status(200).json({
      success: true,
      data: {
        kpis,
        charts: {
          monthlyTrend: trendData,
          vendorDistribution: vendorData,
          categoryDistribution: categoryData
        },
        recentPurchases,
        recentActivity
      }
    });

  } catch (error) {
    console.error('Fetch dashboard stats error:', error);
    return res.status(500).json({ success: false, message: 'Failed to aggregate dashboard business statistics.' });
  }
});

module.exports = router;
