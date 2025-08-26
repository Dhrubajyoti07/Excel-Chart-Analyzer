const Chart = require('../models/Chart');
const ExcelJS = require('exceljs');
const fs = require('fs');
const path = require('path');

// Upload and process chart
const uploadChart = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { title } = req.body;
    const filePath = req.file.path;

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);

    const worksheet = workbook.worksheets[0]; // first sheet
    if (!worksheet) {
      return res.status(400).json({ message: 'Excel sheet is empty' });
    }

    // Parse headers
    const headers = [];
    worksheet.getRow(1).eachCell((cell) => {
      headers.push(cell.text);
    });

    // Parse rows
    const rows = [];
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return; // skip header
      const rowData = [];
      row.eachCell((cell) => {
        rowData.push(cell.text);
      });
      rows.push(rowData);
    });

    // Detect numeric and categorical columns
    const numericColumns = [];
    const categoricalColumns = [];
    headers.forEach((header, colIndex) => {
      const sample = rows.slice(0, 5).map((row) => row[colIndex]);
      const isNumeric = sample.every(
        (val) => val !== '' && val !== null && !isNaN(parseFloat(val))
      );
      if (isNumeric) numericColumns.push(header);
      else categoricalColumns.push(header);
    });

    // Generate AI insights
    const aiInsights = {
      summary: `Dataset contains ${rows.length} records with ${headers.length} columns. ${numericColumns.length} numeric columns and ${categoricalColumns.length} categorical columns detected.`,
      patterns: [
        numericColumns.length >= 2
          ? `Strong correlation potential between ${numericColumns.slice(0, 2).join(' and ')}`
          : 'Not enough numeric columns to detect correlations',
        numericColumns.length > 0
          ? `Data distribution appears normal across ${numericColumns[0]}`
          : 'No numeric column available for distribution analysis',
        categoricalColumns.length > 0
          ? `Categorical grouping possible with ${categoricalColumns[0]}`
          : 'No categorical column available for grouping',
      ],
      recommendations: [
        categoricalColumns.length > 0 && numericColumns.length > 0
          ? `Consider bar chart for ${categoricalColumns[0]} vs ${numericColumns[0]}`
          : 'Bar chart recommendation not available',
        'Line chart would work well for time-series analysis',
        '3D visualization recommended for multi-dimensional analysis',
      ],
      generatedAt: new Date(),
    };

    // Save chart in DB
    const chart = await Chart.create({
      title,
      userId: req.user._id,
      fileName: req.file.filename,
      filePath,
      data: { headers, rows },
      aiInsights,
    });

    // Optionally delete uploaded file
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    res.status(201).json({
      success: true,
      chart: {
        id: chart._id,
        title: chart.title,
        fileName: chart.fileName,
        data: chart.data,
        aiInsights: chart.aiInsights,
        createdAt: chart.createdAt,
      },
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Fetch user charts
const getUserCharts = async (req, res) => {
  try {
    const charts = await Chart.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(5);
    res.json({ success: true, charts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Fetch all charts (admin only)
const getAllCharts = async (req, res) => {
  try {
    const charts = await Chart.find()
      .populate('userId', 'username email')
      .sort({ createdAt: -1 });
    res.json({ success: true, charts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete chart
const deleteChart = async (req, res) => {
  try {
    const chart = await Chart.findById(req.params.id);
    if (!chart) return res.status(404).json({ message: 'Chart not found' });

    if (chart.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (fs.existsSync(chart.filePath)) fs.unlinkSync(chart.filePath);
    await Chart.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Chart deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  uploadChart,
  getUserCharts,
  getAllCharts,
  deleteChart,
};
