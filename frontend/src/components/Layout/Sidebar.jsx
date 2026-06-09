import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
  Chip
} from '@mui/material';
import {
  DashboardOutlined,
  ReceiptLongOutlined,
  StorefrontOutlined,
  AnalyticsOutlined,
  SecurityOutlined,
  SettingsOutlined,
  LogoutOutlined,
  AssessmentOutlined
} from '@mui/icons-material';

const SIDEBAR_WIDTH = 260;

const Sidebar = ({ mobileOpen, handleDrawerToggle, drawerWidth = SIDEBAR_WIDTH }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { text: 'Dashboard', path: '/', icon: <DashboardOutlined /> },
    { text: 'Purchases', path: '/purchases', icon: <ReceiptLongOutlined /> },
    { text: 'Vendors', path: '/vendors', icon: <StorefrontOutlined /> },
    { text: 'Reports', path: '/reports', icon: <AnalyticsOutlined /> },
    { text: 'Audit Logs', path: '/audit-logs', icon: <SecurityOutlined /> },
    { text: 'Settings', path: '/settings', icon: <SettingsOutlined /> },
  ];

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.paper' }}>
      {/* Brand Header */}
      <Box 
        sx={{ 
          p: 3, 
          display: 'flex', 
          alignItems: 'center', 
          gap: 1.5,
          borderBottom: (theme) => `1px solid ${theme.palette.divider}`
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 38,
            height: 38,
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #0f4c81 0%, #06b6d4 100%)',
            color: '#ffffff',
            boxShadow: '0 4px 8px rgba(6, 182, 212, 0.2)',
          }}
        >
          <AssessmentOutlined sx={{ fontSize: 22 }} />
        </Box>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800, color: 'primary.main', tracking: '-0.025em', lineHeight: 1.1 }}>
            Veloce
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, fontSize: '0.68rem', letterSpacing: '0.05em' }}>
            INVENTORY SAAS
          </Typography>
        </Box>
      </Box>

      {/* Navigation List */}
      <Box sx={{ flex: 1, px: 2, py: 3, overflowY: 'auto' }}>
        <List sx={{ p: 0, display: 'flex', flexDirection: 'column', gap: 0.8 }}>
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            
            return (
              <ListItem key={item.text} disablePadding>
                <ListItemButton
                  onClick={() => {
                    navigate(item.path);
                    if (mobileOpen) handleDrawerToggle();
                  }}
                  sx={{
                    borderRadius: 2,
                    py: 1.2,
                    px: 2,
                    bgcolor: isActive ? 'primary.main' : 'transparent',
                    color: isActive ? 'primary.contrastText' : 'text.primary',
                    '&:hover': {
                      bgcolor: isActive ? 'primary.main' : 'action.hover',
                      transform: 'translateX(4px)',
                    },
                    transition: 'all 0.2s ease-in-out',
                  }}
                >
                  <ListItemIcon 
                    sx={{ 
                      color: isActive ? 'primary.contrastText' : 'text.secondary',
                      minWidth: 40,
                      '& svg': { fontSize: 22 }
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText 
                    primary={item.text} 
                    slotProps={{
                      primary: {
                        sx: { fontWeight: isActive ? 600 : 500, fontSize: '0.925rem' }
                      }
                    }} 
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      {/* User Footer Profile & Logout */}
      <Box sx={{ p: 2, borderTop: (theme) => `1px solid ${theme.palette.divider}` }}>
        {/* User context info */}
        {user && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 1, py: 1.5 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                bgcolor: user.role === 'Admin' ? 'primary.main' : 'secondary.main',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.9rem',
                textTransform: 'uppercase'
              }}
            >
              {user.name.charAt(0)}
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body2" sx={{ fontWeight: 600, noWrap: true, textOverflow: 'ellipsis', overflow: 'hidden' }}>
                {user.name}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Typography variant="caption" color="text.secondary" sx={{ noWrap: true }}>
                  {user.role}
                </Typography>
                <Chip 
                  label={user.role} 
                  size="small" 
                  color={user.role === 'Admin' ? 'primary' : 'default'} 
                  variant="outlined"
                  sx={{ height: 16, fontSize: '0.62rem', px: 0.5, border: 'none', bgcolor: user.role === 'Admin' ? 'rgba(15, 76, 129, 0.08)' : 'rgba(0, 0, 0, 0.04)' }}
                />
              </Box>
            </Box>
          </Box>
        )}

        <ListItemButton
          onClick={logout}
          sx={{
            borderRadius: 2,
            py: 1,
            px: 2,
            color: 'error.main',
            '&:hover': {
              bgcolor: 'error.lighter', // Soft visual red on hover
              opacity: 0.85,
              transform: 'translateX(4px)',
            },
            transition: 'all 0.2s ease-in-out',
          }}
        >
          <ListItemIcon sx={{ color: 'error.main', minWidth: 40, '& svg': { fontSize: 22 } }}>
            <LogoutOutlined />
          </ListItemIcon>
          <ListItemText 
            primary="Sign Out" 
            slotProps={{
              primary: {
                sx: { fontWeight: 600, fontSize: '0.925rem' }
              }
            }} 
          />
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <Box
      component="nav"
      sx={{ width: { lg: drawerWidth }, flexShrink: { lg: 0 } }}
    >
      {/* Mobile Drawer viewports */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }} // Better open performance on mobile.
        sx={{
          display: { xs: 'block', lg: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
        }}
      >
        {drawerContent}
      </Drawer>
      
      {/* Desktop Drawer viewports */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', lg: 'block' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
        }}
        open
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
};

export default Sidebar;
