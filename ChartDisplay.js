import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Grid,
  Chip,
} from "@mui/material";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar, Line, Pie } from "react-chartjs-2";
import Plot from "react-plotly.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const ChartDisplay = ({ chart }) => {
  const [xAxis, setXAxis] = useState("");
  const [yAxis, setYAxis] = useState("");
  const [zAxis, setZAxis] = useState("");
  const [chartType, setChartType] = useState("bar");
  const [show3D, setShow3D] = useState(false);

  // Safe default values
  const headers = chart?.data?.headers || [];
  const rows = chart?.data?.rows || [];

  // Detect numeric columns
  const isNumericColumn = (index) =>
    rows.every(
      (row) =>
        row[index] !== undefined &&
        row[index] !== null &&
        row[index] !== "" &&
        !isNaN(parseFloat(row[index]))
    );

  const numericHeaders = headers.filter((_, index) => isNumericColumn(index));
  const categoricalHeaders = headers.filter((_, index) => !isNumericColumn(index));

  // Auto-select default axes (useEffect must always run)
  useEffect(() => {
    if (!xAxis && categoricalHeaders.length > 0) setXAxis(categoricalHeaders[0]);
    if (!yAxis && numericHeaders.length > 0) setYAxis(numericHeaders[0]);
    if (!zAxis && numericHeaders.length > 1) setZAxis(numericHeaders[1]);
  }, [categoricalHeaders, numericHeaders, xAxis, yAxis, zAxis]);

  if (!chart || headers.length === 0 || rows.length === 0) {
    return <Typography>No chart data available</Typography>;
  }

  // Prepare 2D chart data
  const labels =
    xAxis && headers.includes(xAxis)
      ? rows.map((row) => row[headers.indexOf(xAxis)])
      : [];

  const dataValues =
    yAxis && headers.includes(yAxis)
      ? rows.map((row) => parseFloat(row[headers.indexOf(yAxis)]) || 0)
      : [];

  const chartData = {
    labels,
    datasets: [
      {
        label: `${yAxis || "Y"} vs ${xAxis || "X"}`,
        data: dataValues,
        backgroundColor: "rgba(53, 162, 235, 0.5)",
        borderColor: "rgba(53, 162, 235, 1)",
      },
    ],
  };

  // Prepare 3D data
  const chartData3D = () => {
    if (!xAxis || !yAxis || !zAxis) return null;
    const x = rows.map((row) => row[headers.indexOf(xAxis)]);
    const y = rows.map((row) => parseFloat(row[headers.indexOf(yAxis)]) || 0);
    const z = rows.map((row) => parseFloat(row[headers.indexOf(zAxis)]) || 0);
    return {
      x,
      y,
      z,
      mode: "markers",
      type: "scatter3d",
      marker: { size: 5, color: z, colorscale: "Viridis", showscale: true },
      name: `${xAxis} vs ${yAxis} vs ${zAxis}`,
    };
  };

  const renderChart = () => {
    if (labels.length === 0 || dataValues.length === 0)
      return <Typography>Select proper X and Y axes to render chart</Typography>;

    if (show3D && chartData3D()) {
      return (
        <Plot
          data={[chartData3D()]}
          layout={{
            title: `3D Visualization - ${chart.title}`,
            scene: {
              xaxis: { title: xAxis },
              yaxis: { title: yAxis },
              zaxis: { title: zAxis },
            },
            width: 700,
            height: 500,
          }}
        />
      );
    }

    switch (chartType) {
      case "bar":
        return <Bar data={chartData} />;
      case "line":
        return <Line data={chartData} />;
      case "pie":
        return <Pie data={chartData} />;
      default:
        return <Bar data={chartData} />;
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        {chart.title}
      </Typography>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        {/* X-Axis */}
        <Grid item xs={12} sm={3}>
          <FormControl fullWidth>
            <InputLabel>X-Axis</InputLabel>
            <Select value={xAxis} label="X-Axis" onChange={(e) => setXAxis(e.target.value)}>
              {categoricalHeaders.map((h) => (
                <MenuItem key={h} value={h}>
                  {h}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Y-Axis */}
        <Grid item xs={12} sm={3}>
          <FormControl fullWidth>
            <InputLabel>Y-Axis</InputLabel>
            <Select value={yAxis} label="Y-Axis" onChange={(e) => setYAxis(e.target.value)}>
              {numericHeaders.map((h) => (
                <MenuItem key={h} value={h}>
                  {h}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Z-Axis for 3D */}
        <Grid item xs={12} sm={3}>
          <FormControl fullWidth>
            <InputLabel>Z-Axis (3D only)</InputLabel>
            <Select value={zAxis} label="Z-Axis" onChange={(e) => setZAxis(e.target.value)}>
              {numericHeaders.filter((h) => h !== yAxis).map((h) => (
                <MenuItem key={h} value={h}>
                  {h}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Chart Type & 3D toggle */}
        <Grid item xs={12} sm={3}>
          <FormControl fullWidth>
            <InputLabel>Chart Type</InputLabel>
            <Select value={chartType} label="Chart Type" onChange={(e) => setChartType(e.target.value)}>
              <MenuItem value="bar">Bar</MenuItem>
              <MenuItem value="line">Line</MenuItem>
              <MenuItem value="pie">Pie</MenuItem>
            </Select>
          </FormControl>
          <Box sx={{ mt: 1 }}>
            <Chip label={show3D ? "3D View" : "2D View"} onClick={() => setShow3D(!show3D)} color="primary" clickable />
          </Box>
        </Grid>
      </Grid>

      <Box sx={{ display: "flex", justifyContent: "center", mb: 3 }}>{renderChart()}</Box>

      {/* AI Insights */}
      {chart.aiInsights && (
        <Box sx={{ mt: 3 }}>
          <Typography variant="h6" gutterBottom>
            AI Analysis
          </Typography>
          <Typography variant="body2" paragraph>{chart.aiInsights.summary}</Typography>

          <Typography variant="subtitle2">Patterns:</Typography>
          {chart.aiInsights.patterns.map((p, i) => (
            <Chip key={i} label={p} variant="outlined" sx={{ mr: 1, mb: 1 }} />
          ))}

          <Typography variant="subtitle2" sx={{ mt: 2 }}>Recommendations:</Typography>
          {chart.aiInsights.recommendations.map((r, i) => (
            <Typography key={i} variant="body2" sx={{ ml: 2 }}>• {r}</Typography>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default ChartDisplay;
