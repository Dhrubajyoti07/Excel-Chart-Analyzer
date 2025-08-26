import React, { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  Paper,
  Typography,
  Box,
  Button,
  TextField,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon
} from '@mui/material';
import { CloudUpload, InsertDriveFile } from '@mui/icons-material';
import { chartAPI } from '../../services/api';

const FileUpload = ({ onUploadSuccess }) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [title, setTitle] = useState('');
  const [files, setFiles] = useState([]);

  const onDrop = (acceptedFiles) => {
    setFiles(acceptedFiles);
    setError('');
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls']
    },
    maxFiles: 1,
    onDropRejected: () => {
      setError('Please upload only Excel files (.xlsx, .xls)');
    }
  });

  const handleUpload = async () => {
    if (!files.length) {
      setError('Please select a file');
      return;
    }

    if (!title.trim()) {
      setError('Please enter a title for your chart');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('excelFile', files[0]);
      formData.append('title', title);

      const response = await chartAPI.upload(formData);
      
      if (onUploadSuccess) {
        onUploadSuccess(response.data.chart);
      }

      // Reset form
      setFiles([]);
      setTitle('');
      
    } catch (error) {
      setError(error.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Paper elevation={3} sx={{ p: 4, mb: 4 }}>
      <Typography variant="h5" component="h2" gutterBottom>
        Upload Excel File
      </Typography>
      
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      
      <TextField
        fullWidth
        label="Chart Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        margin="normal"
        sx={{ mb: 3 }}
      />

      <Paper
        {...getRootProps()}
        sx={{
          border: '2px dashed',
          borderColor: isDragActive ? 'primary.main' : 'grey.300',
          borderRadius: 2,
          p: 4,
          textAlign: 'center',
          cursor: 'pointer',
          bgcolor: isDragActive ? 'action.hover' : 'background.default',
          mb: 2
        }}
      >
        <input {...getInputProps()} />
        <CloudUpload sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
        {isDragActive ? (
          <Typography variant="h6">Drop the Excel file here...</Typography>
        ) : (
          <Box>
            <Typography variant="h6" gutterBottom>
              Drag & drop an Excel file here
            </Typography>
            <Typography variant="body2" color="text.secondary">
              or click to select file (.xlsx, .xls)
            </Typography>
          </Box>
        )}
      </Paper>

      {files.length > 0 && (
        <List sx={{ mb: 2 }}>
          {files.map((file, index) => (
            <ListItem key={index}>
              <ListItemIcon>
                <InsertDriveFile />
              </ListItemIcon>
              <ListItemText
                primary={file.name}
                secondary={`${(file.size / 1024 / 1024).toFixed(2)} MB`}
              />
            </ListItem>
          ))}
        </List>
      )}

      <Button
        variant="contained"
        onClick={handleUpload}
        disabled={uploading || !files.length || !title.trim()}
        fullWidth
        sx={{ mt: 2 }}
      >
        {uploading ? (
          <>
            <CircularProgress size={20} sx={{ mr: 1 }} />
            Uploading...
          </>
        ) : (
          'Upload and Analyze'
        )}
      </Button>
    </Paper>
  );
};

export default FileUpload;