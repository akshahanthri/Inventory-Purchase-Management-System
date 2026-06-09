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
  Drawer,
  Alert,
  Snackbar,
  Tooltip,
  Skeleton,
  InputAdornment,
  Divider,
  Grid,
  InputBase
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  History,
  Storefront,
  Person,
  Phone,
  Email,
  LocationOn,
  Search,
  Close,
  Lock,
  ReceiptLong
} from '@mui/icons-material';

const Vendors = () => {
  const { isAdmin } = useAuth();
  const location = useLocation();

  // Primary States
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchText, setSearchText] = useState('');

  // Toast Notification States
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastSeverity, setToastSeverity] = useState('success');

  // Modal / Drawer States
  const [openModal, setOpenModal] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' | 'edit'
  const [selectedVendorId, setSelectedVendorId] = useState(null);
  
  // Form Fields State
  const [vendorName, setVendorName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [formErrors, setFormErrors] = useState({});

  // Delete Confirmation States
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [vendorToDelete, setVendorToDelete] = useState(null);

  // Vendor Purchase History Drawer States
  const [openHistoryDrawer, setOpenHistoryDrawer] = useState(false);
  const [historyVendor, setHistoryVendor] = useState(null);
  const [vendorPurchases, setVendorPurchases] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Fetch vendors from API
  const fetchVendors = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await api.get('/vendors');
      if (res.data.success) {
        setVendors(res.data.vendors);
      }
    } catch (error) {
      console.error('Failed to load vendors:', error);
      setErrorMsg('Failed to sync suppliers registry from backend databases.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
    
    // Support pre-filtering from Global Search redirect!
    if (location.state && location.state.filterKeyword) {
      setSearchText(location.state.filterKeyword);
    }
  }, [location.state]);

  const showToast = (msg, severity = 'success') => {
    setToastMessage(msg);
    setToastSeverity(severity);
    setToastOpen(true);
  };

  const handleOpenAddModal = () => {
    setModalMode('add');
    setSelectedVendorId(null);
    setVendorName('');
    setContactPerson('');
    setPhone('');
    setEmail('');
    setAddress('');
    setFormErrors({});
    setOpenModal(true);
  };

  const handleOpenEditModal = (vendor) => {
    setModalMode('edit');
    setSelectedVendorId(vendor.id);
    setVendorName(vendor.vendor_name);
    setContactPerson(vendor.contact_person || '');
    setPhone(vendor.phone || '');
    setEmail(vendor.email || '');
    setAddress(vendor.address || '');
    setFormErrors({});
    setOpenModal(true);
  };

  // Form Client-side Validations
  const validateForm = () => {
    const errors = {};
    if (!vendorName.trim()) errors.vendorName = 'Vendor Name is required.';
    
    if (email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) errors.email = 'Invalid email format.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Create / Update Vendor Submission
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      vendor_name: vendorName,
      contact_person: contactPerson,
      phone,
      email,
      address
    };

    try {
      if (modalMode === 'add') {
        const res = await api.post('/vendors', payload);
        if (res.data.success) {
          showToast(`Supplier "${vendorName}" successfully registered.`);
          setOpenModal(false);
          fetchVendors();
        }
      } else {
        const res = await api.put(`/vendors/${selectedVendorId}`, payload);
        if (res.data.success) {
          showToast(`Supplier "${vendorName}" details updated successfully.`);
          setOpenModal(false);
          fetchVendors();
        }
      }
    } catch (error) {
      console.error('Vendor write error:', error);
      showToast(error.response?.data?.message || 'Failed to submit vendor form details.', 'error');
    }
  };

  // Delete Action triggers
  const handleOpenDeleteDialog = (vendor) => {
    setVendorToDelete(vendor);
    setOpenDeleteDialog(true);
  };

  const handleDeleteSubmit = async () => {
    if (!vendorToDelete) return;
    try {
      const res = await api.delete(`/vendors/${vendorToDelete.id}`);
      if (res.data.success) {
        showToast(res.data.message);
        setOpenDeleteDialog(false);
        setVendorToDelete(null);
        fetchVendors();
      }
    } catch (error) {
      console.error('Vendor delete error:', error);
      showToast(error.response?.data?.message || 'Failed to remove supplier.', 'error');
      setOpenDeleteDialog(false);
    }
  };

  // Drawer Side-History Panel Loader
  const handleOpenHistoryDrawer = async (vendor) => {
    setHistoryVendor(vendor);
    setVendorPurchases([]);
    setOpenHistoryDrawer(true);
    setHistoryLoading(true);

    try {
      const res = await api.get(`/vendors/${vendor.id}/purchases`);
      if (res.data.success) {
        setVendorPurchases(res.data.purchases);
      }
    } catch (error) {
      console.error('Failed to load vendor transactions:', error);
      showToast('Failed to fetch supplier transaction timeline logs.', 'error');
    } finally {
      setHistoryLoading(false);
    }
  };

  // Local Search filtering
  const filteredVendors = vendors.filter(v =>
    v.vendor_name.toLowerCase().includes(searchText.toLowerCase()) ||
    (v.contact_person && v.contact_person.toLowerCase().includes(searchText.toLowerCase())) ||
    (v.email && v.email.toLowerCase().includes(searchText.toLowerCase()))
  );

  return (
    <Box sx={{ width: '100%' }}>
      
      {/* Header Panel */}
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2, mb: 4 }}>
        <Box>
          <Typography variant="h2" sx={{ fontWeight: 800, mb: 0.5, color: 'text.primary' }}>
            Vendor Registers
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage commercial suppliers, contact directories, and trace ledger expenditure history.
          </Typography>
        </Box>
        
        {isAdmin() ? (
          <Button
            variant="contained"
            color="primary"
            startIcon={<Add />}
            onClick={handleOpenAddModal}
            sx={{ borderRadius: 2 }}
          >
            Add New Vendor
          </Button>
        ) : (
          <Tooltip title="Requires Administrative permissions to register new suppliers.">
            <Box>
              <Button
                variant="contained"
                disabled
                startIcon={<Lock />}
                sx={{ borderRadius: 2 }}
              >
                Add New Vendor (Read-Only)
              </Button>
            </Box>
          </Tooltip>
        )}
      </Box>

      {/* Main Content card */}
      <Card sx={{ boxShadow: (theme) => theme.palette.mode === 'dark' ? '0 4px 20px rgba(0,0,0,0.4)' : '0 4px 20px rgba(0,0,0,0.03)' }}>
        <CardContent sx={{ p: 0 }}>
          
          {/* Table Header controls panel */}
          <Box sx={{ p: 3, display: 'flex', justifyContent: 'flex-start', borderBottom: (theme) => `1px solid ${theme.palette.divider}` }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
                borderRadius: '10px',
                px: 2,
                py: 0.8,
                width: { xs: '100%', sm: 360 },
                border: (theme) => theme.palette.mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.05)',
              }}
            >
              <Search sx={{ color: 'text.secondary', mr: 1, fontSize: 20 }} />
              <InputBase
                placeholder="Search vendors by name, contact staff..."
                fullWidth
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                sx={{ fontSize: '0.85rem' }}
              />
            </Box>
          </Box>

          {/* Table Viewport */}
          {errorMsg ? (
            <Alert severity="error" sx={{ m: 3 }}>{errorMsg}</Alert>
          ) : loading ? (
            <Box sx={{ p: 3 }}>
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} variant="rectangular" height={52} sx={{ mb: 1.5, borderRadius: 2 }} />
              ))}
            </Box>
          ) : filteredVendors.length === 0 ? (
            <Box sx={{ p: 6, textAlign: 'center' }}>
              <Storefront sx={{ fontSize: 48, color: 'text.secondary', mb: 1.5, opacity: 0.5 }} />
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>No Vendors Found</Typography>
              <Typography variant="body2" color="text.secondary">
                {searchText ? 'No registered suppliers match your search filters.' : 'Register new supplier vendors to manage transactions.'}
              </Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Vendor Name</TableCell>
                    <TableCell>Contact Person</TableCell>
                    <TableCell>Phone Number</TableCell>
                    <TableCell>Email Address</TableCell>
                    <TableCell>Purchases Count</TableCell>
                    <TableCell>Total Expenditure</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredVendors.map((vendor) => (
                    <TableRow key={vendor.id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                      <TableCell sx={{ fontWeight: 600, color: 'primary.main' }}>
                        {vendor.vendor_name}
                      </TableCell>
                      <TableCell>{vendor.contact_person || '—'}</TableCell>
                      <TableCell>{vendor.phone || '—'}</TableCell>
                      <TableCell>{vendor.email || '—'}</TableCell>
                      <TableCell>{vendor.total_purchases} transactions</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(vendor.total_spend)}
                      </TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                          <Tooltip title="View Transaction Ledger History" arrow>
                            <IconButton
                              size="small"
                              onClick={() => handleOpenHistoryDrawer(vendor)}
                              sx={{ color: 'secondary.main', bgcolor: 'rgba(6, 182, 212, 0.08)', '&:hover': { bgcolor: 'rgba(6, 182, 212, 0.16)' } }}
                            >
                              <History fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title={isAdmin() ? 'Edit Vendor Details' : 'Read-Only permissions'} arrow>
                            <Box>
                              <IconButton
                                size="small"
                                disabled={!isAdmin()}
                                onClick={() => handleOpenEditModal(vendor)}
                                sx={{ color: 'primary.main', bgcolor: 'rgba(15, 76, 129, 0.08)', '&:hover': { bgcolor: 'rgba(15, 76, 129, 0.16)' } }}
                              >
                                <Edit fontSize="small" />
                              </IconButton>
                            </Box>
                          </Tooltip>

                          <Tooltip title={isAdmin() ? 'Delete Supplier Record' : 'Read-Only permissions'} arrow>
                            <Box>
                              <IconButton
                                size="small"
                                disabled={!isAdmin()}
                                onClick={() => handleOpenDeleteDialog(vendor)}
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
          )}
        </CardContent>
      </Card>

      {/* CRUD Add/Edit Vendor Dialog Modal (Admin Only) */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="sm" fullWidth sx={{ '& .MuiDialog-paper': { borderRadius: 3 } }}>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 700 }}>
          {modalMode === 'add' ? 'Register New Supplier Vendor' : 'Update Supplier Specifications'}
          <IconButton size="small" onClick={() => setOpenModal(false)}>
            <Close />
          </IconButton>
        </DialogTitle>
        <Divider />
        <Box component="form" onSubmit={handleFormSubmit} noValidate>
          <DialogContent sx={{ p: 3 }}>
            <Grid container spacing={2.5}>
              <Grid item xs={12}>
                <TextField
                  required
                  fullWidth
                  label="Vendor Company Name"
                  value={vendorName}
                  onChange={(e) => setVendorName(e.target.value)}
                  error={!!formErrors.vendorName}
                  helperText={formErrors.vendorName}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <Storefront sx={{ color: 'text.secondary', fontSize: 20 }} />
                        </InputAdornment>
                      )
                    }
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Contact Staff Person"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <Person sx={{ color: 'text.secondary', fontSize: 20 }} />
                        </InputAdornment>
                      )
                    }
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Contact Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <Phone sx={{ color: 'text.secondary', fontSize: 20 }} />
                        </InputAdornment>
                      )
                    }
                  }}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Vendor Email Address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={!!formErrors.email}
                  helperText={formErrors.email}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <Email sx={{ color: 'text.secondary', fontSize: 20 }} />
                        </InputAdornment>
                      )
                    }
                  }}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Corporate Street Address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1 }}>
                          <LocationOn sx={{ color: 'text.secondary', fontSize: 20 }} />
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
              {modalMode === 'add' ? 'Confirm Registration' : 'Save Changes'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Delete Confirmation Dialog Modal */}
      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)} sx={{ '& .MuiDialog-paper': { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>Confirm Deletion</DialogTitle>
        <DialogContent sx={{ minWidth: 320 }}>
          <Typography variant="body2" color="text.primary" sx={{ mb: 1.5 }}>
            Are you absolutely sure you want to delete supplier <strong>"{vendorToDelete?.vendor_name}"</strong>?
          </Typography>
          <Alert severity="warning" sx={{ borderRadius: 2 }}>
            Deleting this supplier will cascade delete all linked purchase logs from history. This action is irreversible.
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

      {/* Slide-out Sidebar Drawer for Vendor Purchase History */}
      <Drawer
        anchor="right"
        open={openHistoryDrawer}
        onClose={() => setOpenHistoryDrawer(false)}
        sx={{ '& .MuiDrawer-paper': { width: { xs: '100%', sm: 600 }, p: 3 } }}
      >
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          
          {/* Drawer Header */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{ p: 1, bgcolor: 'secondary.lighter', color: 'secondary.main', borderRadius: 2 }}>
                <ReceiptLong />
              </Box>
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 800, fontSize: '1.25rem' }}>
                  Supplier Transaction Ledger
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {historyVendor?.vendor_name}
                </Typography>
              </Box>
            </Box>
            <IconButton size="small" onClick={() => setOpenHistoryDrawer(false)}>
              <Close />
            </IconButton>
          </Box>

          <Divider sx={{ mb: 3 }} />

          {/* Supplier details block */}
          <Box sx={{ p: 2.5, bgcolor: 'action.hover', borderRadius: 3, mb: 4 }}>
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 1.5 }}>Supplier Directory Contact</Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary" display="block">CONTACT STAFF</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{historyVendor?.contact_person || '—'}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary" display="block">PHONE NUMBER</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{historyVendor?.phone || '—'}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary" display="block">EMAIL ADDRESS</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{historyVendor?.email || '—'}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary" display="block">STREET ADDRESS</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{historyVendor?.address || '—'}</Typography>
              </Grid>
            </Grid>
          </Box>

          {/* Sub-table Transactions timeline list */}
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>Purchased Transactions History</Typography>
          
          <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
            {historyLoading ? (
              <Box sx={{ py: 4, display: 'flex', justifyContent: 'center' }}><Skeleton width="100%" height={100} sx={{ borderRadius: 2 }} /></Box>
            ) : vendorPurchases.length === 0 ? (
              <Typography color="text.secondary" align="center" sx={{ py: 6 }}>
                No active purchase logs associated with this vendor.
              </Typography>
            ) : (
              <TableContainer component={Paper} elevation={0} sx={{ border: (theme) => `1px solid ${theme.palette.divider}`, borderRadius: 2 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Product Name</TableCell>
                      <TableCell>Quantity</TableCell>
                      <TableCell>Unit Price</TableCell>
                      <TableCell>Total Price</TableCell>
                      <TableCell>Date</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {vendorPurchases.map((purchase) => (
                      <TableRow key={purchase.id}>
                        <TableCell sx={{ fontWeight: 600 }}>{purchase.product_name}</TableCell>
                        <TableCell>{purchase.quantity}</TableCell>
                        <TableCell>${parseFloat(purchase.unit_price).toFixed(2)}</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>${parseFloat(purchase.total_price).toFixed(2)}</TableCell>
                        <TableCell sx={{ whiteSpace: 'nowrap' }}>
                          {new Date(purchase.purchase_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        </Box>
      </Drawer>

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

export default Vendors;
