import React, { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Typography,
  Grid,
  Paper,
  Box,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  IconButton,
  Tabs,
  Tab
} from '@mui/material';
import { 
  Analytics, 
  People, 
  Delete, 
  Visibility,
  PersonAdd,
  Assessment 
} from '@mui/icons-material';
import ChartDisplay from '../Charts/ChartDisplay';
import { chartAPI } from '../../services/api';

const AdminDashboard = ({ user }) => {
  const [tabValue, setTabValue] = useState(0);
  const [charts, setCharts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedChart, setSelectedChart] = useState(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);

  // ✅ wrap in useCallback to avoid eslint warning
  const fetchAllData = useCallback(async () => {
    try {
      setLoading(true);
      const chartsResponse = await chartAPI.getAllCharts();
      const fetchedCharts = chartsResponse.data.charts || [];

      setCharts(fetchedCharts);

      // ✅ use fetchedCharts (not old state)
      const uniqueUsers = fetchedCharts.reduce((acc, chart) => {
        if (chart.userId && !acc.find(u => u._id === chart.userId._id)) {
          acc.push(chart.userId);
        }
        return acc;
      }, []);
      setUsers(uniqueUsers);

    } catch (error) {
      console.error(error);
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleDeleteChart = async (chartId) => {
    if (window.confirm('Are you sure you want to delete this chart?')) {
      try {
        await chartAPI.deleteChart(chartId);
        setCharts(charts.filter(chart => chart._id !== chartId)); // ✅ use _id
      } catch (error) {
        console.error(error);
        setError('Failed to delete chart');
      }
    }
  };

  const handleViewChart = (chart) => {
    setSelectedChart(chart);
    setViewDialogOpen(true);
  };

  const StatCard = ({ title, value, icon, color = 'primary' }) => (
    <Paper elevation={3} sx={{ p: 3, textAlign: 'center' }}>
      <Box sx={{ color: `${color}.main`, mb: 2 }}>
        {icon}
      </Box>
      <Typography variant="h4" component="h2" gutterBottom>
        {value}
      </Typography>
      <Typography variant="body1" color="text.secondary">
        {title}
      </Typography>
    </Paper>
  );

  if (loading) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h3" component="h1" gutterBottom>
        Admin Dashboard
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        Welcome back, {user.username}
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Charts"
            value={charts.length}
            icon={<Assessment sx={{ fontSize: 60 }} />}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Active Users"
            value={users.length}
            icon={<People sx={{ fontSize: 60 }} />}
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="AI Analyzed"
            value={charts.filter(c => c.aiInsights).length}
            icon={<Analytics sx={{ fontSize: 60 }} />}
            color="info"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="This Week"
            value={charts.filter(c => 
              new Date(c.createdAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
            ).length}
            icon={<Assessment sx={{ fontSize: 60 }} />}
            color="warning"
          />
        </Grid>
      </Grid>

      {/* Tabs */}
      <Paper elevation={3}>
        <Tabs
          value={tabValue}
          onChange={(e, newValue) => setTabValue(newValue)}
          variant="fullWidth"
        >
          <Tab label="Charts Management" />
          <Tab label="User Management" />
        </Tabs>

        {/* Charts Tab */}
        {tabValue === 0 && (
          <Box sx={{ p: 3 }}>
            <Typography variant="h5" component="h2" gutterBottom>
              All Charts
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Title</TableCell>
                    <TableCell>User</TableCell>
                    <TableCell>File Name</TableCell>
                    <TableCell>Created</TableCell>
                    <TableCell>AI Analysis</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {charts.map((chart) => (
                    <TableRow key={chart._id}>
                      <TableCell>{chart.title}</TableCell>
                      <TableCell>
                        {chart.userId?.username || 'Unknown User'}
                      </TableCell>
                      <TableCell>{chart.fileName}</TableCell>
                      <TableCell>
                        {new Date(chart.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {chart.aiInsights ? (
                          <Chip label="Completed" color="success" size="small" />
                        ) : (
                          <Chip label="Pending" color="default" size="small" />
                        )}
                      </TableCell>
                      <TableCell>
                        <IconButton
                          onClick={() => handleViewChart(chart)}
                          size="small"
                          color="primary"
                        >
                          <Visibility />
                        </IconButton>
                        <IconButton
                          onClick={() => handleDeleteChart(chart._id)}
                          size="small"
                          color="error"
                        >
                          <Delete />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

        {/* Users Tab */}
        {tabValue === 1 && (
          <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
              <Typography variant="h5" component="h2">
                User Management
              </Typography>
              <Button
                variant="contained"
                startIcon={<PersonAdd />}
                onClick={() => {/* Add user functionality */}}
              >
                Add User
              </Button>
            </Box>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Username</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Role</TableCell>
                    <TableCell>Charts Created</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.map((usr) => (
                    <TableRow key={usr._id}>
                      <TableCell>{usr.username}</TableCell>
                      <TableCell>{usr.email}</TableCell>
                      <TableCell>
                        <Chip
                          label={usr.role}
                          color={usr.role === 'admin' ? 'primary' : 'default'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {charts.filter(c => c.userId?._id === usr._id).length}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label="Active"
                          color="success"
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          color="error"
                          startIcon={<Delete />}
                          onClick={() => {/* Delete user functionality */}}
                        >
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}
      </Paper>

      {/* Chart View Dialog */}
      <Dialog
        open={viewDialogOpen}
        onClose={() => setViewDialogOpen(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>Chart Analysis</DialogTitle>
        <DialogContent>
          {selectedChart && <ChartDisplay chartData={selectedChart} />}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AdminDashboard;
