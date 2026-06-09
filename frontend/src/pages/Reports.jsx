import React, { useState, useEffect } from 'react';
import api from '../api';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  MenuItem,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Divider,
  Alert,
  Skeleton,
  Snackbar
} from '@mui/material';
import {
  CalendarMonth,
  Download,
  Print,
  Analytics,
  Storefront,
  Category,
  Timeline,
  RestartAlt
} from '@mui/icons-material';

const REPORT_TYPES = [
  { value: 'daily', label: 'Daily Purchase Report', icon: <Timeline /> },
  { value: 'weekly', label: 'Weekly Purchase Report', icon: <Timeline /> },
  { value: 'monthly', label: 'Monthly Purchase Report', icon: <Timeline /> },
  { value: 'vendor', label: 'Vendor Performance Report', icon: <Storefront /> },
  { value: 'category', label: 'Product Category Report', icon: <Category /> }
];

const Reports = () => {
  // Filters State
  const [reportType, setReportType] = useState('monthly');
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 90); // Default to last 90 days
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);

  // Primary Data States
  const [rawPurchases, setRawPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [reportData, setReportData] = useState([]);
  
  // Toast notifications
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Fetch all transactions to compile reports
  const fetchLedger = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await api.get('/purchases');
      if (res.data.success) {
        setRawPurchases(res.data.purchases);
      }
    } catch (error) {
      console.error('Failed to load ledger for reports:', error);
      setErrorMsg('Failed to sync corporate transaction records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLedger();
  }, []);

  // Recalculate Report when raw data or filters change
  useEffect(() => {
    if (rawPurchases.length === 0) {
      setReportData([]);
      return;
    }

    // 1. Filter raw purchases by selected Date Range
    const start = new Date(startDate);
    const end = new Date(endDate);
    // Adjust end date to cover the entire day
    end.setHours(23, 59, 59, 999);

    const filtered = rawPurchases.filter(p => {
      const pDate = new Date(p.purchase_date);
      return pDate >= start && pDate <= end;
    });

    // 2. Perform aggregations based on Report Type
    const aggregates = {};

    filtered.forEach(p => {
      let key = '';
      let displayKey = '';

      if (reportType === 'daily') {
        key = p.purchase_date;
        displayKey = new Date(p.purchase_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      } else if (reportType === 'weekly') {
        // Find week number or starting day
        const d = new Date(p.purchase_date);
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust to Monday
        const monday = new Date(d.setDate(diff));
        key = monday.toISOString().split('T')[0];
        displayKey = `Week of ${monday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
      } else if (reportType === 'monthly') {
        const d = new Date(p.purchase_date);
        key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        displayKey = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      } else if (reportType === 'vendor') {
        key = p.vendor_id || 'unassigned';
        displayKey = p.vendor_name || 'N/A';
      } else if (reportType === 'category') {
        key = p.category;
        displayKey = p.category;
      }

      if (!aggregates[key]) {
        aggregates[key] = {
          label: displayKey,
          transactionCount: 0,
          totalQty: 0,
          totalSpend: 0
        };
      }

      aggregates[key].transactionCount += 1;
      aggregates[key].totalQty += p.quantity;
      aggregates[key].totalSpend += parseFloat(p.total_price);
    });

    // Convert aggregate map back to array and sort logically
    const result = Object.values(aggregates);
    
    if (reportType === 'daily' || reportType === 'weekly' || reportType === 'monthly') {
      // Sort chronologically
      result.sort((a, b) => new Date(a.label) - new Date(b.label));
    } else {
      // Sort financially by spend volume
      result.sort((a, b) => b.totalSpend - a.totalSpend);
    }

    setReportData(result);
  }, [rawPurchases, reportType, startDate, endDate]);

  // Overall report aggregates
  const reportTotals = reportData.reduce(
    (acc, curr) => {
      acc.transactions += curr.transactionCount;
      acc.items += curr.totalQty;
      acc.spend += curr.totalSpend;
      return acc;
    },
    { transactions: 0, items: 0, spend: 0 }
  );

  const showToast = (msg) => {
    setToastMessage(msg);
    setToastOpen(true);
  };

  // High-performance Report Export
  const handleExportCSV = () => {
    if (reportData.length === 0) {
      showToast('No aggregated report data available to export.');
      return;
    }

    const headers = ['Report Parameter/Label', 'Transaction Count', 'Total Items Volume', 'Total Expenditures ($)'];
    const rows = reportData.map(r => [
      `"${r.label}"`,
      r.transactionCount,
      r.totalQty,
      r.totalSpend.toFixed(2)
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    const dateStr = new Date().toISOString().split('T')[0];
    link.setAttribute("download", `Veloce_${reportType}_report_${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Report sheet successfully generated and downloaded.');
  };

  // Print friendly PDF trigger
  const handlePrint = () => {
    window.print();
  };

  return (
    <Box sx={{ width: '100%' }}>
      
      {/* Dynamic styling overrides exclusively for print media layout */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          /* Hide sidebar, topbar header, settings, and forms */
          header, aside, nav, button, .no-print, input, .MuiInputBase-root, .MuiSelect-select {
            display: none !important;
          }
          body, main, #root, .MuiBox-root {
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            background-color: #ffffff !important;
            color: #000000 !important;
          }
          .print-header {
            display: block !important;
            margin-bottom: 24px !important;
          }
          .print-card {
            border: none !important;
            box-shadow: none !important;
            background: transparent !important;
            padding: 0 !important;
          }
          td, th {
            border-bottom: 1px solid #000000 !important;
            color: #000000 !important;
          }
        }
        .print-header {
          display: none;
        }
      `}} />

      {/* Corporate PDF Printable Header */}
      <Box className="print-header" sx={{ p: 1, borderBottom: '2px solid #0f4c81', pb: 2 }}>
        <Typography variant="h3" sx={{ fontWeight: 800, color: '#0f4c81', mb: 0.5 }}>
          VELOCE CORPORATE ANALYTICS
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Official Audit Ledger Report • Compiled: {new Date().toLocaleDateString('en-US', { dateStyle: 'full' })}
        </Typography>
        <Divider sx={{ my: 1.5 }} />
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <Typography variant="caption" color="text.secondary" display="block">REPORT CLASSIFICATION</Typography>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>
              {REPORT_TYPES.find(r => r.value === reportType)?.label}
            </Typography>
          </Grid>
          <Grid item xs={6} sx={{ textAlign: 'right' }}>
            <Typography variant="caption" color="text.secondary" display="block">AUDIT DURATION RANGE</Typography>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>
              {new Date(startDate).toLocaleDateString()} to {new Date(endDate).toLocaleDateString()}
            </Typography>
          </Grid>
        </Grid>
      </Box>

      {/* Regular View Header Panel */}
      <Box className="no-print" sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2, mb: 4 }}>
        <Box>
          <Typography variant="h2" sx={{ fontWeight: 800, mb: 0.5, color: 'text.primary' }}>
            Analytics & Reporting
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Filter, compile, and aggregate system purchases ledger data, and export corporate PDF sheets.
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="outlined"
            startIcon={<Print />}
            onClick={handlePrint}
            sx={{ borderRadius: 2 }}
          >
            Print Report (PDF)
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<Download />}
            onClick={handleExportCSV}
            sx={{ borderRadius: 2 }}
          >
            Export CSV
          </Button>
        </Box>
      </Box>

      {/* Parameter Selection Grid */}
      <Card className="no-print" sx={{ mb: 4, boxShadow: (theme) => theme.palette.mode === 'dark' ? '0 4px 20px rgba(0,0,0,0.4)' : '0 4px 20px rgba(0,0,0,0.03)' }}>
        <CardContent sx={{ p: 3 }}>
          <Grid container spacing={3} alignItems="center">
            {/* Report type */}
            <Grid item xs={12} sm={4}>
              <TextField
                select
                fullWidth
                label="Selected Report Type"
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <CalendarMonth sx={{ mr: 1, color: 'text.secondary' }} />
                    )
                  }
                }}
              >
                {REPORT_TYPES.map(type => (
                  <MenuItem key={type.value} value={type.value}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {type.icon}
                      {type.label}
                    </Box>
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Start Date */}
            <Grid item xs={12} sm={3}>
              <TextField
                type="date"
                fullWidth
                label="Audit Start Date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                slotProps={{
                  inputLabel: { shrink: true }
                }}
              />
            </Grid>

            {/* End Date */}
            <Grid item xs={12} sm={3}>
              <TextField
                type="date"
                fullWidth
                label="Audit End Date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                slotProps={{
                  inputLabel: { shrink: true }
                }}
              />
            </Grid>

            {/* Reset */}
            <Grid item xs={12} sm={2}>
              <Button
                variant="text"
                color="secondary"
                startIcon={<RestartAlt />}
                onClick={() => {
                  setReportType('monthly');
                  const d = new Date();
                  d.setDate(d.getDate() - 90);
                  setStartDate(d.toISOString().split('T')[0]);
                  setEndDate(new Date().toISOString().split('T')[0]);
                }}
                sx={{ fontWeight: 600 }}
              >
                Reset Dates
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* KPI Consolidation block */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={4}>
          <Card className="print-card" sx={{ textAlign: 'center', p: 1 }}>
            <CardContent>
              <Typography variant="h6" color="text.secondary" sx={{ mb: 0.5 }}>Transactions Volume</Typography>
              <Typography variant="h3" sx={{ fontWeight: 800 }}>{reportTotals.transactions} requests</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card className="print-card" sx={{ textAlign: 'center', p: 1 }}>
            <CardContent>
              <Typography variant="h6" color="text.secondary" sx={{ mb: 0.5 }}>Total Items Quantity</Typography>
              <Typography variant="h3" sx={{ fontWeight: 800 }}>{reportTotals.items.toLocaleString()} units</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card className="print-card" sx={{ textAlign: 'center', p: 1, borderLeft: (theme) => theme.palette.mode !== 'dark' ? 'none' : undefined }}>
            <CardContent sx={{ borderLeft: (theme) => `5px solid ${theme.palette.primary.main}` }}>
              <Typography variant="h6" color="text.secondary" sx={{ mb: 0.5 }}>Aggregated Expenditure</Typography>
              <Typography variant="h3" sx={{ fontWeight: 800, color: 'primary.main' }}>
                {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(reportTotals.spend)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Report Data Table */}
      <Card className="print-card" sx={{ boxShadow: (theme) => theme.palette.mode === 'dark' ? '0 4px 20px rgba(0,0,0,0.4)' : '0 4px 20px rgba(0,0,0,0.03)' }}>
        <CardContent sx={{ p: 0 }}>
          {errorMsg ? (
            <Alert severity="error" sx={{ m: 3 }}>{errorMsg}</Alert>
          ) : loading ? (
            <Box sx={{ p: 3 }}>
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} variant="rectangular" height={52} sx={{ mb: 1.5, borderRadius: 2 }} />
              ))}
            </Box>
          ) : reportData.length === 0 ? (
            <Box sx={{ p: 6, textAlign: 'center' }}>
              <Analytics sx={{ fontSize: 48, color: 'text.secondary', mb: 1.5, opacity: 0.5 }} />
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>No Aggregations Found</Typography>
              <Typography variant="body2" color="text.secondary">
                Adjust date parameters or try selecting a different report class structure.
              </Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Report Aggregation Variable / Label</TableCell>
                    <TableCell>Transaction Count</TableCell>
                    <TableCell>Total Items Quantity</TableCell>
                    <TableCell>Total Expenditures ($)</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {reportData.map((row, idx) => (
                    <TableRow key={idx} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                      <TableCell sx={{ fontWeight: 700, color: 'primary.main' }}>{row.label}</TableCell>
                      <TableCell>{row.transactionCount} transactions</TableCell>
                      <TableCell>{row.totalQty.toLocaleString()} units</TableCell>
                      <TableCell sx={{ fontWeight: 800 }}>
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(row.totalSpend)}
                      </TableCell>
                    </TableRow>
                  ))}
                  {/* Summary Overall Total Row */}
                  <TableRow sx={{ bgcolor: 'action.hover', '& td': { fontWeight: 800 } }}>
                    <TableCell>Report Consolidated Totals</TableCell>
                    <TableCell>{reportTotals.transactions} transactions</TableCell>
                    <TableCell>{reportTotals.items.toLocaleString()} units</TableCell>
                    <TableCell sx={{ color: 'primary.main', fontSize: '1.05rem' }}>
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(reportTotals.spend)}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Global Snackbar Toast Feedback */}
      <Snackbar
        open={toastOpen}
        autoHideDuration={4000}
        onClose={() => setToastOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={() => setToastOpen(false)} severity="success" sx={{ width: '100%', borderRadius: 2 }}>
          {toastMessage}
        </Alert>
      </Snackbar>

    </Box>
  );
};

export default Reports;
