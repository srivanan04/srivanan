import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import './SoilTest.css';

const SoilTestPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('book');
  const [formData, setFormData] = useState({
    farmName: '',
    address: '',
    area: '',
    cropType: '',
    preferredDate: '',
    contactNumber: ''
  });
  
  const [soilTests, setSoilTests] = useState([]);
  const [loading, setLoading] = useState(false);

  // Sample crop recommendations based on soil analysis
  const cropRecommendations = {
    acidic: ['Potato', 'Sweet Potato', 'Tea', 'Coffee', 'Blueberries', 'Raspberries'],
    neutral: ['Wheat', 'Rice', 'Corn', 'Soybean', 'Tomato', 'Cabbage', 'Carrot'],
    alkaline: ['Asparagus', 'Beets', 'Broccoli', 'Cabbage', 'Cauliflower', 'Spinach']
  };

  // Sample soil test officers
  const soilTestOfficers = [
    { id: 1, name: 'Dr. Rajesh Kumar', expertise: 'Soil Chemistry', contact: '9876543210' },
    { id: 2, name: 'Dr. Priya Sharma', expertise: 'Agricultural Science', contact: '9876543211' },
    { id: 3, name: 'Mr. Amit Patel', expertise: 'Soil Conservation', contact: '9876543212' }
  ];

  // Load soil tests from localStorage on component mount
  useEffect(() => {
    const savedTests = localStorage.getItem('soilTests');
    if (savedTests) {
      setSoilTests(JSON.parse(savedTests));
    }
  }, []);

  // Save soil tests to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('soilTests', JSON.stringify(soilTests));
  }, [soilTests]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleBookTest = (e) => {
    e.preventDefault();
    setLoading(true);

    // Simulate API call delay
    setTimeout(() => {
      const newTest = {
        id: Date.now(),
        farmerName: user?.name || 'Farmer',
        farmerEmail: user?.email || '',
        ...formData,
        status: 'pending',
        assignedOfficer: null,
        testResults: null,
        recommendations: null,
        bookingDate: new Date().toISOString().split('T')[0],
        testDate: null,
        completionDate: null
      };

      setSoilTests(prev => [newTest, ...prev]);
      
      // Reset form
      setFormData({
        farmName: '',
        address: '',
        area: '',
        cropType: '',
        preferredDate: '',
        contactNumber: ''
      });

      setLoading(false);
      alert('Soil test booked successfully! An officer will contact you soon.');
      setActiveTab('my-tests');
    }, 1000);
  };

  // Officer functions (simulated)
  const assignOfficer = (testId) => {
    const randomOfficer = soilTestOfficers[Math.floor(Math.random() * soilTestOfficers.length)];
    setSoilTests(prev => 
      prev.map(test => 
        test.id === testId 
          ? { ...test, assignedOfficer: randomOfficer, status: 'assigned' }
          : test
      )
    );
  };

  const conductTest = (testId) => {
    // Generate realistic soil test results
    const phLevel = 5.5 + Math.random() * 2.5; // pH between 5.5-8.0
    const nitrogen = 20 + Math.random() * 50; // 20-70 ppm
    const phosphorus = 10 + Math.random() * 40; // 10-50 ppm
    const potassium = 15 + Math.random() * 35; // 15-50 ppm
    const organicMatter = 1 + Math.random() * 4; // 1-5%

    // Determine soil type and recommendations
    let soilType, suitableCrops;
    if (phLevel < 6.0) {
      soilType = 'acidic';
      suitableCrops = cropRecommendations.acidic;
    } else if (phLevel > 7.5) {
      soilType = 'alkaline';
      suitableCrops = cropRecommendations.alkaline;
    } else {
      soilType = 'neutral';
      suitableCrops = cropRecommendations.neutral;
    }

    const recommendations = [
      `Soil is ${soilType} (pH: ${phLevel.toFixed(1)})`,
      `Suitable crops: ${suitableCrops.join(', ')}`,
      nitrogen < 30 ? 'Apply nitrogen-rich fertilizer' : 'Nitrogen levels are adequate',
      phosphorus < 20 ? 'Add phosphorus fertilizer' : 'Phosphorus levels are good',
      potassium < 25 ? 'Supplement with potassium' : 'Potassium levels are optimal'
    ];

    setSoilTests(prev => 
      prev.map(test => 
        test.id === testId 
          ? { 
              ...test, 
              status: 'completed',
              testResults: {
                phLevel: parseFloat(phLevel.toFixed(1)),
                nitrogen: Math.round(nitrogen),
                phosphorus: Math.round(phosphorus),
                potassium: Math.round(potassium),
                organicMatter: parseFloat(organicMatter.toFixed(1)),
                soilType
              },
              recommendations,
              suitableCrops,
              testDate: new Date().toISOString().split('T')[0],
              completionDate: new Date().toISOString().split('T')[0]
            }
          : test
      )
    );
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { class: 'status-pending', text: 'Pending' },
      assigned: { class: 'status-assigned', text: 'Officer Assigned' },
      completed: { class: 'status-completed', text: 'Completed' }
    };
    return statusConfig[status] || statusConfig.pending;
  };

  const getPhStatus = (ph) => {
    if (ph < 6.0) return { status: 'Acidic', color: '#e74c3c' };
    if (ph > 7.5) return { status: 'Alkaline', color: '#3498db' };
    return { status: 'Neutral', color: '#2ecc71' };
  };

  const getNutrientLevel = (value, nutrient) => {
    const levels = {
      nitrogen: { low: 30, high: 50 },
      phosphorus: { low: 20, high: 40 },
      potassium: { low: 25, high: 40 }
    };
    
    if (value < levels[nutrient].low) return { level: 'Low', color: '#e74c3c' };
    if (value > levels[nutrient].high) return { level: 'High', color: '#f39c12' };
    return { level: 'Optimal', color: '#2ecc71' };
  };

  // Filter tests based on user role
  const userTests = soilTests.filter(test => 
    user?.email === test.farmerEmail
  );

  const pendingTests = soilTests.filter(test => test.status === 'pending');
  const assignedTests = soilTests.filter(test => test.status === 'assigned');

  return (
    <div className="soil-test-page">
      {/* Header Section */}
      <div className="soil-test-header">
        <div className="container">
          <h1>Soil Testing Service</h1>
          <p>Professional soil analysis with expert recommendations for optimal crop selection</p>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="tabs-section">
        <div className="container">
          <div className="tabs">
            <button 
              className={`tab-btn ${activeTab === 'book' ? 'active' : ''}`}
              onClick={() => setActiveTab('book')}
            >
              📅 Book Test
            </button>
            <button 
              className={`tab-btn ${activeTab === 'my-tests' ? 'active' : ''}`}
              onClick={() => setActiveTab('my-tests')}
            >
              📊 My Tests ({userTests.length})
            </button>
            {user?.role === 'OFFICER' && (
              <>
                <button 
                  className={`tab-btn ${activeTab === 'pending' ? 'active' : ''}`}
                  onClick={() => setActiveTab('pending')}
                >
                  ⏳ Pending ({pendingTests.length})
                </button>
                <button 
                  className={`tab-btn ${activeTab === 'assigned' ? 'active' : ''}`}
                  onClick={() => setActiveTab('assigned')}
                >
                  👨‍🌾 Assigned ({assignedTests.length})
                </button>
              </>
            )}
            <button 
              className={`tab-btn ${activeTab === 'officers' ? 'active' : ''}`}
              onClick={() => setActiveTab('officers')}
            >
              👨‍⚕️ Our Officers
            </button>
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="container">
        {/* Book Test Tab */}
        {activeTab === 'book' && (
          <div className="tab-content">
            <div className="test-form-section">
              <div className="form-container">
                <h2>Book Soil Test</h2>
                <p className="form-description">
                  Schedule a professional soil test with our certified officers. 
                  Get detailed analysis and crop recommendations for your farm.
                </p>
                
                <form onSubmit={handleBookTest} className="soil-test-form">
                  <div className="form-grid">
                    <div className="form-group">
                      <label htmlFor="farmName">Farm Name *</label>
                      <input
                        type="text"
                        id="farmName"
                        name="farmName"
                        value={formData.farmName}
                        onChange={handleInputChange}
                        placeholder="Enter your farm name"
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="address">Farm Address *</label>
                      <input
                        type="text"
                        id="address"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        placeholder="Enter complete farm address"
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="area">Field Area (acres) *</label>
                      <input
                        type="number"
                        id="area"
                        name="area"
                        value={formData.area}
                        onChange={handleInputChange}
                        placeholder="Enter field area"
                        min="0.1"
                        step="0.1"
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="cropType">Current/Planned Crop</label>
                      <select
                        id="cropType"
                        name="cropType"
                        value={formData.cropType}
                        onChange={handleInputChange}
                      >
                        <option value="">Select crop type</option>
                        <option value="Wheat">Wheat</option>
                        <option value="Rice">Rice</option>
                        <option value="Corn">Corn</option>
                        <option value="Soybean">Soybean</option>
                        <option value="Vegetables">Vegetables</option>
                        <option value="Fruits">Fruits</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label htmlFor="preferredDate">Preferred Test Date *</label>
                      <input
                        type="date"
                        id="preferredDate"
                        name="preferredDate"
                        value={formData.preferredDate}
                        onChange={handleInputChange}
                        min={new Date().toISOString().split('T')[0]}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="contactNumber">Contact Number *</label>
                      <input
                        type="tel"
                        id="contactNumber"
                        name="contactNumber"
                        value={formData.contactNumber}
                        onChange={handleInputChange}
                        placeholder="Enter your contact number"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-notes">
                    <h4>📝 Service Details:</h4>
                    <ul>
                      <li>Certified soil testing officers will visit your farm</li>
                      <li>Comprehensive soil analysis report provided</li>
                      <li>Personalized crop recommendations</li>
                      <li>Fertilizer and soil amendment advice</li>
                      <li>Results delivered within 3-5 business days</li>
                    </ul>
                  </div>

                  <button 
                    type="submit" 
                    className="submit-btn"
                    disabled={loading}
                  >
                    {loading ? 'Booking...' : 'Book Soil Test'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* My Tests Tab */}
        {activeTab === 'my-tests' && (
          <div className="tab-content">
            <div className="history-section">
              <h2>My Soil Tests ({userTests.length})</h2>
              {userTests.length > 0 ? (
                <div className="test-history">
                  {userTests.map(test => (
                    <div key={test.id} className="test-card">
                      <div className="test-header">
                        <div>
                          <h3>{test.farmName}</h3>
                          <p className="test-details">
                            Booked: {test.bookingDate} | Area: {test.area} acres | 
                            Address: {test.address}
                          </p>
                          {test.cropType && <p>Planned Crop: {test.cropType}</p>}
                        </div>
                        <div className="test-actions">
                          <span className={`status-badge ${getStatusBadge(test.status).class}`}>
                            {getStatusBadge(test.status).text}
                          </span>
                        </div>
                      </div>

                      {test.assignedOfficer && (
                        <div className="officer-info">
                          <h4>Assigned Officer:</h4>
                          <p>
                            <strong>{test.assignedOfficer.name}</strong> - 
                            {test.assignedOfficer.expertise} | 
                            Contact: {test.assignedOfficer.contact}
                          </p>
                        </div>
                      )}

                      {test.testResults && (
                        <>
                          <div className="test-metrics">
                            <div className="metric">
                              <span className="metric-label">pH Level</span>
                              <div className="metric-value">
                                <span className="value">{test.testResults.phLevel}</span>
                                <span 
                                  className="status-indicator"
                                  style={{ color: getPhStatus(test.testResults.phLevel).color }}
                                >
                                  {getPhStatus(test.testResults.phLevel).status}
                                </span>
                              </div>
                            </div>
                            
                            <div className="metric">
                              <span className="metric-label">Nitrogen (N)</span>
                              <div className="metric-value">
                                <span className="value">{test.testResults.nitrogen} ppm</span>
                                <span 
                                  className="status-indicator"
                                  style={{ color: getNutrientLevel(test.testResults.nitrogen, 'nitrogen').color }}
                                >
                                  {getNutrientLevel(test.testResults.nitrogen, 'nitrogen').level}
                                </span>
                              </div>
                            </div>
                            
                            <div className="metric">
                              <span className="metric-label">Phosphorus (P)</span>
                              <div className="metric-value">
                                <span className="value">{test.testResults.phosphorus} ppm</span>
                                <span 
                                  className="status-indicator"
                                  style={{ color: getNutrientLevel(test.testResults.phosphorus, 'phosphorus').color }}
                                >
                                  {getNutrientLevel(test.testResults.phosphorus, 'phosphorus').level}
                                </span>
                              </div>
                            </div>
                            
                            <div className="metric">
                              <span className="metric-label">Potassium (K)</span>
                              <div className="metric-value">
                                <span className="value">{test.testResults.potassium} ppm</span>
                                <span 
                                  className="status-indicator"
                                  style={{ color: getNutrientLevel(test.testResults.potassium, 'potassium').color }}
                                >
                                  {getNutrientLevel(test.testResults.potassium, 'potassium').level}
                                </span>
                              </div>
                            </div>
                          </div>

                          {test.suitableCrops && (
                            <div className="crop-recommendations">
                              <h4>🌱 Recommended Crops:</h4>
                              <div className="crops-grid">
                                {test.suitableCrops.map((crop, index) => (
                                  <span key={index} className="crop-tag">{crop}</span>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="recommendations">
                            <h4>📋 Soil Management Recommendations:</h4>
                            <ul>
                              {test.recommendations.map((rec, index) => (
                                <li key={index}>{rec}</li>
                              ))}
                            </ul>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="no-history">
                  <p>No soil tests booked yet. Schedule your first soil test!</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Officer Tabs */}
        {user?.role === 'OFFICER' && (
          <>
            {/* Pending Tests Tab */}
            {activeTab === 'pending' && (
              <div className="tab-content">
                <div className="officer-section">
                  <h2>Pending Soil Tests ({pendingTests.length})</h2>
                  {pendingTests.length > 0 ? (
                    <div className="test-list">
                      {pendingTests.map(test => (
                        <div key={test.id} className="test-card officer-card">
                          <div className="test-header">
                            <div>
                              <h3>{test.farmName}</h3>
                              <p className="test-details">
                                Farmer: {test.farmerName} | Area: {test.area} acres | 
                                Preferred Date: {test.preferredDate}
                              </p>
                              <p>Contact: {test.contactNumber} | Address: {test.address}</p>
                            </div>
                            <button 
                              className="assign-btn"
                              onClick={() => assignOfficer(test.id)}
                            >
                              Assign to Me
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="no-history">
                      <p>No pending soil tests.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Assigned Tests Tab */}
            {activeTab === 'assigned' && (
              <div className="tab-content">
                <div className="officer-section">
                  <h2>My Assigned Tests ({assignedTests.length})</h2>
                  {assignedTests.length > 0 ? (
                    <div className="test-list">
                      {assignedTests.map(test => (
                        <div key={test.id} className="test-card officer-card">
                          <div className="test-header">
                            <div>
                              <h3>{test.farmName}</h3>
                              <p className="test-details">
                                Farmer: {test.farmerName} | Area: {test.area} acres | 
                                Preferred Date: {test.preferredDate}
                              </p>
                              <p>Contact: {test.contactNumber} | Address: {test.address}</p>
                            </div>
                            {!test.testResults ? (
                              <button 
                                className="conduct-btn"
                                onClick={() => conductTest(test.id)}
                              >
                                Conduct Test
                              </button>
                            ) : (
                              <span className="status-badge status-completed">
                                Completed
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="no-history">
                      <p>No assigned soil tests.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {/* Officers Tab */}
        {activeTab === 'officers' && (
          <div className="tab-content">
            <div className="officers-section">
              <h2>Our Soil Testing Officers</h2>
              <p className="section-description">
                Meet our team of certified soil testing professionals with expertise in agricultural science.
              </p>
              
              <div className="officers-grid">
                {soilTestOfficers.map(officer => (
                  <div key={officer.id} className="officer-card">
                    <div className="officer-avatar">
                      {officer.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <h3>{officer.name}</h3>
                    <p className="officer-expertise">{officer.expertise}</p>
                    <p className="officer-contact">📞 {officer.contact}</p>
                    <div className="officer-services">
                      <h4>Services:</h4>
                      <ul>
                        <li>Soil Nutrient Analysis</li>
                        <li>pH Level Testing</li>
                        <li>Crop Recommendation</li>
                        <li>Soil Health Assessment</li>
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SoilTestPage;