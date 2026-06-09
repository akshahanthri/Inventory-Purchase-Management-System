import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api';
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Box,
  InputBase,
  Badge,
  Menu,
  MenuItem,
  Divider,
  ListItemIcon,
  Avatar,
  Tooltip,
  Paper,
  List,
  ListItemText,
  ListItemButton,
  Chip
} from '@mui/material';
import {
  Menu as MenuIcon,
  Search,
  NotificationsNone,
  LightModeOutlined,
  DarkModeOutlined,
  Logout,
  Settings,
  PersonOutlined,
  KeyboardArrowDown,
  ReceiptLong,
  Storefront
} from '@mui/icons-material';

const TopBar = ({ handleDrawerToggle, mode, toggleTheme }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Anchors for Dropdown Menus
  const [profileAnchor, setProfileAnchor] = useState(null);
  const [notifyAnchor, setNotifyAnchor] = useState(null);

  // Search Engine States
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [rawPurchases, setRawPurchases] = useState([]);
  const [rawVendors, setRawVendors] = useState([]);
  const [filteredPurchases, setFilteredPurchases] = useState([]);
  const [filteredVendors, setFilteredVendors] = useState([]);
  const searchRef = useRef(null);

  // Fetch index data once on focus to power live search
  const handleSearchFocus = async () => {
    try {
      const [purchasesRes, vendorsRes] = await Promise.all([
        api.get('/purchases').catch(() => ({ data: { purchases: [] } })),
        api.get('/vendors').catch(() => ({ data: { vendors: [] } }))
      ]);
      
      if (purchasesRes.data.success) {
        setRawPurchases(purchasesRes.data.purchases);
      }
      if (vendorsRes.data.success) {
        setRawVendors(vendorsRes.data.vendors);
      }
      setShowSearchResults(true);
    } catch (err) {
      console.warn('Global search initialization failed:', err.message);
    }
  };

  // Perform client-side fuzzy filter as the user types
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredPurchases([]);
      setFilteredVendors([]);
      return;
    }

    const query = searchQuery.toLowerCase().trim();

    const matchesP = rawPurchases.filter(p =>
      p.product_name.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query)
    ).slice(0, 3); // Top 3 matches

    const matchesV = rawVendors.filter(v =>
      v.vendor_name.toLowerCase().includes(query) ||
      v.contact_person.toLowerCase().includes(query)
    ).slice(0, 3); // Top 3 matches

    setFilteredPurchases(matchesP);
    setFilteredVendors(matchesV);
  }, [searchQuery, rawPurchases, rawVendors]);

  // Click outside search results to close dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearchResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchResultClick = (type, keyword) => {
    setShowSearchResults(false);
    setSearchQuery('');
    
    if (type === 'purchase') {
      navigate('/purchases', { state: { filterKeyword: keyword } });
    } else if (type === 'vendor') {
      navigate('/vendors', { state: { filterKeyword: keyword } });
    }
  };

  // Dynamic Title Generator based on active routing path
  const getPageTitle = () => {
    switch (location.pathname) {
      case '/':
      case '/dashboard':
        return 'Executive Dashboard';
      case '/purchases':
        return 'Purchase Registers';
      case '/vendors':
        return 'Vendor Registers';
      case '/reports':
        return 'Analytics & Reporting';
      case '/audit-logs':
        return 'Audit Compliance Logs';
      case '/settings':
        return 'System Settings';
      default:
        return 'Veloce Inventory';
    }
  };

  // Notification Dummy Stream
  const dummyNotifications = [
    { id: 1, title: 'Low Inventory Alert', body: 'Standard Printer Cartridges drops below reorder point (15 units left).', time: '10 mins ago' },
    { id: 2, title: 'New Vendor Verified', body: 'Nexus Hardware Ltd verified by purchasing department.', time: '2 hours ago' },
    { id: 3, title: 'Bulk Purchase Authorized', body: 'Admin User approved $10,500.00 purchase of Server Rack UPS.', time: '5 hours ago' }
  ];

  const handleProfileOpen = (e) => setProfileAnchor(e.currentTarget);
  const handleProfileClose = () => setProfileAnchor(null);

  const handleNotifyOpen = (e) => setNotifyAnchor(e.currentTarget);
  const handleNotifyClose = () => setNotifyAnchor(null);

  return (
    <AppBar position="sticky" sx={{ width: '100%' }}>
      <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, sm: 3 } }}>
        
        {/* Left Side: Mobile Toggle & Page Title */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 1, display: { lg: 'none' }, color: 'text.primary' }}
          >
            <MenuIcon />
          </IconButton>
          
          <Typography
            variant="h4"
            noWrap
            component="h1"
            sx={{
              fontWeight: 700,
              fontSize: { xs: '1.15rem', sm: '1.4rem' },
              color: 'text.primary',
              letterSpacing: '-0.02em'
            }}
          >
            {getPageTitle()}
          </Typography>
        </Box>

        {/* Center: Global Search Bar Refactored for live query matches */}
        <Box ref={searchRef} sx={{ position: 'relative', display: { xs: 'none', md: 'block' } }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
              borderRadius: '20px',
              px: 2,
              py: 0.5,
              width: 320,
              border: (theme) => 
                theme.palette.mode === 'dark' 
                  ? '1px solid rgba(255, 255, 255, 0.08)' 
                  : '1px solid rgba(0, 0, 0, 0.05)',
              '&:focus-within': {
                borderColor: 'primary.main',
                bgcolor: 'background.paper',
                boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
              },
              transition: 'all 0.2s ease-in-out'
            }}
          >
            <Search sx={{ color: 'text.secondary', mr: 1, fontSize: 20 }} />
            <InputBase
              placeholder="Search products, suppliers..."
              fullWidth
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={handleSearchFocus}
              inputProps={{ 'aria-label': 'search' }}
              sx={{ fontSize: '0.85rem', color: 'text.primary' }}
            />
          </Box>

          {/* Floating Dropdown Search Result Card */}
          {showSearchResults && searchQuery.trim() && (
            <Paper
              elevation={4}
              sx={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                mt: 1,
                maxHeight: 400,
                overflowY: 'auto',
                zIndex: 9999,
                borderRadius: 3,
                border: (theme) => theme.palette.mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.05)',
                p: 1
              }}
            >
              {filteredPurchases.length === 0 && filteredVendors.length === 0 ? (
                <Box sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    No matching records found.
                  </Typography>
                </Box>
              ) : (
                <List sx={{ p: 0 }}>
                  {/* Purchases segment */}
                  {filteredPurchases.length > 0 && (
                    <>
                      <Box sx={{ px: 1.5, py: 0.5, bgcolor: 'action.hover', borderRadius: 1.5, mb: 0.5 }}>
                        <Typography variant="caption" sx={{ fontWeight: 700, color: 'primary.main' }}>MATCHING PURCHASES</Typography>
                      </Box>
                      {filteredPurchases.map(p => (
                        <ListItemButton
                          key={`p-${p.id}`}
                          onClick={() => handleSearchResultClick('purchase', p.product_name)}
                          sx={{ borderRadius: 2, py: 0.8 }}
                        >
                          <ListItemIcon sx={{ minWidth: 32, color: 'text.secondary' }}>
                            <ReceiptLong sx={{ fontSize: 18 }} />
                          </ListItemIcon>
                          <ListItemText
                            primary={p.product_name}
                            secondary={`${p.category} • Total: $${parseFloat(p.total_price).toLocaleString()}`}
                            slotProps={{
                              primary: { sx: { fontSize: '0.85rem', fontWeight: 600 } },
                              secondary: { sx: { fontSize: '0.72rem' } }
                            }}
                          />
                        </ListItemButton>
                      ))}
                    </>
                  )}

                  {filteredPurchases.length > 0 && filteredVendors.length > 0 && <Divider sx={{ my: 1 }} />}

                  {/* Vendors segment */}
                  {filteredVendors.length > 0 && (
                    <>
                      <Box sx={{ px: 1.5, py: 0.5, bgcolor: 'action.hover', borderRadius: 1.5, mb: 0.5 }}>
                        <Typography variant="caption" sx={{ fontWeight: 700, color: 'secondary.main' }}>MATCHING SUPPLIERS</Typography>
                      </Box>
                      {filteredVendors.map(v => (
                        <ListItemButton
                          key={`v-${v.id}`}
                          onClick={() => handleSearchResultClick('vendor', v.vendor_name)}
                          sx={{ borderRadius: 2, py: 0.8 }}
                        >
                          <ListItemIcon sx={{ minWidth: 32, color: 'text.secondary' }}>
                            <Storefront sx={{ fontSize: 18 }} />
                          </ListItemIcon>
                          <ListItemText
                            primary={v.vendor_name}
                            secondary={`Contact: ${v.contact_person || 'N/A'}`}
                            slotProps={{
                              primary: { sx: { fontSize: '0.85rem', fontWeight: 600 } },
                              secondary: { sx: { fontSize: '0.72rem' } }
                            }}
                          />
                        </ListItemButton>
                      ))}
                    </>
                  )}
                </List>
              )}
            </Paper>
          )}
        </Box>

        {/* Right Side: Quick Toggles & Profile Avatar */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1.5 } }}>
          
          {/* Theme Switcher Toggle */}
          <Tooltip title={mode === 'dark' ? 'Activate Light Mode' : 'Activate Dark Mode'} arrow>
            <IconButton onClick={toggleTheme} color="inherit" sx={{ color: 'text.secondary' }}>
              {mode === 'dark' ? <LightModeOutlined /> : <DarkModeOutlined />}
            </IconButton>
          </Tooltip>

          {/* Notifications Notification Badge Menu */}
          <Tooltip title="View System Notifications" arrow>
            <IconButton onClick={handleNotifyOpen} color="inherit" sx={{ color: 'text.secondary' }}>
              <Badge badgeContent={dummyNotifications.length} color="error">
                <NotificationsNone />
              </Badge>
            </IconButton>
          </Tooltip>

          {/* Notifications Dropdown Context */}
          <Menu
            anchorEl={notifyAnchor}
            open={Boolean(notifyAnchor)}
            onClose={handleNotifyClose}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            slotProps={{
              paper: {
                sx: {
                  width: 320,
                  mt: 1.5,
                  borderRadius: 3,
                  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                  p: 1
                }
              }
            }}
          >
            <Box sx={{ px: 2, py: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>Notifications</Typography>
              <Chip label={`${dummyNotifications.length} New`} size="small" color="primary" sx={{ height: 20, fontSize: '0.65rem' }} />
            </Box>
            <Divider sx={{ my: 1 }} />
            {dummyNotifications.map((notif) => (
              <MenuItem key={notif.id} onClick={handleNotifyClose} sx={{ py: 1.2, borderRadius: 2, flexDirection: 'column', alignItems: 'flex-start', whiteSpace: 'normal' }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                  {notif.title}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.2 }}>
                  {notif.body}
                </Typography>
                <Typography variant="caption" color="primary.main" sx={{ display: 'block', mt: 0.5, fontSize: '0.68rem', fontWeight: 600 }}>
                  {notif.time}
                </Typography>
              </MenuItem>
            ))}
          </Menu>

          {/* Profile Controls Dropdown Button */}
          {user && (
            <Box
              onClick={handleProfileOpen}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                cursor: 'pointer',
                p: 0.5,
                borderRadius: '24px',
                '&:hover': {
                  bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)'
                },
                transition: 'all 0.2s'
              }}
            >
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  bgcolor: user.role === 'Admin' ? 'primary.main' : 'secondary.main',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  textTransform: 'uppercase'
                }}
              >
                {user.name.charAt(0)}
              </Avatar>
              <Box sx={{ display: { xs: 'none', sm: 'block' }, textAlign: 'left' }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', lineHeight: 1.1 }}>
                  {user.name}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                  {user.role}
                </Typography>
              </Box>
              <KeyboardArrowDown sx={{ fontSize: 16, color: 'text.secondary', display: { xs: 'none', sm: 'block' } }} />
            </Box>
          )}

          {/* Profile Dropdown Menu */}
          <Menu
            anchorEl={profileAnchor}
            open={Boolean(profileAnchor)}
            onClose={handleProfileClose}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            slotProps={{
              paper: {
                sx: {
                  width: 220,
                  mt: 1.5,
                  borderRadius: 3,
                  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                  p: 1
                }
              }
            }}
          >
            <MenuItem onClick={() => { handleProfileClose(); navigate('/settings'); }} sx={{ py: 1, borderRadius: 2 }}>
              <ListItemIcon sx={{ color: 'text.secondary' }}>
                <PersonOutlined fontSize="small" />
              </ListItemIcon>
              My Profile
            </MenuItem>
            <MenuItem onClick={() => { handleProfileClose(); navigate('/settings'); }} sx={{ py: 1, borderRadius: 2 }}>
              <ListItemIcon sx={{ color: 'text.secondary' }}>
                <Settings fontSize="small" />
              </ListItemIcon>
              Preferences
            </MenuItem>
            <Divider sx={{ my: 1 }} />
            <MenuItem onClick={() => { handleProfileClose(); logout(); }} sx={{ py: 1, borderRadius: 2, color: 'error.main' }}>
              <ListItemIcon sx={{ color: 'error.main' }}>
                <Logout fontSize="small" />
              </ListItemIcon>
              Sign Out
            </MenuItem>
          </Menu>

        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default TopBar;
