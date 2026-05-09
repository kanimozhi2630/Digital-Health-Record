const HealthRecord = require('../models/HealthRecord');

// @desc    Get all disease data for ML
// @route   GET /api/ml/disease-data
// @access  Protected (Admin/ML Service)
const getDiseaseData = async (req, res) => {
    try {
        const records = await HealthRecord.find({})
            .select('diseaseType district area date employer symptoms diagnosis')
            .lean();
        
        // Map to a clean format for ML
        const data = records.map(r => ({
            diseaseType: r.diseaseType,
            district: r.district,
            area: r.area,
            date: r.date,
            employer: r.employer,
            symptoms: r.symptoms
        }));

        res.json(data);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching ML data' });
    }
};

module.exports = { getDiseaseData };
