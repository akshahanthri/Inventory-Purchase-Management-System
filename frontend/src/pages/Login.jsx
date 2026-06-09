import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  InputAdornment,
  Alert,
  CircularProgress,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  EmailOutlined,
  LockOutlined,
  Visibility,
  VisibilityOff,
  AdminPanelSettings,
  PersonOutlined,
  AssessmentOutlined
} from '@mui/icons-material';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please specify both your email address and password.');
      return;
    }
    
    setErrorMsg('');
    setSubmitting(true);

    try {
      await login(email, password);
      navigate('/');
    } catch (error) {
      setErrorMsg(error.message || 'Login failed. Please verify credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  // Developer Helper Shortcuts: Enables instant switching between test profiles
  const handleShortcutLogin = async (role) => {
    setErrorMsg('');
    setSubmitting(true);
    
    const testEmail = role === 'admin' ? 'admin@enterprise.com' : 'user@enterprise.com';
    const testPassword = role === 'admin' ? 'Admin123!' : 'User123!';
    
    setEmail(testEmail);
    setPassword(testPassword);

    try {
      await login(testEmail, testPassword);
      navigate('/');
    } catch (error) {
      setErrorMsg(error.message || 'Developer shortcut login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: (theme) => 
          theme.palette.mode === 'dark'
            ? 'radial-gradient(circle at 10% 20%, rgba(15, 23, 42, 1) 0%, rgba(9, 13, 26, 1) 90%)'
            : 'radial-gradient(circle at 10% 20%, rgba(240, 244, 250, 1) 0%, rgba(220, 230, 245, 1) 90%)',
        px: 2,
        py: 4,
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, transparent 70%)',
          top: '-150px',
          right: '-150px',
          zIndex: 0,
        },
        '&::after': {
          content: '""',
          position: 'absolute',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(6, 182, 212, 0.15) 0%, transparent 70%)',
          bottom: '-100px',
          left: '-100px',
          zIndex: 0,
        }
      }}
    >
      <Card
        sx={{
          width: '100%',
          maxWidth: 460,
          zIndex: 1,
          backdropFilter: 'blur(16px)',
          backgroundColor: (theme) => theme.palette.background.glass,
          border: (theme) =>
            theme.palette.mode === 'dark'
              ? '1px solid rgba(255, 255, 255, 0.08)'
              : '1px solid rgba(15, 76, 129, 0.08)',
          boxShadow: (theme) =>
            theme.palette.mode === 'dark'
              ? '0 20px 40px rgba(0, 0, 0, 0.6)'
              : '0 20px 40px rgba(15, 76, 129, 0.06)',
          transform: 'none',
          '&:hover': {
            transform: 'none', // Overwrite base card hover effect
          }
        }}
      >
        <CardContent sx={{ p: { xs: 3, sm: 5 } }}>
          {/* Logo & Headline */}
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 56,
                height: 56,
                borderRadius: '16px',
                background: 'linear-gradient(135deg, #0f4c81 0%, #06b6d4 100%)',
                color: '#ffffff',
                mb: 2,
                boxShadow: '0 8px 16px rgba(6, 182, 212, 0.3)',
              }}
            >
              <AssessmentOutlined sx={{ fontSize: 32 }} />
            </Box>
            <Typography variant="h3" component="h1" sx={{ fontWeight: 800, mb: 1, fontSize: '1.8rem', background: 'linear-gradient(135deg, #0f4c81 0%, #0284c7 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Veloce Inventory
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Enterprise Purchase Management Portal
            </Typography>
          </Box>

          {/* Form Error Banner */}
          {errorMsg && (
            <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
              {errorMsg}
            </Alert>
          )}

          {/* Core Login Form */}
          <Box component="form" onSubmit={handleSubmit} noValidate>
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label="Corporate Email Address"
              name="email"
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={submitting}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailOutlined sx={{ color: 'text.secondary', fontSize: 20 }} />
                    </InputAdornment>
                  ),
                }
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />

            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Security Password"
              type={showPassword ? 'text' : 'password'}
              id="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={submitting}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlined sx={{ color: 'text.secondary', fontSize: 20 }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                        size="small"
                      >
                        {showPassword ? <VisibilityOff sx={{ fontSize: 20 }} /> : <Visibility sx={{ fontSize: 20 }} />}
                      </IconButton>
                    </InputAdornment>
                  )
                }
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                },
                mb: 3
              }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={submitting}
              sx={{
                py: 1.5,
                borderRadius: 2,
                fontSize: '1rem',
                position: 'relative',
              }}
            >
              {submitting ? (
                <CircularProgress size={24} sx={{ color: 'primary.contrastText' }} />
              ) : (
                'Sign In to Dashboard'
              )}
            </Button>
          </Box>

          {/* Premium Developer Shortcut Panel */}
          <Box
            sx={{
              mt: 4,
              pt: 3,
              borderTop: (theme) => `1px solid ${theme.palette.divider}`,
              textAlign: 'center'
            }}
          >
            <Typography variant="caption" display="block" color="text.secondary" sx={{ mb: 1.5, fontWeight: 600 }}>
              DEVELOPER DEMO SHORTCUTS
            </Typography>
            <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'center' }}>
              <Tooltip title="Login instantly with Admin role (Full CRUD access)" arrow>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => handleShortcutLogin('admin')}
                  disabled={submitting}
                  startIcon={<AdminPanelSettings sx={{ fontSize: 16 }} />}
                  sx={{
                    borderRadius: 2,
                    borderColor: 'primary.main',
                    color: 'primary.main',
                    px: 2,
                    py: 0.8,
                    '&:hover': {
                      backgroundColor: 'primary.main',
                      color: 'primary.contrastText',
                      borderColor: 'primary.main'
                    }
                  }}
                >
                  Admin Role
                </Button>
              </Tooltip>

              <Tooltip title="Login instantly with Standard User role (Read-Only access)" arrow>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => handleShortcutLogin('user')}
                  disabled={submitting}
                  startIcon={<PersonOutlined sx={{ fontSize: 16 }} />}
                  sx={{
                    borderRadius: 2,
                    borderColor: 'secondary.main',
                    color: 'secondary.main',
                    px: 2,
                    py: 0.8,
                    '&:hover': {
                      backgroundColor: 'secondary.main',
                      color: 'secondary.contrastText',
                      borderColor: 'secondary.main'
                    }
                  }}
                >
                  User Role
                </Button>
              </Tooltip>
            </Box>
          </Box>

        </CardContent>
      </Card>
    </Box>
  );
};

export default Login;
