import React, { useState, useEffect } from 'react';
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
  TablePagination,
  InputBase,
  Chip,
  Skeleton,
  Alert
} from '@mui/material';
import {
  Security,
  Search,
  History,
  PersonOutlined,
  AdminPanelSettings
} from '@mui/icons-material';

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Search & Pagination States
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await api.get('/audit-logs');
      if (res.data.success) {
        setLogs(res.data.logs);
      }
    } catch (error) {
      console.error('Failed to load audit logs:', error);
      setErrorMsg('Failed to sync administrative operational compliance histories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const formatTimestamp = (ts) => {
    return new Date(ts).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  };

  // Local fuzzy filter
  const filteredLogs = logs.filter(log =>
    log.action.toLowerCase().includes(searchText.toLowerCase()) ||
    (log.description && log.description.toLowerCase().includes(searchText.toLowerCase())) ||
    (log.user_name && log.user_name.toLowerCase().includes(searchText.toLowerCase())) ||
    (log.user_email && log.user_email.toLowerCase().includes(searchText.toLowerCase()))
  );

  // Paginated Slicing
  const paginatedLogs = filteredLogs.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <Box sx={{ width: '100%' }}>
      {/* Page Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h2" sx={{ fontWeight: 800, mb: 0.5, color: 'text.primary' }}>
          Audit Compliance Logs
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Track security operations, session authentications, vendor registries revisions, and purchase authorizations in chronological logs.
        </Typography>
      </Box>

      {/* Main Ledger Content */}
      <Card sx={{ boxShadow: (theme) => theme.palette.mode === 'dark' ? '0 4px 20px rgba(0,0,0,0.4)' : '0 4px 20px rgba(0,0,0,0.03)' }}>
        <CardContent sx={{ p: 0 }}>
          {/* Header Controls Panel */}
          <Box sx={{ p: 3, display: 'flex', justifyContent: 'flex-start', borderBottom: (theme) => `1px solid ${theme.palette.divider}` }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
                borderRadius: '10px',
                px: 2,
                py: 0.8,
                width: { xs: '100%', sm: 380 },
                border: (theme) => theme.palette.mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.05)',
              }}
            >
              <Search sx={{ color: 'text.secondary', mr: 1, fontSize: 20 }} />
              <InputBase
                placeholder="Search logs by action, keyword, actor..."
                fullWidth
                value={searchText}
                onChange={(e) => { setSearchText(e.target.value); setPage(0); }}
                sx={{ fontSize: '0.85rem' }}
              />
            </Box>
          </Box>

          {/* Logs Directory Table */}
          {errorMsg ? (
            <Alert severity="error" sx={{ m: 3 }}>{errorMsg}</Alert>
          ) : loading ? (
            <Box sx={{ p: 3 }}>
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} variant="rectangular" height={52} sx={{ mb: 1.5, borderRadius: 2 }} />
              ))}
            </Box>
          ) : filteredLogs.length === 0 ? (
            <Box sx={{ p: 6, textAlign: 'center' }}>
              <History sx={{ fontSize: 48, color: 'text.secondary', mb: 1.5, opacity: 0.5 }} />
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>No Logs Found</Typography>
              <Typography variant="body2" color="text.secondary">
                {searchText ? 'No system audit logs match your search filters.' : 'The operational compliance ledger is currently empty.'}
              </Typography>
            </Box>
          ) : (
            <Box>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Log ID</TableCell>
                      <TableCell>Action Category</TableCell>
                      <TableCell>Operation Description</TableCell>
                      <TableCell>Staff Operator</TableCell>
                      <TableCell>Operator Role</TableCell>
                      <TableCell>Chronology Timestamp</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginatedLogs.map((log) => (
                      <TableRow key={log.id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                        <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>
                          {`AL-${String(log.id).padStart(4, '0')}`}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={log.action}
                            size="small"
                            color={
                              log.action.includes('Authorized') || log.action.includes('Registered')
                                ? 'success'
                                : log.action.includes('Deleted') || log.action.includes('Revoked')
                                  ? 'error'
                                  : 'primary'
                            }
                            variant="outlined"
                            sx={{ fontWeight: 600, height: 22, fontSize: '0.72rem' }}
                          />
                        </TableCell>
                        <TableCell sx={{ color: 'text.primary', fontWeight: 500, maxWidth: 320 }}>
                          {log.description}
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {log.user_name || 'System Operator'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {log.user_email || '—'}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={log.user_role || 'System'}
                            size="small"
                            color={log.user_role === 'Admin' ? 'primary' : 'default'}
                            icon={log.user_role === 'Admin' ? <AdminPanelSettings sx={{ fontSize: 13 }} /> : <PersonOutlined sx={{ fontSize: 13 }} />}
                            sx={{ height: 20, fontSize: '0.68rem', fontWeight: 600 }}
                          />
                        </TableCell>
                        <TableCell sx={{ whiteSpace: 'nowrap', fontWeight: 500, color: 'text.secondary' }}>
                          {formatTimestamp(log.timestamp)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Table pagination controls */}
              <TablePagination
                rowsPerPageOptions={[10, 25, 50]}
                component="div"
                count={filteredLogs.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={(e, newPage) => setPage(newPage)}
                onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
              />
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default AuditLogs;
