import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Divider,
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Chip,
  Alert
} from '@mui/material';
import {
  Person,
  Security,
  AdminPanelSettings,
  InfoOutlined,
  CalendarMonth
} from '@mui/icons-material';

const Settings = () => {
  const { user } = useAuth();

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Box sx={{ width: '100%' }}>
      {/* Page Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h2" sx={{ fontWeight: 800, mb: 0.5, color: 'text.primary' }}>
          System Settings
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Manage user profiles, secure credentials, and review corporate authorization matrices.
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Left Side: Profile Summary Card */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%', boxShadow: (theme) => theme.palette.mode === 'dark' ? '0 4px 20px rgba(0,0,0,0.4)' : '0 4px 20px rgba(0,0,0,0.03)' }}>
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5, mb: 4 }}>
                <Avatar
                  sx={{
                    width: 72,
                    height: 72,
                    bgcolor: user?.role === 'Admin' ? 'primary.main' : 'secondary.main',
                    fontSize: '2rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    boxShadow: '0 4px 12px rgba(15, 76, 129, 0.2)'
                  }}
                >
                  {user?.name?.charAt(0) || 'U'}
                </Avatar>
                <Box>
                  <Typography variant="h3" sx={{ fontWeight: 800, fontSize: '1.4rem', mb: 0.5 }}>
                    {user?.name || 'User Profile'}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      {user?.email || 'N/A'}
                    </Typography>
                    <Chip
                      label={user?.role || 'User'}
                      size="small"
                      color={user?.role === 'Admin' ? 'primary' : 'default'}
                      sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700 }}
                    />
                  </Box>
                </Box>
              </Box>

              <Typography variant="h5" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Person sx={{ fontSize: 20, color: 'text.secondary' }} />
                Account Directory Details
              </Typography>
              <Divider sx={{ mb: 2 }} />

              <Table size="small" sx={{ mb: 2 }}>
                <TableBody>
                  <TableRow sx={{ '& td': { border: 'none', py: 1.5 } }}>
                    <TableCell sx={{ fontWeight: 600, color: 'text.secondary', pl: 0, width: '40%' }}>Full Legal Name</TableCell>
                    <TableCell sx={{ color: 'text.primary' }}>{user?.name}</TableCell>
                  </TableRow>
                  <TableRow sx={{ '& td': { border: 'none', py: 1.5 } }}>
                    <TableCell sx={{ fontWeight: 600, color: 'text.secondary', pl: 0 }}>Registered Email</TableCell>
                    <TableCell sx={{ color: 'text.primary' }}>{user?.email}</TableCell>
                  </TableRow>
                  <TableRow sx={{ '& td': { border: 'none', py: 1.5 } }}>
                    <TableCell sx={{ fontWeight: 600, color: 'text.secondary', pl: 0 }}>Security Authorization</TableCell>
                    <TableCell>
                      <Chip 
                        label={`${user?.role} Access`} 
                        color={user?.role === 'Admin' ? 'primary' : 'default'} 
                        size="small"
                        sx={{ fontWeight: 600 }}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow sx={{ '& td': { border: 'none', py: 1.5 } }}>
                    <TableCell sx={{ fontWeight: 600, color: 'text.secondary', pl: 0, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <CalendarMonth sx={{ fontSize: 16 }} />
                      Registered Since
                    </TableCell>
                    <TableCell sx={{ color: 'text.primary' }}>{formatDate(user?.created_at || '2026-06-01')}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Grid>

        {/* Right Side: Security Authorization Grid */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%', boxShadow: (theme) => theme.palette.mode === 'dark' ? '0 4px 20px rgba(0,0,0,0.4)' : '0 4px 20px rgba(0,0,0,0.03)' }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h5" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Security sx={{ fontSize: 20, color: 'text.secondary' }} />
                Role-Based Authorization Policies
              </Typography>
              <Divider sx={{ mb: 3 }} />

              <Alert severity="info" icon={<InfoOutlined />} sx={{ mb: 4, borderRadius: 2.5 }}>
                Roles protect financial operations and audit log visibility, matching standard ERP matrices like Odoo and NetSuite.
              </Alert>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                {/* Admin specifications */}
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                  <Avatar sx={{ bgcolor: 'rgba(15, 76, 129, 0.08)', color: 'primary.main', borderRadius: 2 }}>
                    <AdminPanelSettings />
                  </Avatar>
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                      Admin Role: Full CRUD Operations
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.4 }}>
                      Authorized to add, modify, and delete transactions, registers, and vendor agreements. Full access to administrative compliance audit logs and analytics reporting.
                    </Typography>
                  </Box>
                </Box>

                {/* User specifications */}
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                  <Avatar sx={{ bgcolor: 'rgba(100, 116, 139, 0.08)', color: 'text.secondary', borderRadius: 2 }}>
                    <Person />
                  </Avatar>
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                      User Role: Read-Only Operations
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.4 }}>
                      Authorized to browse purchases register directories, vendor profiles, and dashboards. Prevented from creating, editing, or deleting database transactions. Form submission buttons are hidden or locked.
                    </Typography>
                  </Box>
                </Box>
              </Box>

              <Box sx={{ mt: 4, p: 2, bgcolor: 'action.hover', borderRadius: 2.5, border: (theme) => `1px dashed ${theme.palette.divider}`, textAlign: 'center' }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Active Operator Status: {user?.role === 'Admin' ? '🔴 Unrestricted Edit Access' : '🟢 Restricted Browsing Access'}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Settings;
