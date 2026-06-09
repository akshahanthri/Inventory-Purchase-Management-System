import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Alert,
  Snackbar,
  Tooltip,
  Skeleton,
  InputAdornment,
  Divider,
  Grid,
  Select,
  FormControl,
  InputLabel,
  TablePagination,
  InputBase
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Visibility,
  Search,
  Close,
  Lock,
  Download,
  CalendarMonth,
  AttachMoney,
  ProductionQuantityLimits,
  Description,
  FilterList
} from '@mui/icons-material';

const CATEGORIES = ['Electronics', 'Furniture', 'Office Supplies', 'Machinery', 'Others'];

const Purchases = () => {
  const { isAdmin } = useAuth();
  const location = useLocation();

  // Primary Ledger States
  const [purchases, setPurchases] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Pagination & Sorting
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [sortBy, setSortBy] = useState('purchase_date');
  const [sortOrder, setSortOrder] = useState('desc');

  // Search & Filters
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedVendor, setSelectedVendor] = useState('All');

  // Toast Notification States
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastSeverity, setToastSeverity] = useState('success');

  // Modal / Detail Dialog States
  const [openModal, setOpenModal] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' | 'edit'
  const [selectedPurchaseId, setSelectedPurchaseId] = useState(null);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [purchaseToView, setPurchaseToView] = useState(null);

  // Form Fields State
  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [quantity, setQuantity] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [vendorId, setVendorId] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [formErrors, setFormErrors] = useState({});

  // Delete Confirmation States
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [purchaseToDelete, setPurchaseToDelete] = useState(null);

  // Fetch purchases and vendors from APIs
  const fetchData = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const [purchasesRes, vendorsRes] = await Promise.all([
        api.get('/purchases'),
        api.get('/vendors')
      ]);

      if (purchasesRes.data.success) {
        setPurchases(purchasesRes.data.purchases);
      }
      if (vendorsRes.data.success) {
        setVendors(vendorsRes.data.vendors);
      }
    } catch (error) {
      console.error('Failed to load purchases ledger:', error);
      setErrorMsg('Failed to sync transaction ledger details from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Listen to Global Search redirect triggers!
    if (location.state && location.state.filterKeyword) {
      setSearchText(location.state.filterKeyword);
    }
  }, [location.state]);

  const showToast = (msg, severity = 'success') => {
    setToastMessage(msg);
    setToastSeverity(severity);
    setToastOpen(true);
  };

  // Live Auto-Calculator values mapping
  const calculatedTotalPrice = () => {
    const qty = parseInt(quantity, 10);
    const price = parseFloat(unitPrice);
    if (isNaN(qty) || qty <= 0 || isNaN(price) || price <= 0) return 0;
    return qty * price;
  };

  const handleOpenAddModal = () => {
    setModalMode('add');
    setSelectedPurchaseId(null);
    setProductName('');
    setCategory(CATEGORIES[0]);
    setQuantity('');
    setUnitPrice('');
    setVendorId(vendors.length > 0 ? vendors[0].id : '');
    setPurchaseDate(new Date().toISOString().split('T')[0]);
    setNotes('');
    setFormErrors({});
    setOpenModal(true);
  };

  const handleOpenEditModal = (p) => {
    setModalMode('edit');
    setSelectedPurchaseId(p.id);
    setProductName(p.product_name);
    setCategory(p.category);
    setQuantity(p.quantity.toString());
    setUnitPrice(p.unit_price.toString());
    setVendorId(p.vendor_id || '');
    setPurchaseDate(p.purchase_date.split('T')[0]);
    setNotes(p.notes || '');
    setFormErrors({});
    setOpenModal(true);
  };

  // Form input validation checks
  const validateForm = () => {
    const errors = {};
    if (!productName.trim()) errors.productName = 'Product name is required.';
    if (!category) errors.category = 'Category is required.';
    
    const qtyVal = parseInt(quantity, 10);
    if (isNaN(qtyVal) || qtyVal <= 0) {
      errors.quantity = 'Quantity must be a positive integer.';
    }

    const priceVal = parseFloat(unitPrice);
    if (isNaN(priceVal) || priceVal <= 0) {
      errors.unitPrice = 'Unit price must be a positive number.';
    }

    if (!vendorId) errors.vendorId = 'Vendor selection is required.';
    if (!purchaseDate) errors.purchaseDate = 'Purchase date is required.';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // CRUD Operations - Submit Add/Edit
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      product_name: productName,
      category,
      quantity: parseInt(quantity, 10),
      unit_price: parseFloat(unitPrice),
      vendor_id: parseInt(vendorId, 10),
      purchase_date: purchaseDate,
      notes
    };

    try {
      if (modalMode === 'add') {
        const res = await api.post('/purchases', payload);
        if (res.data.success) {
          showToast(`Purchase transaction for "${productName}" successfully registered.`);
          setOpenModal(false);
          fetchData();
        }
      } else {
        const res = await api.put(`/purchases/${selectedPurchaseId}`, payload);
        if (res.data.success) {
          showToast(`Transaction details for ID ${selectedPurchaseId} successfully saved.`);
          setOpenModal(false);
          fetchData();
        }
      }
    } catch (error) {
      console.error('Purchase write error:', error);
      showToast(error.response?.data?.message || 'Failed to submit purchase transaction.', 'error');
    }
  };

  // Delete Action triggers
  const handleOpenDeleteDialog = (p) => {
    setPurchaseToDelete(p);
    setOpenDeleteDialog(true);
  };

  const handleDeleteSubmit = async () => {
    if (!purchaseToDelete) return;
    try {
      const res = await api.delete(`/purchases/${purchaseToDelete.id}`);
      if (res.data.success) {
        showToast(res.data.message);
        setOpenDeleteDialog(false);
        setPurchaseToDelete(null);
        fetchData();
      }
    } catch (error) {
      console.error('Purchase delete error:', error);
      showToast(error.response?.data?.message || 'Failed to revoke transaction.', 'error');
      setOpenDeleteDialog(false);
    }
  };

  const handleOpenViewDetails = (p) => {
    setPurchaseToView(p);
    setOpenViewDialog(true);
  };

  // High-performance client-side CSV Exporter
  const handleExportCSV = () => {
    if (purchases.length === 0) {
      showToast('No transaction logs available to export.', 'warning');
      return;
    }

    const headers = [
      'Purchase ID', 'Product Name', 'Category', 
      'Quantity', 'Unit Price', 'Total Cost', 
      'Vendor Name', 'Purchase Date', 'Notes'
    ];

    const rows = filteredPurchases.map(p => [
      `PR-${String(p.id).padStart(4, '0')}`,
      `"${p.product_name.replace(/"/g, '""')}"`,
      `"${p.category}"`,
      p.quantity,
      parseFloat(p.unit_price).toFixed(2),
      parseFloat(p.total_price).toFixed(2),
      `"${(p.vendor_name || 'N/A').replace(/"/g, '""')}"`,
      p.purchase_date,
      `"${(p.notes || '').replace(/\n/g, ' ').replace(/"/g, '""')}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    const dateStr = new Date().toISOString().split('T')[0];
    link.setAttribute("download", `Veloce_Purchases_Report_${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Spreadsheet CSV successfully generated and downloaded.');
  };

  // Sorting Handler
  const handleSort = (field) => {
    const isAsc = sortBy === field && sortOrder === 'asc';
    setSortOrder(isAsc ? 'desc' : 'asc');
    setSortBy(field);
  };

  // Client-side fuzzy filtering
  const filteredPurchases = purchases.filter(p => {
    const matchesSearch = 
      p.product_name.toLowerCase().includes(searchText.toLowerCase()) ||
      p.category.toLowerCase().includes(searchText.toLowerCase()) ||
      (p.vendor_name && p.vendor_name.toLowerCase().includes(searchText.toLowerCase()));

    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    
    const matchesVendor = selectedVendor === 'All' || p.vendor_id === parseInt(selectedVendor, 10);

    return matchesSearch && matchesCategory && matchesVendor;
  });

  // Client-side sorting logic
  const sortedPurchases = [...filteredPurchases].sort((a, b) => {
    let aVal = a[sortBy];
    let bVal = b[sortBy];

    if (sortBy === 'unit_price' || sortBy === 'total_price' || sortBy === 'quantity') {
      aVal = parseFloat(aVal);
      bVal = parseFloat(bVal);
    } else {
      aVal = String(aVal).toLowerCase();
      bVal = String(bVal).toLowerCase();
    }

    if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  // Paginated Slicing
  const paginatedPurchases = sortedPurchases.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <Box sx={{ width: '100%' }}>
      
      {/* Header Panel */}
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2, mb: 4 }}>
        <Box>
          <Typography variant="h2" sx={{ fontWeight: 800, mb: 0.5, color: 'text.primary' }}>
            Purchase Registers
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Process transaction ledger records, monitor expenditures, and generate spreadsheets report audits.
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="outlined"
            startIcon={<Download />}
            onClick={handleExportCSV}
            sx={{ borderRadius: 2 }}
          >
            Export CSV
          </Button>

          {isAdmin() ? (
            <Button
              variant="contained"
              color="primary"
              startIcon={<Add />}
              onClick={handleOpenAddModal}
              sx={{ borderRadius: 2 }}
            >
              Add New Purchase
            </Button>
          ) : (
            <Tooltip title="Requires Administrative permissions to log new purchase transactions.">
              <Box>
                <Button
                  variant="contained"
                  disabled
                  startIcon={<Lock />}
                  sx={{ borderRadius: 2 }}
                >
                  Add Purchase (Read-Only)
                </Button>
              </Box>
            </Tooltip>
          )}
        </Box>
      </Box>

      {/* Main Ledger Content */}
      <Card sx={{ boxShadow: (theme) => theme.palette.mode === 'dark' ? '0 4px 20px rgba(0,0,0,0.4)' : '0 4px 20px rgba(0,0,0,0.03)' }}>
        <CardContent sx={{ p: 0 }}>
          
          {/* Advanced Multi-Filters Panel */}
          <Box sx={{ p: 3, borderBottom: (theme) => `1px solid ${theme.palette.divider}` }}>
            <Grid container spacing={2} alignItems="center">
              
              {/* Text Search input */}
              <Grid item xs={12} sm={4}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
                    borderRadius: '10px',
                    px: 2,
                    py: 0.7,
                    border: (theme) => theme.palette.mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.05)',
                  }}
                >
                  <Search sx={{ color: 'text.secondary', mr: 1, fontSize: 18 }} />
                  <InputBase
                    placeholder="Search by product name..."
                    fullWidth
                    value={searchText}
                    onChange={(e) => { setSearchText(e.target.value); setPage(0); }}
                    sx={{ fontSize: '0.85rem' }}
                  />
                </Box>
              </Grid>

              {/* Category Filter Select */}
              <Grid item xs={12} sm={4} md={3}>
                <FormControl size="small" fullWidth>
                  <InputLabel id="category-filter-label" sx={{ fontSize: '0.85rem' }}>Filter by Category</InputLabel>
                  <Select
                    labelId="category-filter-label"
                    value={selectedCategory}
                    label="Filter by Category"
                    onChange={(e) => { setSelectedCategory(e.target.value); setPage(0); }}
                    sx={{ borderRadius: 2, fontSize: '0.85rem' }}
                  >
                    <MenuItem value="All">All Categories</MenuItem>
                    {CATEGORIES.map(cat => <MenuItem key={cat} value={cat}>{cat}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>

              {/* Supplier Filter Select */}
              <Grid item xs={12} sm={4} md={3}>
                <FormControl size="small" fullWidth>
                  <InputLabel id="vendor-filter-label" sx={{ fontSize: '0.85rem' }}>Filter by Supplier</InputLabel>
                  <Select
                    labelId="vendor-filter-label"
                    value={selectedVendor}
                    label="Filter by Supplier"
                    onChange={(e) => { setSelectedVendor(e.target.value); setPage(0); }}
                    sx={{ borderRadius: 2, fontSize: '0.85rem' }}
                  >
                    <MenuItem value="All">All Suppliers</MenuItem>
                    {vendors.map(v => <MenuItem key={v.id} value={v.id}>{v.vendor_name}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>

              {/* Quick Reset */}
              {(searchText || selectedCategory !== 'All' || selectedVendor !== 'All') && (
                <Grid item xs={12} md={2}>
                  <Button
                    size="small"
                    onClick={() => { setSearchText(''); setSelectedCategory('All'); setSelectedVendor('All'); setPage(0); }}
                    sx={{ fontWeight: 600 }}
                  >
                    Reset Filters
                  </Button>
                </Grid>
              )}
            </Grid>
          </Box>

          {/* Data Grid table */}
          {errorMsg ? (
            <Alert severity="error" sx={{ m: 3 }}>{errorMsg}</Alert>
          ) : loading ? (
            <Box sx={{ p: 3 }}>
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} variant="rectangular" height={52} sx={{ mb: 1.5, borderRadius: 2 }} />
              ))}
            </Box>
          ) : sortedPurchases.length === 0 ? (
            <Box sx={{ p: 6, textAlign: 'center' }}>
              <ProductionQuantityLimits sx={{ fontSize: 48, color: 'text.secondary', mb: 1.5, opacity: 0.5 }} />
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>No Purchase Logs Found</Typography>
              <Typography variant="body2" color="text.secondary">
                {searchText || selectedCategory !== 'All' || selectedVendor !== 'All' 
                  ? 'No database records match your filter parameters.' 
                  : 'Submit new purchase requests to populate the ledger.'}
              </Typography>
            </Box>
          ) : (
            <Box>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ cursor: 'pointer' }} onClick={() => handleSort('id')}>
                        Purchase ID {sortBy === 'id' && (sortOrder === 'asc' ? '▲' : '▼')}
                      </TableCell>
                      <TableCell sx={{ cursor: 'pointer' }} onClick={() => handleSort('product_name')}>
                        Product Name {sortBy === 'product_name' && (sortOrder === 'asc' ? '▲' : '▼')}
                      </TableCell>
                      <TableCell sx={{ cursor: 'pointer' }} onClick={() => handleSort('category')}>
                        Category {sortBy === 'category' && (sortOrder === 'asc' ? '▲' : '▼')}
                      </TableCell>
                      <TableCell sx={{ cursor: 'pointer' }} onClick={() => handleSort('quantity')}>
                        Quantity {sortBy === 'quantity' && (sortOrder === 'asc' ? '▲' : '▼')}
                      </TableCell>
                      <TableCell sx={{ cursor: 'pointer' }} onClick={() => handleSort('unit_price')}>
                        Unit Price {sortBy === 'unit_price' && (sortOrder === 'asc' ? '▲' : '▼')}
                      </TableCell>
                      <TableCell sx={{ cursor: 'pointer' }} onClick={() => handleSort('total_price')}>
                        Total Price {sortBy === 'total_price' && (sortOrder === 'asc' ? '▲' : '▼')}
                      </TableCell>
                      <TableCell sx={{ cursor: 'pointer' }} onClick={() => handleSort('vendor_name')}>
                        Supplier {sortBy === 'vendor_name' && (sortOrder === 'asc' ? '▲' : '▼')}
                      </TableCell>
                      <TableCell sx={{ cursor: 'pointer' }} onClick={() => handleSort('purchase_date')}>
                        Purchase Date {sortBy === 'purchase_date' && (sortOrder === 'asc' ? '▲' : '▼')}
                      </TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginatedPurchases.map((p) => (
                      <TableRow key={p.id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                        <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>
                          {`PR-${String(p.id).padStart(4, '0')}`}
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700, color: 'primary.main' }}>
                          {p.product_name}
                        </TableCell>
                        <TableCell>{p.category}</TableCell>
                        <TableCell>{p.quantity}</TableCell>
                        <TableCell>${parseFloat(p.unit_price).toFixed(2)}</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>
                          ${parseFloat(p.total_price).toFixed(2)}
                        </TableCell>
                        <TableCell>{p.vendor_name || 'N/A'}</TableCell>
                        <TableCell sx={{ whiteSpace: 'nowrap' }}>
                          {new Date(p.purchase_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </TableCell>
                        <TableCell align="right">
                          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                            <Tooltip title="View Transaction Notes Details" arrow>
                              <IconButton
                                size="small"
                                onClick={() => handleOpenViewDetails(p)}
                                sx={{ color: 'secondary.main', bgcolor: 'rgba(6, 182, 212, 0.08)', '&:hover': { bgcolor: 'rgba(6, 182, 212, 0.16)' } }}
                              >
                                <Visibility fontSize="small" />
                              </IconButton>
                            </Tooltip>

                            <Tooltip title={isAdmin() ? 'Edit Transaction details' : 'Read-Only permissions'} arrow>
                              <Box>
                                <IconButton
                                  size="small"
                                  disabled={!isAdmin()}
                                  onClick={() => handleOpenEditModal(p)}
                                  sx={{ color: 'primary.main', bgcolor: 'rgba(15, 76, 129, 0.08)', '&:hover': { bgcolor: 'rgba(15, 76, 129, 0.16)' } }}
                                >
                                  <Edit fontSize="small" />
                                </IconButton>
                              </Box>
                            </Tooltip>

                            <Tooltip title={isAdmin() ? 'Revoke Purchase' : 'Read-Only permissions'} arrow>
                              <Box>
                                <IconButton
                                  size="small"
                                  disabled={!isAdmin()}
                                  onClick={() => handleOpenDeleteDialog(p)}
                                  sx={{ color: 'error.main', bgcolor: 'rgba(239, 68, 68, 0.08)', '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.16)' } }}
                                >
                                  <Delete fontSize="small" />
                                </IconButton>
                              </Box>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Pagination controls */}
              <TablePagination
                rowsPerPageOptions={[5, 10, 25, 50]}
                component="div"
                count={sortedPurchases.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={(e, newPage) => setPage(newPage)}
                onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
              />
            </Box>
          )}
        </CardContent>
      </Card>

      {/* CRUD Add/Edit Purchase Transaction Dialog Modal (Admin Only) */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="md" fullWidth sx={{ '& .MuiDialog-paper': { borderRadius: 3 } }}>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 700 }}>
          {modalMode === 'add' ? 'Log New Purchase Request' : 'Modify Purchase Transaction'}
          <IconButton size="small" onClick={() => setOpenModal(false)}>
            <Close />
          </IconButton>
        </DialogTitle>
        <Divider />
        <Box component="form" onSubmit={handleFormSubmit} noValidate>
          <DialogContent sx={{ p: 4 }}>
            <Grid container spacing={3}>
              
              {/* Product Name */}
              <Grid item xs={12} sm={8}>
                <TextField
                  required
                  fullWidth
                  label="Product Name"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  error={!!formErrors.productName}
                  helperText={formErrors.productName}
                />
              </Grid>

              {/* Category dropdown */}
              <Grid item xs={12} sm={4}>
                <TextField
                  select
                  required
                  fullWidth
                  label="Product Category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  error={!!formErrors.category}
                  helperText={formErrors.category}
                >
                  {CATEGORIES.map(cat => <MenuItem key={cat} value={cat}>{cat}</MenuItem>)}
                </TextField>
              </Grid>

              {/* Quantity */}
              <Grid item xs={12} sm={4}>
                <TextField
                  required
                  fullWidth
                  type="number"
                  label="Quantity (Units)"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  error={!!formErrors.quantity}
                  helperText={formErrors.quantity}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <ProductionQuantityLimits sx={{ color: 'text.secondary', fontSize: 18 }} />
                        </InputAdornment>
                      )
                    }
                  }}
                />
              </Grid>

              {/* Unit Price */}
              <Grid item xs={12} sm={4}>
                <TextField
                  required
                  fullWidth
                  type="number"
                  label="Unit Price ($)"
                  value={unitPrice}
                  onChange={(e) => setUnitPrice(e.target.value)}
                  error={!!formErrors.unitPrice}
                  helperText={formErrors.unitPrice}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <AttachMoney sx={{ color: 'text.secondary', fontSize: 18 }} />
                        </InputAdornment>
                      )
                    }
                  }}
                />
              </Grid>

              {/* Dynamic Auto-calculated Total Cost indicator */}
              <Grid item xs={12} sm={4} sx={{ display: 'flex', alignItems: 'center' }}>
                <Box sx={{ p: 2, bgcolor: 'action.hover', border: '1px solid rgba(0, 0, 0, 0.05)', borderRadius: 2, width: '100%' }}>
                  <Typography variant="caption" color="text.secondary" display="block">AUTO-CALCULATED TOTAL COST</Typography>
                  <Typography variant="h5" sx={{ fontWeight: 800, color: 'primary.main' }}>
                    ${calculatedTotalPrice().toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </Typography>
                </Box>
              </Grid>

              {/* Vendor select */}
              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  required
                  fullWidth
                  label="Supplier Vendor"
                  value={vendorId}
                  onChange={(e) => setVendorId(e.target.value)}
                  error={!!formErrors.vendorId}
                  helperText={formErrors.vendorId}
                >
                  {vendors.map(v => (
                    <MenuItem key={v.id} value={v.id}>{v.vendor_name}</MenuItem>
                  ))}
                </TextField>
              </Grid>

              {/* Date */}
              <Grid item xs={12} sm={6}>
                <TextField
                  required
                  fullWidth
                  type="date"
                  label="Purchase Date"
                  value={purchaseDate}
                  onChange={(e) => setPurchaseDate(e.target.value)}
                  error={!!formErrors.purchaseDate}
                  helperText={formErrors.purchaseDate}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <CalendarMonth sx={{ color: 'text.secondary', fontSize: 18 }} />
                        </InputAdornment>
                      )
                    }
                  }}
                />
              </Grid>

              {/* Notes */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  label="Internal Transaction Audit Notes"
                  placeholder="Specify purchase reasons, project links, or shipping specs."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1 }}>
                          <Description sx={{ color: 'text.secondary', fontSize: 18 }} />
                        </InputAdornment>
                      )
                    }
                  }}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <Divider />
          <DialogActions sx={{ p: 2 }}>
            <Button variant="outlined" onClick={() => setOpenModal(false)} sx={{ borderRadius: 2 }}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" sx={{ borderRadius: 2 }}>
              {modalMode === 'add' ? 'Confirm Transaction' : 'Save Changes'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* View Detailed dialog */}
      <Dialog open={openViewDialog} onClose={() => setOpenViewDialog(false)} maxWidth="sm" fullWidth sx={{ '& .MuiDialog-paper': { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 700, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          Purchase Record Specifications
          <IconButton size="small" onClick={() => setOpenViewDialog(false)}>
            <Close />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ p: 3 }}>
          {purchaseToView && (
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary" display="block">PRODUCT</Typography>
                <Typography variant="body1" sx={{ fontWeight: 700, fontSize: '1.2rem', color: 'primary.main' }}>
                  {purchaseToView.product_name}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary" display="block">PURCHASE ID</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{`PR-${String(purchaseToView.id).padStart(4, '0')}`}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary" display="block">CATEGORY</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{purchaseToView.category}</Typography>
              </Grid>
              <Grid item xs={4}>
                <Typography variant="caption" color="text.secondary" display="block">QUANTITY</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{purchaseToView.quantity} units</Typography>
              </Grid>
              <Grid item xs={4}>
                <Typography variant="caption" color="text.secondary" display="block">UNIT PRICE</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>${parseFloat(purchaseToView.unit_price).toFixed(2)}</Typography>
              </Grid>
              <Grid item xs={4}>
                <Typography variant="caption" color="text.secondary" display="block">TOTAL COST</Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                  ${parseFloat(purchaseToView.total_price).toFixed(2)}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary" display="block">SUPPLIER VENDOR</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{purchaseToView.vendor_name || 'N/A'}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary" display="block">PURCHASE TRANSACTION DATE</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {new Date(purchaseToView.purchase_date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary" display="block">INTERNAL AUDIT NOTES</Typography>
                <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: 2, border: (theme) => `1px solid ${theme.palette.divider}`, mt: 0.5 }}>
                  <Typography variant="body2" sx={{ fontStyle: purchaseToView.notes ? 'normal' : 'italic', color: purchaseToView.notes ? 'text.primary' : 'text.secondary', whiteSpace: 'pre-wrap' }}>
                    {purchaseToView.notes || 'No audit notes registered for this purchase transaction.'}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <Divider />
        <DialogActions sx={{ p: 2 }}>
          <Button variant="outlined" onClick={() => setOpenViewDialog(false)} sx={{ borderRadius: 2 }}>
            Close Specifications
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog Modal */}
      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)} sx={{ '& .MuiDialog-paper': { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>Revoke Purchase Transaction</DialogTitle>
        <DialogContent sx={{ minWidth: 320 }}>
          <Typography variant="body2" color="text.primary" sx={{ mb: 1.5 }}>
            Are you absolutely sure you want to delete purchase log <strong>"PR-{String(purchaseToDelete?.id).padStart(4, '0')} - {purchaseToDelete?.product_name}"</strong>?
          </Typography>
          <Alert severity="warning" sx={{ borderRadius: 2 }}>
            This will permanently erase the transaction log from corporate records and reduce overall spent statistics. This action is irreversible.
          </Alert>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button variant="outlined" onClick={() => setOpenDeleteDialog(false)} sx={{ borderRadius: 2 }}>
            Cancel
          </Button>
          <Button variant="contained" color="error" onClick={handleDeleteSubmit} sx={{ borderRadius: 2 }}>
            Confirm Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Global Snackbar Toast Feedback */}
      <Snackbar
        open={toastOpen}
        autoHideDuration={4000}
        onClose={() => setToastOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={() => setToastOpen(false)} severity={toastSeverity} sx={{ width: '100%', borderRadius: 2 }}>
          {toastMessage}
        </Alert>
      </Snackbar>

    </Box>
  );
};

export default Purchases;
