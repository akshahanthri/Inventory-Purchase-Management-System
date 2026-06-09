import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  IconButton,
  Button,
  Avatar,
  Divider,
  Alert,
  Skeleton,
  Tooltip as MuiTooltip
} from '@mui/material';
import {
  TrendingUp,
  Storefront,
  ShoppingCart,
  AttachMoney,
  AddShoppingCart,
  GroupAdd,
  Assessment,
  ArrowForward,
  History,
  InfoOutlined
} from '@mui/icons-material';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip as ChartTooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar
} from 'recharts';

// Premium Color Palettes for Enterprise Charts
const PIE_COLORS = ['#0f4c81', '#06b6d4', '#f59e0b', '#10b981', '#8b5cf6'];
const BAR_COLORS = ['#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'];

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setErrorMsg('');
        const res = await api.get('/dashboard/stats');
        if (res.data.success) {
          setData(res.data.data);
        }
      } catch (error) {
        console.error('Failed to load dashboard metrics:', error);
        setErrorMsg(error.response?.data?.message || 'Database connection error. Ensure backend server is running and seeded.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  // Format currency values consistently
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(val);
  };

  // Format date formats nicely
  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (errorMsg) {
    return (
      <Box sx={{ mt: 2 }}>
        <Alert severity="error" sx={{ borderRadius: 3, p: 2 }}>
          <Typography variant="body1" sx={{ fontWeight: 600, mb: 1 }}>Dashboard Sync Failure</Typography>
          {errorMsg}
          <Box sx={{ mt: 2 }}>
            <Button variant="outlined" color="error" size="small" onClick={() => window.location.reload()}>
              Retry Connection
            </Button>
          </Box>
        </Alert>
      </Box>
    );
  }

  // Dashboard Loader Skeleton Structure
  if (loading || !data) {
    return (
      <Box sx={{ width: '100%' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Skeleton variant="text" width={280} height={40} />
          <Skeleton variant="rectangular" width={140} height={36} sx={{ borderRadius: 2 }} />
        </Box>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {[1, 2, 3, 4].map((i) => (
            <Grid item xs={12} sm={6} md={3} key={i}>
              <Skeleton variant="rectangular" height={130} sx={{ borderRadius: 3 }} />
            </Grid>
          ))}
        </Grid>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={8}>
            <Skeleton variant="rectangular" height={350} sx={{ borderRadius: 3 }} />
          </Grid>
          <Grid item xs={12} md={4}>
            <Skeleton variant="rectangular" height={350} sx={{ borderRadius: 3 }} />
          </Grid>
        </Grid>
      </Box>
    );
  }

  const { kpis, charts, recentPurchases, recentActivity } = data;

  // KPI cards metadata map
  const kpiCards = [
    {
      title: 'Total Purchased Spend',
      value: formatCurrency(kpis.totalSpend),
      icon: <AttachMoney sx={{ fontSize: 28 }} />,
      color: '#0f4c81',
      bgColor: 'rgba(15, 76, 129, 0.08)',
      detail: 'Cumulative corporate expenditure'
    },
    {
      title: 'Products Purchased',
      value: `${kpis.totalItems.toLocaleString()} units`,
      icon: <ShoppingCart sx={{ fontSize: 26 }} />,
      color: '#06b6d4',
      bgColor: 'rgba(6, 182, 212, 0.08)',
      detail: 'Volume in storage inventory'
    },
    {
      title: 'Registered Suppliers',
      value: `${kpis.vendorCount} vendors`,
      icon: <Storefront sx={{ fontSize: 26 }} />,
      color: '#f59e0b',
      bgColor: 'rgba(245, 158, 11, 0.08)',
      detail: 'Approved corporate logistics partners'
    },
    {
      title: 'Current Month Volume',
      value: formatCurrency(kpis.monthlySpend),
      icon: <TrendingUp sx={{ fontSize: 26 }} />,
      color: '#10b981',
      bgColor: 'rgba(16, 185, 129, 0.08)',
      detail: 'Expenditure since calendar start'
    }
  ];

  return (
    <Box sx={{ width: '100%' }}>
      
      {/* Header and Quick action links */}
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2, mb: 4 }}>
        <Box>
          <Typography variant="h2" sx={{ fontWeight: 800, mb: 0.5, color: 'text.primary' }}>
            Executive Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Financial analytics, vendor indices, and transaction auditing pipelines.
          </Typography>
        </Box>
        
        {/* Quick Operations panel */}
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddShoppingCart />}
            onClick={() => navigate('/purchases')}
            sx={{ borderRadius: 2 }}
          >
            Add Purchase
          </Button>
          <Button
            variant="outlined"
            startIcon={<GroupAdd />}
            onClick={() => navigate('/vendors')}
            sx={{ borderRadius: 2 }}
          >
            Add Vendor
          </Button>
          <Button
            variant="outlined"
            startIcon={<Assessment />}
            onClick={() => navigate('/reports')}
            sx={{ borderRadius: 2 }}
          >
            Reports
          </Button>
        </Box>
      </Box>

      {/* KPI Cards Grids */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {kpiCards.map((kpi, idx) => (
          <Grid item xs={12} sm={6} md={3} key={idx}>
            <Card
              sx={{
                height: '100%',
                bgcolor: 'background.paper',
                borderLeft: `5px solid ${kpi.color}`,
                boxShadow: (theme) => theme.palette.mode === 'dark' ? '0 4px 20px rgba(0,0,0,0.4)' : '0 4px 20px rgba(0,0,0,0.03)'
              }}
            >
              <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 600, fontSize: '0.85rem' }}>
                    {kpi.title}
                  </Typography>
                  <Avatar
                    sx={{
                      bgcolor: kpi.bgColor,
                      color: kpi.color,
                      width: 44,
                      height: 44,
                      borderRadius: 2
                    }}
                  >
                    {kpi.icon}
                  </Avatar>
                </Box>
                
                <Typography variant="h3" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.03em', fontSize: '1.65rem' }}>
                  {kpi.value}
                </Typography>
                
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <InfoOutlined sx={{ fontSize: 13, color: 'text.secondary' }} />
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.72rem' }}>
                    {kpi.detail}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Primary Analytics Charts */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Left Side: Line Chart - Monthly Purchase Trend */}
        <Grid item xs={12} md={8}>
          <Card sx={{ height: 380 }}>
            <CardContent sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" sx={{ fontWeight: 700, fontSize: '1.1rem' }}>
                  Monthly Purchase Spends
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                  12-Month Rolling Ledger
                </Typography>
              </Box>
              <Box sx={{ flexGrow: 1, width: '100%', height: 260 }}>
                {charts.monthlyTrend.length === 0 ? (
                  <Box sx={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
                    <Typography color="text.secondary">No temporal transactions data available.</Typography>
                  </Box>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={charts.monthlyTrend} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.12)" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v.toLocaleString()}`} />
                      <ChartTooltip
                        formatter={(val) => [formatCurrency(val), 'Expenditure']}
                        contentStyle={{
                          backgroundColor: '#1e293b',
                          borderRadius: '8px',
                          border: 'none',
                          color: '#ffffff',
                          fontSize: '0.8rem'
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="amount"
                        stroke="#3b82f6"
                        strokeWidth={3}
                        activeDot={{ r: 6 }}
                        dot={{ r: 4, strokeWidth: 2 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Right Side: Pie Chart - Vendor Share Distribution */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: 380 }}>
            <CardContent sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
              <Typography variant="h4" sx={{ fontWeight: 700, fontSize: '1.1rem', mb: 2 }}>
                Supplier Share Distribution
              </Typography>
              <Box sx={{ flexGrow: 1, width: '100%', height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {charts.vendorDistribution.length === 0 ? (
                  <Typography color="text.secondary">No supplier data available.</Typography>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={charts.vendorDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {charts.vendorDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <ChartTooltip formatter={(val) => [formatCurrency(val), 'Volume Share']} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </Box>
              {/* Custom micro-legend listing */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8, overflow: 'hidden' }}>
                {charts.vendorDistribution.slice(0, 3).map((v, i) => (
                  <Box key={i} sx={{ display: 'flex', justify: 'space-between', alignItems: 'center', width: '100%' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                      <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: PIE_COLORS[i % PIE_COLORS.length], flexShrink: 0 }} />
                      <Typography variant="caption" sx={{ fontWeight: 600, noWrap: true, textOverflow: 'ellipsis', overflow: 'hidden' }}>
                        {v.name}
                      </Typography>
                    </Box>
                    <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto', fontWeight: 700 }}>
                      {formatCurrency(v.value)}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Grid: Bar Chart - Category Expenditures */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12}>
          <Card sx={{ height: 300 }}>
            <CardContent sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
              <Typography variant="h4" sx={{ fontWeight: 700, fontSize: '1.1rem', mb: 3 }}>
                Category Purchases Distribution
              </Typography>
              <Box sx={{ flexGrow: 1, width: '100%', height: 180 }}>
                {charts.categoryDistribution.length === 0 ? (
                  <Box sx={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
                    <Typography color="text.secondary">No category data recorded.</Typography>
                  </Box>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={charts.categoryDistribution}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.12)" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v.toLocaleString()}`} />
                      <ChartTooltip
                        formatter={(val) => [formatCurrency(val), 'Expenses']}
                        contentStyle={{
                          backgroundColor: '#1e293b',
                          borderRadius: '8px',
                          border: 'none',
                          color: '#ffffff',
                          fontSize: '0.8rem'
                        }}
                      />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={40}>
                        {charts.categoryDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Grid: Recent Purchases and Live Operations Audit Timeline */}
      <Grid container spacing={3}>
        {/* Left Side: Recent Purchases */}
        <Grid item xs={12} md={6}>
          <Card sx={{ minHeight: 400 }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3.5 }}>
                <Typography variant="h4" sx={{ fontWeight: 700, fontSize: '1.1rem' }}>
                  Recent Purchases
                </Typography>
                <Button
                  size="small"
                  endIcon={<ArrowForward />}
                  onClick={() => navigate('/purchases')}
                  sx={{ fontWeight: 600, fontSize: '0.78rem' }}
                >
                  View Registry
                </Button>
              </Box>
              
              {recentPurchases.length === 0 ? (
                <Typography color="text.secondary" align="center" sx={{ py: 6 }}>
                  No purchases recorded in the ledger yet.
                </Typography>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                  {recentPurchases.map((p, idx) => (
                    <Box key={p.id}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', noWrap: true, textOverflow: 'ellipsis', overflow: 'hidden' }}>
                            {p.product_name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {p.category} • Supplier: {p.vendor_name || 'N/A'}
                          </Typography>
                        </Box>
                        <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                          <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                            {formatCurrency(p.total_price)}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                            {formatDate(p.purchase_date)}
                          </Typography>
                        </Box>
                      </Box>
                      {idx < recentPurchases.length - 1 && <Divider sx={{ mt: 1.8 }} />}
                    </Box>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Right Side: Live System Operations Feed */}
        <Grid item xs={12} md={6}>
          <Card sx={{ minHeight: 400 }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <History sx={{ color: 'text.secondary', fontSize: 20 }} />
                  <Typography variant="h4" sx={{ fontWeight: 700, fontSize: '1.1rem' }}>
                    Live Operations Log
                  </Typography>
                </Box>
                <Button
                  size="small"
                  endIcon={<ArrowForward />}
                  onClick={() => navigate('/audit-logs')}
                  sx={{ fontWeight: 600, fontSize: '0.78rem' }}
                >
                  View Audit Ledger
                </Button>
              </Box>

              {recentActivity.length === 0 ? (
                <Typography color="text.secondary" align="center" sx={{ py: 6 }}>
                  No system logs available.
                </Typography>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.2 }}>
                  {recentActivity.map((log, idx) => (
                    <Box key={log.id} sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
                      {/* Interactive operation state markers */}
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          bgcolor: 
                            log.action.includes('Authorized') || log.action.includes('Registered')
                              ? 'success.main'
                              : log.action.includes('Deleted') || log.action.includes('Revoked')
                                ? 'error.main'
                                : 'primary.main',
                          mt: 0.8,
                          flexShrink: 0
                        }}
                      />
                      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                          {log.action}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.2 }}>
                          {log.description}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'primary.main', fontSize: '0.68rem', fontWeight: 600 }}>
                          By: {log.user_name || 'System Operator'} • {new Date(log.timestamp).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
    </Box>
  );
};

export default Dashboard;
