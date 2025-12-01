import React, { useState, useEffect } from 'react';
import { Users, CheckCircle, XCircle, Plus, Edit, Trash2, Shield, Clock, AlertTriangle, UserCheck, UserX } from 'lucide-react';
import { storage, STORAGE_KEYS } from '../utils/storage';

export default function CrewVerification(){
  const defaultCrew = [
    { 
      id: 1, 
      name: "Captain Roberts", 
      role: "Pilot", 
      verified: true, 
      clearance: "Level 5", 
      lastVerified: "2024-01-15T10:30:00Z",
      status: "active",
      experience: "15 years",
      certifications: ["ATP", "Type Rating 737", "Security Clearance"]
    },
    { 
      id: 2, 
      name: "Officer Martinez", 
      role: "Co-Pilot", 
      verified: true, 
      clearance: "Level 4", 
      lastVerified: "2024-01-15T10:25:00Z",
      status: "active",
      experience: "8 years",
      certifications: ["CPL", "Type Rating 737", "Security Clearance"]
    },
    { 
      id: 3, 
      name: "Sarah Wilson", 
      role: "Flight Attendant", 
      verified: true, 
      clearance: "Level 3", 
      lastVerified: "2024-01-15T10:20:00Z",
      status: "active",
      experience: "5 years",
      certifications: ["Cabin Crew", "First Aid", "Security Training"]
    },
    { 
      id: 4, 
      name: "Mike Johnson", 
      role: "Flight Engineer", 
      verified: false, 
      clearance: "Level 4", 
      lastVerified: "2024-01-14T16:45:00Z",
      status: "pending",
      experience: "12 years",
      certifications: ["A&P License", "Type Rating 737", "Security Clearance"]
    }
  ];

  const [crew, setCrew] = useState(() => {
    return storage.load(STORAGE_KEYS.CREW_DATA, defaultCrew);
  });

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [newMember, setNewMember] = useState({
    name: '',
    role: '',
    clearance: 'Level 1',
    experience: '',
    certifications: []
  });

  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');

  // Save to localStorage whenever crew data changes
  useEffect(() => {
    storage.save(STORAGE_KEYS.CREW_DATA, crew);
  }, [crew]);

  useEffect(() => {
    // Auto-verify crew members periodically (simulation)
    const interval = setInterval(() => {
      setCrew(prev => prev.map(member => {
        if (member.verified && Math.random() > 0.95) {
          return {
            ...member,
            lastVerified: new Date().toISOString(),
            status: Math.random() > 0.9 ? 'alert' : 'active'
          };
        }
        return member;
      }));
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const toggleVerification = (id) => {
    setCrew(prev => prev.map(m => 
      m.id === id ? {
        ...m, 
        verified: !m.verified,
        lastVerified: new Date().toISOString(),
        status: !m.verified ? 'active' : 'pending'
      } : m
    ));
  };

  const addMember = () => {
    if (newMember.name && newMember.role) {
      const member = {
        id: Date.now(),
        ...newMember,
        verified: false,
        lastVerified: new Date().toISOString(),
        status: 'pending'
      };
      setCrew(prev => [...prev, member]);
      setNewMember({ name: '', role: '', clearance: 'Level 1', experience: '', certifications: [] });
      setShowAddForm(false);
    }
  };

  const removeMember = (id) => {
    setCrew(prev => prev.filter(m => m.id !== id));
  };

  const updateMember = (id, updates) => {
    setCrew(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
    setEditingMember(null);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#10b981';
      case 'pending': return '#f59e0b';
      case 'alert': return '#ef4444';
      case 'inactive': return '#6b7280';
      default: return '#6b7280';
    }
  };

  const getClearanceColor = (clearance) => {
    const level = parseInt(clearance.split(' ')[1]);
    if (level >= 5) return '#dc2626';
    if (level >= 4) return '#f59e0b';
    if (level >= 3) return '#3b82f6';
    return '#10b981';
  };

  const filteredAndSortedCrew = crew
    .filter(member => {
      if (filter === 'all') return true;
      if (filter === 'verified') return member.verified;
      if (filter === 'pending') return !member.verified;
      if (filter === 'active') return member.status === 'active';
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'role') return a.role.localeCompare(b.role);
      if (sortBy === 'clearance') return parseInt(b.clearance.split(' ')[1]) - parseInt(a.clearance.split(' ')[1]);
      if (sortBy === 'lastVerified') return new Date(b.lastVerified) - new Date(a.lastVerified);
      return 0;
    });

  const formatLastVerified = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`;
    return `${Math.floor(diffMinutes / 1440)}d ago`;
  };

  return (
    <div className="crew-verification">
      <div className="crew-header">
        <h2><Users className="icon" /> Crew Verification & Management</h2>
        <div className="crew-stats">
          <div className="stat-item">
            <span className="stat-number">{crew.filter(m => m.verified).length}</span>
            <span className="stat-label">Verified</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{crew.filter(m => !m.verified).length}</span>
            <span className="stat-label">Pending</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{crew.length}</span>
            <span className="stat-label">Total</span>
          </div>
        </div>
      </div>

      <div className="crew-controls">
        <div className="filter-controls">
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="filter-select">
            <option value="all">All Crew</option>
            <option value="verified">Verified Only</option>
            <option value="pending">Pending Only</option>
            <option value="active">Active Only</option>
          </select>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="filter-select">
            <option value="name">Sort by Name</option>
            <option value="role">Sort by Role</option>
            <option value="clearance">Sort by Clearance</option>
            <option value="lastVerified">Sort by Last Verified</option>
          </select>
        </div>
        <button 
          className="add-member-btn"
          onClick={() => setShowAddForm(true)}
        >
          <Plus size={16} />
          Add Member
        </button>
      </div>

      {showAddForm && (
        <div className="add-member-form">
          <h3>Add New Crew Member</h3>
          <div className="form-grid">
            <input
              type="text"
              placeholder="Full Name"
              value={newMember.name}
              onChange={(e) => setNewMember(prev => ({ ...prev, name: e.target.value }))}
              className="form-input"
            />
            <select
              value={newMember.role}
              onChange={(e) => setNewMember(prev => ({ ...prev, role: e.target.value }))}
              className="form-input"
            >
              <option value="">Select Role</option>
              <option value="Pilot">Pilot</option>
              <option value="Co-Pilot">Co-Pilot</option>
              <option value="Flight Engineer">Flight Engineer</option>
              <option value="Flight Attendant">Flight Attendant</option>
              <option value="Air Marshal">Air Marshal</option>
              <option value="Ground Crew">Ground Crew</option>
            </select>
            <select
              value={newMember.clearance}
              onChange={(e) => setNewMember(prev => ({ ...prev, clearance: e.target.value }))}
              className="form-input"
            >
              <option value="Level 1">Level 1</option>
              <option value="Level 2">Level 2</option>
              <option value="Level 3">Level 3</option>
              <option value="Level 4">Level 4</option>
              <option value="Level 5">Level 5</option>
            </select>
            <input
              type="text"
              placeholder="Experience (e.g., 5 years)"
              value={newMember.experience}
              onChange={(e) => setNewMember(prev => ({ ...prev, experience: e.target.value }))}
              className="form-input"
            />
          </div>
          <div className="form-actions">
            <button onClick={addMember} className="btn-primary">Add Member</button>
            <button onClick={() => setShowAddForm(false)} className="btn-secondary">Cancel</button>
          </div>
        </div>
      )}

      <div className="crew-list">
        {filteredAndSortedCrew.map(member => (
          <div key={member.id} className={`crew-member ${member.verified ? 'verified' : 'pending'} ${member.status}`}>
            <div className="member-info">
              <div className="member-header">
                <div className="member-name">{member.name}</div>
                <div className="member-role">{member.role}</div>
                <div 
                  className="clearance-badge"
                  style={{ backgroundColor: getClearanceColor(member.clearance) }}
                >
                  {member.clearance}
                </div>
              </div>
              <div className="member-details">
                <div className="detail-item">
                  <Clock size={14} />
                  <span>Last verified: {formatLastVerified(member.lastVerified)}</span>
                </div>
                <div className="detail-item">
                  <Shield size={14} />
                  <span>Experience: {member.experience}</span>
                </div>
                <div className="detail-item">
                  <span>Status: </span>
                  <span 
                    className="status-badge"
                    style={{ color: getStatusColor(member.status) }}
                  >
                    {member.status}
                  </span>
                </div>
              </div>
              <div className="certifications">
                {member.certifications.map((cert, index) => (
                  <span key={index} className="cert-badge">{cert}</span>
                ))}
              </div>
            </div>
            <div className="member-actions">
              <div className="verification-status">
                {member.verified ? (
                  <div className="verified-status">
                    <UserCheck size={20} color="#10b981" />
                    <span>Verified</span>
                  </div>
                ) : (
                  <div className="pending-status">
                    <UserX size={20} color="#f59e0b" />
                    <span>Pending</span>
                  </div>
                )}
              </div>
              <div className="action-buttons">
                <button 
                  className={`verify-btn ${member.verified ? 'revoke' : 'verify'}`}
                  onClick={() => toggleVerification(member.id)}
                >
                  {member.verified ? 'Revoke' : 'Verify'}
                </button>
                <button 
                  className="edit-btn"
                  onClick={() => setEditingMember(member.id)}
                >
                  <Edit size={14} />
                </button>
                <button 
                  className="delete-btn"
                  onClick={() => removeMember(member.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {crew.length === 0 && (
        <div className="empty-state">
          <Users size={48} color="#9ca3af" />
          <h3>No crew members found</h3>
          <p>Add your first crew member to get started</p>
        </div>
      )}
    </div>
  );
}
