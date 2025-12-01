import React, { useState, useEffect } from 'react';
import { Bell, CheckCircle, Users, Shield, Camera, Lock, AlertTriangle, Activity, Clock, MapPin } from 'lucide-react';
import { storage, STORAGE_KEYS } from '../utils/storage';

const AviationSecurityDemo = () => {
  const defaultAlerts = [
    { id: 1, type: "Suspicious Activity", component: "Camera 3", time: "10:45", severity: "high", resolved: false, location: "Gate A2" },
    { id: 2, type: "Door Access", component: "Gate A2", time: "11:15", severity: "medium", resolved: true, location: "Terminal 1" },
    { id: 3, type: "Unauthorized Access", component: "Cockpit Door", time: "11:30", severity: "high", resolved: false, location: "Aircraft" }
  ];

  const defaultMetrics = {
    totalPassengers: 156,
    verifiedCrew: 8,
    activeCameras: 12,
    secureZones: 4,
    threatLevel: 'Low'
  };

  const [alerts, setAlerts] = useState(() => {
    return storage.load(STORAGE_KEYS.ALERTS_DATA, defaultAlerts);
  });
  const [currentPhase, setCurrentPhase] = useState('pre-boarding');
  const [selectedTab, setSelectedTab] = useState('phase');
  const [securityMetrics, setSecurityMetrics] = useState(() => {
    return storage.load(STORAGE_KEYS.SECURITY_METRICS, defaultMetrics);
  });

  // Save to localStorage whenever data changes
  useEffect(() => {
    storage.save(STORAGE_KEYS.ALERTS_DATA, alerts);
  }, [alerts]);

  useEffect(() => {
    storage.save(STORAGE_KEYS.SECURITY_METRICS, securityMetrics);
  }, [securityMetrics]);

  useEffect(() => {
    // Simulate real-time updates
    const interval = setInterval(() => {
      setSecurityMetrics(prev => ({
        ...prev,
        totalPassengers: prev.totalPassengers + Math.floor(Math.random() * 3) - 1,
        activeCameras: 12 - Math.floor(Math.random() * 2)
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  };

  const resolveAlert = (id) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, resolved: true } : a));
  };

  const addNewAlert = () => {
    const alertTypes = ['Perimeter Breach', 'Unauthorized Access', 'Suspicious Package', 'Crowd Anomaly'];
    const components = ['Camera 1', 'Camera 2', 'Gate B1', 'Security Checkpoint', 'Baggage Area'];
    const locations = ['Terminal 1', 'Terminal 2', 'Gate Area', 'Baggage Claim'];
    
    const newAlert = {
      id: Date.now(),
      type: alertTypes[Math.floor(Math.random() * alertTypes.length)],
      component: components[Math.floor(Math.random() * components.length)],
      time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
      severity: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
      resolved: false,
      location: locations[Math.floor(Math.random() * locations.length)]
    };
    
    setAlerts(prev => [newAlert, ...prev]);
  };

  const renderPhase = () => {
    if (currentPhase === 'pre-boarding') {
      return (
        <div className="phase-dashboard">
          <div className="metrics-grid">
            <div className="metric-card">
              <Users className="metric-icon" />
              <div className="metric-content">
                <div className="metric-value">{securityMetrics.totalPassengers}</div>
                <div className="metric-label">Passengers</div>
              </div>
            </div>
            <div className="metric-card">
              <Shield className="metric-icon" />
              <div className="metric-content">
                <div className="metric-value">{securityMetrics.verifiedCrew}</div>
                <div className="metric-label">Verified Crew</div>
              </div>
            </div>
            <div className="metric-card">
              <Camera className="metric-icon" />
              <div className="metric-content">
                <div className="metric-value">{securityMetrics.activeCameras}</div>
                <div className="metric-label">Active Cameras</div>
              </div>
            </div>
            <div className="metric-card">
              <Lock className="metric-icon" />
              <div className="metric-content">
                <div className="metric-value">{securityMetrics.secureZones}</div>
                <div className="metric-label">Secure Zones</div>
              </div>
            </div>
          </div>
          
          <div className="phase-content">
            <h3>Pre-Boarding Security Status</h3>
            <div className="status-grid">
              <div className="status-item">
                <div className="status-indicator" style={{backgroundColor: '#10b981'}}></div>
                <span>Baggage Screening: Operational</span>
              </div>
              <div className="status-item">
                <div className="status-indicator" style={{backgroundColor: '#10b981'}}></div>
                <span>Passenger Screening: Operational</span>
              </div>
              <div className="status-item">
                <div className="status-indicator" style={{backgroundColor: '#f59e0b'}}></div>
                <span>Perimeter Security: Monitoring</span>
              </div>
              <div className="status-item">
                <div className="status-indicator" style={{backgroundColor: '#10b981'}}></div>
                <span>Access Control: Active</span>
              </div>
            </div>
          </div>
        </div>
      );
    }
    
    if (currentPhase === 'in-flight') {
      return (
        <div className="phase-dashboard">
          <div className="flight-status">
            <h3>In-Flight Security Monitoring</h3>
            <div className="flight-metrics">
              <div className="flight-metric">
                <Clock className="metric-icon" />
                <span>Flight Time: 2h 34m</span>
              </div>
              <div className="flight-metric">
                <MapPin className="metric-icon" />
                <span>Altitude: 35,000 ft</span>
              </div>
              <div className="flight-metric">
                <Activity className="metric-icon" />
                <span>Status: Normal Operations</span>
              </div>
            </div>
          </div>
          
          <div className="cabin-monitoring">
            <h4>Cabin Security Zones</h4>
            <div className="zone-grid">
              <div className="zone-item">
                <div className="zone-indicator normal"></div>
                <span>Cockpit: Secure</span>
              </div>
              <div className="zone-item">
                <div className="zone-indicator normal"></div>
                <span>First Class: Monitored</span>
              </div>
              <div className="zone-item">
                <div className="zone-indicator warning"></div>
                <span>Economy: Elevated Activity</span>
              </div>
              <div className="zone-item">
                <div className="zone-indicator normal"></div>
                <span>Galley: Secure</span>
              </div>
            </div>
          </div>
        </div>
      );
    }
    
    if (currentPhase === 'emergency') {
      return (
        <div className="phase-dashboard emergency-mode">
          <div className="emergency-header">
            <AlertTriangle className="emergency-icon" />
            <h3>Emergency Security Protocol</h3>
          </div>
          
          <div className="emergency-actions">
            <button className="emergency-btn critical">Lock All Doors</button>
            <button className="emergency-btn critical">Alert Air Marshal</button>
            <button className="emergency-btn warning">Contact Ground Control</button>
            <button className="emergency-btn info">Initiate Evacuation</button>
          </div>
          
          <div className="emergency-status">
            <h4>Current Status</h4>
            <div className="status-list">
              <div className="status-item critical">All passengers secured</div>
              <div className="status-item warning">Cockpit door locked</div>
              <div className="status-item info">Ground control notified</div>
              <div className="status-item critical">Emergency services on standby</div>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="card">
      <div className="tab-navigation">
        <button 
          className={`tab-btn ${selectedTab === 'phase' && currentPhase === 'pre-boarding' ? 'active' : ''}`}
          onClick={() => { setSelectedTab('phase'); setCurrentPhase('pre-boarding') }}
        >
          Pre-Boarding
        </button>
        <button 
          className={`tab-btn ${selectedTab === 'phase' && currentPhase === 'in-flight' ? 'active' : ''}`}
          onClick={() => { setSelectedTab('phase'); setCurrentPhase('in-flight') }}
        >
          In-Flight
        </button>
        <button 
          className={`tab-btn ${selectedTab === 'phase' && currentPhase === 'emergency' ? 'active' : ''}`}
          onClick={() => { setSelectedTab('phase'); setCurrentPhase('emergency') }}
        >
          Emergency
        </button>
        <button 
          className={`tab-btn ${selectedTab === 'alerts' ? 'active' : ''}`}
          onClick={() => setSelectedTab('alerts')}
        >
          <Bell size={16} />
          Alerts ({alerts.filter(a => !a.resolved).length})
        </button>
        <button 
          className="tab-btn add-alert"
          onClick={addNewAlert}
          title="Generate Test Alert"
        >
          + Test Alert
        </button>
      </div>

      {selectedTab === 'alerts' ? (
        <div className="alerts-section">
          <div className="alerts-header">
            <h3><Bell className="icon" /> Security Alerts</h3>
            <div className="alert-stats">
              <span className="stat-item">
                <span className="stat-number">{alerts.filter(a => !a.resolved).length}</span>
                <span className="stat-label">Active</span>
              </span>
              <span className="stat-item">
                <span className="stat-number">{alerts.filter(a => a.resolved).length}</span>
                <span className="stat-label">Resolved</span>
              </span>
            </div>
          </div>
          
          <div className="alerts-list">
            {alerts.map(alert => (
              <div key={alert.id} className={`alert-item ${alert.resolved ? 'resolved' : ''} ${alert.severity}`}>
                <div className="alert-content">
                  <div className="alert-header">
                    <div className="alert-type">{alert.type}</div>
                    <div className="alert-severity" style={{color: getSeverityColor(alert.severity)}}>
                      {alert.severity.toUpperCase()}
                    </div>
                  </div>
                  <div className="alert-details">
                    <span className="alert-component">{alert.component}</span>
                    <span className="alert-location">{alert.location}</span>
                    <span className="alert-time">{alert.time}</span>
                  </div>
                </div>
                <div className="alert-actions">
                  {!alert.resolved ? (
                    <button 
                      className="resolve-btn"
                      onClick={() => resolveAlert(alert.id)}
                    >
                      <CheckCircle size={16} />
                      Resolve
                    </button>
                  ) : (
                    <span className="resolved-status">
                      <CheckCircle size={16} />
                      Resolved
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : renderPhase()}
    </div>
  );
};

export default AviationSecurityDemo;
