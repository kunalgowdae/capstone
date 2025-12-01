import React, { useEffect, useState } from 'react';

const initialAlerts = [
  { id: 1, text: 'Security Check Complete', time: '14:32', resolved: true },
  { id: 2, text: 'Training Session Started', time: '14:35', resolved: false },
  { id: 3, text: 'All Systems Operational', time: '14:36', resolved: false }
];

const sectionsList = [
  'Cockpit', 'First Class', 'Galley', 'Economy A', 'Economy B',
  'Economy C', 'Restroom', 'Emergency Exit', 'Cargo Bay'
];

export default function Simulator() {
  const [alerts, setAlerts] = useState(initialAlerts);
  const [systemStatus, setSystemStatus] = useState('System Online');
  const [statusDotAlert, setStatusDotAlert] = useState(false);
  const [isEmergencyActive, setEmergencyActive] = useState(false);
  const [sensors, setSensors] = useState({
    doorStatus: 'Locked',
    motionStatus: 'Normal',
    fingerprintStatus: 'Authorized',
    audioLevel: 'Normal',
    airQuality: 'Good',
    temperature: '22°C'
  });

  useEffect(() => {
    // sensor update interval (still random for now, later replace with hardware)
    const sensorInterval = setInterval(() => {
      setSensors(prev => {
        const next = { ...prev };
        if (Math.random() > 0.95) {
          const options = [
            ['Locked', 'Unlocked'],
            ['Normal', 'Detected', 'High Activity'],
            ['Authorized', 'Unauthorized', 'No Read'],
            ['Normal', 'Elevated', 'Critical'],
            ['Good', 'Moderate', 'Poor']
          ];
          const keys = ['doorStatus', 'motionStatus', 'fingerprintStatus', 'audioLevel', 'airQuality'];
          for (let i = 0; i < keys.length; i++) {
            if (Math.random() > 0.95) {
              next[keys[i]] = options[i][Math.floor(Math.random() * options[i].length)];
            }
          }
        }
        next.temperature = (20 + Math.random() * 10).toFixed(1) + '°C';
        return next;
      });
    }, 3000);

    // occasional random alerts
    const randomAlertInterval = setInterval(() => {
      if (Math.random() > 0.8 && !isEmergencyActive) {
        const messages = [
          'Periodic system check completed',
          'Sensor calibration updated',
          'Data backup completed',
          'Network connection verified'
        ];
        addAlert(messages[Math.floor(Math.random() * messages.length)]);
      }
    }, 10000);

    return () => {
      clearInterval(sensorInterval);
      clearInterval(randomAlertInterval);
    };
  }, [isEmergencyActive]);

  function addAlert(message, priority = 'normal') {
    const time = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
    setAlerts(prev => [
      { id: Date.now(), text: message, time, priority, resolved: priority !== 'high' ? false : false },
      ...prev
    ].slice(0, 20));
  }

  function startSimulation() {
    addAlert('Training simulation initiated');
    setSystemStatus('Training Active');
    setStatusDotAlert(true);
  }

  function triggerScenario() {
    addAlert('Hijacking scenario activated', 'high');
    setSystemStatus('Scenario Running');
    setStatusDotAlert(true);
    // highlight a random section
    const idx = Math.floor(Math.random() * sectionsList.length);
    addAlert(`Alert in section: ${sectionsList[idx]}`, 'high');
  }

  function emergencyAlert() {
    if (!isEmergencyActive) {
      setEmergencyActive(true);
      addAlert('EMERGENCY PROTOCOL ACTIVATED', 'high');
      setSystemStatus('EMERGENCY');
      setStatusDotAlert(true);
    }
  }

  function clearEmergency() {
    setEmergencyActive(false);
    addAlert('Emergency protocol cleared');
    setSystemStatus('System Online');
    setStatusDotAlert(false);
  }

  function resetSystem() {
    addAlert('System reset completed');
    setSystemStatus('System Online');
    setStatusDotAlert(false);
    setSensors({
      doorStatus: 'Locked',
      motionStatus: 'Normal',
      fingerprintStatus: 'Authorized',
      audioLevel: 'Normal',
      airQuality: 'Good',
      temperature: '22°C'
    });
  }

  function clickSection(name) {
    addAlert(`Selected aircraft section: ${name}`);
    if (name.toLowerCase().includes('emergency') || name.toLowerCase().includes('cockpit')) {
      addAlert(`High interest in ${name}`, 'high');
    }
  }

  return (
    <div className="container-sim">
      <div className="header-sim card">
        <h2>🛫 Aviation Security Simulator</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 12, color: '#333' }}>{systemStatus}</div>
          </div>
          <div className={`status-dot ${statusDotAlert ? 'alert' : ''}`} />
        </div>
      </div>

      <div className="main-grid">
        <div className="card">
          <h3>📊 Sensor Monitoring</h3>
          <div className="sensor-grid" style={{ marginTop: 12 }}>
            <div className="sensor-item">
              <span>Door Status</span>
              <span className={`sensor-value ${sensors.doorStatus.includes('Unlocked') ? 'danger' : ''}`}>
                {sensors.doorStatus}
              </span>
            </div>
            <div className="sensor-item">
              <span>Motion</span>
              <span className={`sensor-value ${sensors.motionStatus.includes('Detected') ? 'warning' : ''}`}>
                {sensors.motionStatus}
              </span>
            </div>
            <div className="sensor-item">
              <span>Fingerprint</span>
              <span className={`sensor-value ${sensors.fingerprintStatus.includes('Unauthorized') ? 'danger' : ''}`}>
                {sensors.fingerprintStatus}
              </span>
            </div>
            <div className="sensor-item">
              <span>Audio Level</span>
              <span className={`sensor-value ${sensors.audioLevel.includes('Critical') ? 'danger' : ''}`}>
                {sensors.audioLevel}
              </span>
            </div>
            <div className="sensor-item">
              <span>Air Quality</span>
              <span className={`sensor-value ${sensors.airQuality.includes('Poor') ? 'warning' : ''}`}>
                {sensors.airQuality}
              </span>
            </div>
            <div className="sensor-item">
              <span>Temperature</span>
              <span className="sensor-value">{sensors.temperature}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h3>🚨 Alert Log</h3>
          <div style={{ maxHeight: 300, overflowY: 'auto', marginTop: 12 }}>
            {alerts.map(a => (
              <div
                key={a.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: 10,
                  marginBottom: 8,
                  background: a.priority === 'high'
                    ? '#f8d7da'
                    : a.resolved
                      ? '#d4edda'
                      : '#fff3cd',
                  borderRadius: 6
                }}
              >
                <div>{a.text}</div>
                <small style={{ color: '#666' }}>{a.time}</small>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3>📈 System Analytics</h3>
          <div style={{
            height: 200,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '2px dashed #dee2e6',
            borderRadius: 8,
            marginTop: 12
          }}>
            <div style={{ textAlign: 'center', color: '#666' }}>
              Real-time Data Visualization (placeholder)
            </div>
          </div>
        </div>
      </div>

      <div className="controls">
        <button className="btn btn-primary" onClick={startSimulation}>Start Training</button>
        <button className="btn btn-warning" onClick={triggerScenario}>Hijack Scenario</button>
        <button className="btn btn-danger" onClick={emergencyAlert}>Emergency Alert</button>
        <button className="btn btn-success" onClick={resetSystem}>Reset System</button>
      </div>

      <div className="bottom-grid" style={{ marginTop: 18 }}>
        <div className="simulation-area card">
          <h3>✈️ Aircraft Simulation — Boeing 737 Layout</h3>
          <div className="aircraft-layout">
            <div className="aircraft-sections" style={{ marginTop: 12 }}>
              {sectionsList.map((sec, idx) => (
                <div
                  key={idx}
                  className="section"
                  onClick={() => clickSection(sec)}
                  style={{ cursor: 'pointer' }}
                >
                  {sec}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <h3>👥 Active Trainees</h3>
          <div style={{ marginTop: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: 10, background: '#f8f9fa', borderRadius: 6, marginBottom: 8 }}>
              <div>Kunal Gowda</div><div style={{ background: '#d4edda', padding: '4px 8px', borderRadius: 4 }}>Active</div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: 10, background: '#f8f9fa', borderRadius: 6, marginBottom: 8 }}>
              <div>Spandan Gowda</div><div style={{ background: '#d4edda', padding: '4px 8px', borderRadius: 4 }}>Active</div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: 10, background: '#f8f9fa', borderRadius: 6, marginBottom: 8 }}>
              <div>Shashi Kumar</div><div style={{ background: '#fff3cd', padding: '4px 8px', borderRadius: 4 }}>Standby</div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: 10, background: '#f8f9fa', borderRadius: 6 }}>
              <div>Air Marshal 01</div><div style={{ background: '#d4edda', padding: '4px 8px', borderRadius: 4 }}>Monitoring</div>
            </div>
          </div>
        </div>
      </div>

      {isEmergencyActive && (
        <div className="emergency-overlay">
          <div className="emergency-content">
            <h2>🚨 EMERGENCY ALERT</h2>
            <p>Potential security threat detected! All personnel report to stations immediately.</p>
            <div style={{ marginTop: 12 }}>
              <button className="btn btn-danger" onClick={clearEmergency}>Acknowledge</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
