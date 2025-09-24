export const analyzeOutbreakRisk = async (healthReport) => {
  try {
    // Simplified AI-like analysis - In production, this would use actual ML models
    let riskScore = 0;
    let riskFactors = [];
    let predictedDisease = null;

    // Analyze symptoms
    const highRiskSymptoms = ['fever', 'cough', 'difficulty breathing', 'diarrhea', 'vomiting'];
    const symptomMatches = healthReport.patientInfo.symptoms.filter(symptom => 
      highRiskSymptoms.some(riskSymptom => symptom.toLowerCase().includes(riskSymptom))
    );
    
    riskScore += symptomMatches.length * 15;
    if (symptomMatches.length > 0) {
      riskFactors.push(`High-risk symptoms detected: ${symptomMatches.join(', ')}`);
    }

    // Analyze severity
    const severityScores = { mild: 10, moderate: 25, severe: 40 };
    riskScore += severityScores[healthReport.patientInfo.severity] || 0;

    // Analyze test results
    if (healthReport.testResults?.result === 'positive') {
      riskScore += 30;
      riskFactors.push('Positive test result');
    }

    // Analyze environmental factors
    if (healthReport.environmentalFactors) {
      const { sanitationAccess, crowdingLevel } = healthReport.environmentalFactors;
      
      if (sanitationAccess === false) {
        riskScore += 20;
        riskFactors.push('Poor sanitation access');
      }
      
      if (crowdingLevel === 'high') {
        riskScore += 15;
        riskFactors.push('High crowding level');
      }
    }

    // Predict disease based on symptoms
    if (symptomMatches.includes('fever') && symptomMatches.includes('cough')) {
      predictedDisease = 'Respiratory infection';
    } else if (symptomMatches.includes('diarrhea') || symptomMatches.includes('vomiting')) {
      predictedDisease = 'Gastrointestinal infection';
    }

    // Determine risk level
    let level = 'low';
    if (riskScore >= 70) level = 'critical';
    else if (riskScore >= 50) level = 'high';
    else if (riskScore >= 30) level = 'medium';

    // Check for recent similar cases in the area (simplified clustering)
    const recentCases = await analyzeRecentCasesInArea(healthReport.location);
    if (recentCases.count > 5) {
      riskScore += 25;
      riskFactors.push(`${recentCases.count} similar cases in the area in past 7 days`);
      
      if (riskScore >= 50 && level === 'low') level = 'medium';
      if (riskScore >= 70 && level === 'medium') level = 'high';
    }

    return {
      riskScore,
      level,
      riskFactors,
      disease: predictedDisease,
      recommendations: generateRecommendations(level, riskFactors)
    };

  } catch (error) {
    console.error('AI Analysis Error:', error);
    return {
      riskScore: 0,
      level: 'low',
      riskFactors: [],
      disease: null,
      recommendations: ['Unable to analyze risk at this time']
    };
  }
};

const analyzeRecentCasesInArea = async (location) => {
  try {
    const HealthReport = (await import('../models/HealthReport.js')).default;
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const nearbyReports = await HealthReport.find({
      location: {
        $near: {
          $geometry: location,
          $maxDistance: 5000 // 5km radius
        }
      },
      createdAt: { $gte: sevenDaysAgo }
    });

    return { count: nearbyReports.length };
  } catch (error) {
    return { count: 0 };
  }
};

const generateRecommendations = (riskLevel, riskFactors) => {
  const recommendations = [];

  switch (riskLevel) {
    case 'critical':
      recommendations.push('Immediate isolation and medical attention required');
      recommendations.push('Contact health authorities immediately');
      recommendations.push('Implement emergency containment measures');
      break;
    case 'high':
      recommendations.push('Seek medical attention promptly');
      recommendations.push('Monitor contacts closely');
      recommendations.push('Increase hygiene measures in the area');
      break;
    case 'medium':
      recommendations.push('Monitor symptoms closely');
      recommendations.push('Practice good hygiene');
      recommendations.push('Consider preventive measures for community');
      break;
    default:
      recommendations.push('Continue regular health monitoring');
      recommendations.push('Maintain good hygiene practices');
  }

  if (riskFactors.some(factor => factor.includes('sanitation'))) {
    recommendations.push('Improve sanitation and water access');
  }

  if (riskFactors.some(factor => factor.includes('crowding'))) {
    recommendations.push('Reduce crowding where possible');
  }

  return recommendations;
};

export const generateOutbreakPrediction = async (req, res) => {
  try {
    const { location, radius = 10000, timeframe = 30 } = req.query;
    
    if (!location) {
      return res.status(400).json({
        status: 'error',
        message: 'Location coordinates required for prediction'
      });
    }

    const [longitude, latitude] = location.split(',').map(Number);
    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - timeframe);

    const HealthReport = (await import('../models/HealthReport.js')).default;
    
    const recentReports = await HealthReport.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [longitude, latitude]
          },
          $maxDistance: parseInt(radius)
        }
      },
      createdAt: { $gte: daysAgo }
    });

    const analysis = await analyzeTrendsAndPredict(recentReports);

    res.status(200).json({
      status: 'success',
      data: {
        location: { longitude, latitude },
        radius: parseInt(radius),
        timeframe: parseInt(timeframe),
        totalCases: recentReports.length,
        analysis
      }
    });

  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

const analyzeTrendsAndPredict = async (reports) => {
  // Simple trend analysis - in production would use sophisticated ML models
  const totalCases = reports.length;
  const positiveCases = reports.filter(r => r.testResults?.result === 'positive').length;
  const severeCases = reports.filter(r => r.patientInfo.severity === 'severe').length;
  
  // Calculate weekly trends
  const weeklyData = {};
  reports.forEach(report => {
    const week = Math.floor((Date.now() - report.createdAt) / (7 * 24 * 60 * 60 * 1000));
    if (!weeklyData[week]) weeklyData[week] = 0;
    weeklyData[week]++;
  });

  const weeks = Object.keys(weeklyData).map(Number).sort();
  let trend = 'stable';
  
  if (weeks.length >= 2) {
    const recent = weeklyData[weeks[0]] || 0;
    const previous = weeklyData[weeks[1]] || 0;
    
    if (recent > previous * 1.5) trend = 'increasing';
    else if (recent < previous * 0.7) trend = 'decreasing';
  }

  const positivityRate = totalCases > 0 ? (positiveCases / totalCases) * 100 : 0;
  
  let riskLevel = 'low';
  if (positivityRate > 30 && trend === 'increasing') riskLevel = 'high';
  else if (positivityRate > 20 || trend === 'increasing') riskLevel = 'medium';

  return {
    trend,
    riskLevel,
    positivityRate: Math.round(positivityRate),
    severeCaseRate: totalCases > 0 ? Math.round((severeCases / totalCases) * 100) : 0,
    weeklyTrend: weeklyData,
    predictions: {
      nextWeek: trend === 'increasing' ? Math.ceil(totalCases * 1.3) : Math.ceil(totalCases * 0.9),
      confidence: totalCases > 10 ? 'medium' : 'low'
    }
  };
};