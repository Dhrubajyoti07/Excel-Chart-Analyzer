const mongoose = require('mongoose');

const chartSchema = new mongoose.Schema({
    title: {
        type: String,
        required: false
    },

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    fileName: {
        type: String,
        required: true
    },
    filePath: String,

    data: {
        Headers: [String],
        rows: [[mongoose.Schema.Types.Mixed]]
    },

    chartConfigs: [{
        type:{
            type: String,
            enum: ['bar', 'line', 'pie', 'scatter', '3d-bar', '3d-scatter', '3d-surface'],
            required: true
        },

        xAxis: String,
        yAxis: [String],
        config: mongoose.Schema.Types.Mixed,
        aiAnalysis: String
    }],

    aiInsights: {
        summary: String,
        patterns: [String],
        recommendations: [String],
        generatedAt: Date
    }
},{
    timestamps: true
});

module.exports = mongoose.model('Chart', chartSchema);