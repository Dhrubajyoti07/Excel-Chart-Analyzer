import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Grid,
  Paper,
  Box,
  Alert,
  CircularProgress,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Card,
  CardContent,
  CardActions,
  Chip
} from '@mui/material';
import { Add, Analytics, Delete, Visibility } from '@mui/icons-material';
import FileUpload from '../Charts/FileUpload';
import ChartDisplay from '../Charts/ChartDisplay';
import { chartAPI } from '../../services/api';

const UserDashboard = ({ user }) => {
  const [charts, setCharts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedChart, setSelectedChart] = useState(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);

  useEffect(() => {
    fetchUserCharts();
  }, []);

  const fetchUserCharts = async () => {
    try {
      setLoading(true);
      const response = await chartAPI.getUserCharts();
      setCharts(response.data.charts);
    } catch (error) {
      setError('Failed to fetch charts');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadSuccess = (newChart) => {
    setCharts([newChart, ...charts]);
    setUploadDialogOpen(false);
  };

  const handleDeleteChart = async (chartId) => {
    if (window.confirm('Are you sure you want to delete this chart?')) {
      try {
        await chartAPI.deleteChart(chartId);
        setCharts(charts.filter(chart => chart.id !== chartId));
      } catch (error) {
        setError('Failed to delete chart');
      }
    }
  };

  const handleViewChart = (chart) => {
    setSelectedChart(chart);
    setViewDialogOpen(true);
  };

  if (loading) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h3" component="h1">
          Welcome, {user.username}
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setUploadDialogOpen(true)}
          size="large"
        >
          Upload New Chart
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Paper elevation={3} sx={{ p: 3, textAlign: 'center' }}>
            <Analytics sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
            <Typography variant="h4" component="h2" gutterBottom>
              {charts.length}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Total Charts Created
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={8}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" component="h2" gutterBottom>
              Recent Activity
            </Typography>
            {charts.length === 0 ? (
              <Typography color="text.secondary">
                No charts uploaded yet. Click "Upload New Chart" to get started!
              </Typography>
            ) : (
              <Typography color="text.secondary">
                You have {charts.length} chart{charts.length !== 1 ? 's' : ''} available for analysis.
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>

      <Typography variant="h4" component="h2" sx={{ mt: 4, mb: 3 }}>
        Your Charts ({charts.length > 5 ? 'Latest 5' : 'All'})
      </Typography>

      <Grid container spacing={3}>
        {charts.slice(0, 5).map((chart) => (
          <Grid item xs={12} md={6} lg={4} key={chart.id}>
            <Card elevation={3}>
              <CardContent>
                <Typography variant="h6" component="h3" gutterBottom noWrap>
                  {chart.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  File: {chart.fileName}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Created: {new Date(chart.createdAt).toLocaleDateString()}
                </Typography>
                {chart.aiInsights && (
                  <Chip
                    label="AI Analyzed"
                    color="success"
                    size="small"
                    sx={{ mt: 1 }}
                  />
                )}
              </CardContent>
              <CardActions>
                <Button
                  size="small"
                  startIcon={<Visibility />}
                  onClick={() => handleViewChart(chart)}
                >
                  View
                </Button>
                <Button
                  size="small"
                  color="error"
                  startIcon={<Delete />}
                  onClick={() => handleDeleteChart(chart.id)}
                >
                  Delete
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Upload Dialog */}
      <Dialog
        open={uploadDialogOpen}
        onClose={() => setUploadDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Upload New Excel Chart</DialogTitle>
        <DialogContent>
          <FileUpload onUploadSuccess={handleUploadSuccess} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUploadDialogOpen(false)}>Cancel</Button>
        </DialogActions>
      </Dialog>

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

export default UserDashboard;