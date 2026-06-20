import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DoorOpen,
  Plus,
  AlertCircle,
  Search,
  Layers,
  Users,
  Loader2,
  ChevronRight,
} from 'lucide-react';

const ROOMS_API_URL = 'https://campusweb-fsfqerb9aqbca6c0.italynorth-01.azurewebsites.net/api/Rooms';

export default function Rooms() {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [floorFilter, setFloorFilter] = useState('all');

  // Modal state: 'add' | null (edit removed — list is now view + add only)
  const [modalMode, setModalMode] = useState(null);
  const [formData, setFormData] = useState({ id: null, roomName: '', floor: '', capacity: '' });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [toast, setToast] = useState(null);

  // ---- Styles, aligned with LoginPage / DBV2 index.css ----
  const styles = {
    page: {
      minHeight: '100vh',
      width: '100%',
      background: '#020c1b',
      color: '#ddeeff',
      fontFamily: "'Sora', sans-serif",
      position: 'relative',
      overflow: 'hidden',
      padding: '40px 32px 60px',
    },
    glow1: {
      position: 'absolute',
      width: '600px',
      height: '600px',
      borderRadius: '50%',
      background: 'radial-gradient(circle, rgba(26, 111, 212, 0.08) 0%, rgba(2, 12, 27, 0) 70%)',
      top: '-10%',
      left: '-10%',
      pointerEvents: 'none',
    },
    glow2: {
      position: 'absolute',
      width: '600px',
      height: '600px',
      borderRadius: '50%',
      background: 'radial-gradient(circle, rgba(14, 165, 233, 0.08) 0%, rgba(2, 12, 27, 0) 70%)',
      bottom: '-10%',
      right: '-10%',
      pointerEvents: 'none',
    },
    scanlines: {
      position: 'absolute',
      inset: 0,
      background: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%)',
      backgroundSize: '100% 4px',
      pointerEvents: 'none',
      opacity: 0.15,
    },
    content: {
      position: 'relative',
      zIndex: 5,
      maxWidth: '1100px',
      margin: '0 auto',
    },
    headerRow: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      flexWrap: 'wrap',
      gap: '16px',
      marginBottom: '28px',
    },
    headerLeft: {
      display: 'flex',
      alignItems: 'center',
      gap: '14px',
    },
    logoBox: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '48px',
      height: '48px',
      borderRadius: '12px',
      background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.15) 0%, rgba(26, 111, 212, 0.15) 100%)',
      border: '1px solid rgba(14, 165, 233, 0.3)',
      boxShadow: '0 0 20px rgba(14, 165, 233, 0.25)',
      flexShrink: 0,
    },
    title: {
      fontSize: '22px',
      fontWeight: 600,
      letterSpacing: '0.5px',
      margin: 0,
      background: 'linear-gradient(135deg, #0ea5e9 0%, #1a6fd4 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
    },
    subtitle: {
      fontSize: '11px',
      color: '#6a9ac4',
      textTransform: 'uppercase',
      letterSpacing: '0.8px',
      margin: '2px 0 0',
    },
    addButton: {
      background: 'linear-gradient(135deg, #0ea5e9 0%, #1a6fd4 100%)',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      padding: '11px 18px',
      fontSize: '13px',
      fontWeight: 600,
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      boxShadow: '0 4px 15px rgba(26, 111, 212, 0.3)',
      transition: 'all 0.2s',
      fontFamily: "'Sora', sans-serif",
    },
    toolsRow: {
      display: 'flex',
      gap: '12px',
      marginBottom: '20px',
      flexWrap: 'wrap',
    },
    searchBox: {
      position: 'relative',
      flex: '1 1 260px',
      display: 'flex',
      alignItems: 'center',
    },
    searchIcon: {
      position: 'absolute',
      left: '12px',
      color: '#2d4a6a',
      pointerEvents: 'none',
    },
    searchInput: {
      width: '100%',
      padding: '10px 12px 10px 36px',
      background: '#04122a',
      border: '1px solid rgba(30, 100, 200, 0.25)',
      borderRadius: '8px',
      color: '#ddeeff',
      fontSize: '13px',
      outline: 'none',
      fontFamily: "'Sora', sans-serif",
      transition: 'all 0.2s',
    },
    floorSelect: {
      padding: '10px 14px',
      background: '#04122a',
      border: '1px solid rgba(30, 100, 200, 0.25)',
      borderRadius: '8px',
      color: '#ddeeff',
      fontSize: '13px',
      outline: 'none',
      fontFamily: "'Sora', sans-serif",
      cursor: 'pointer',
    },
    panel: {
      background: '#061223',
      border: '1px solid rgba(30, 100, 200, 0.2)',
      borderRadius: '16px',
      boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6), 0 0 40px rgba(26, 111, 212, 0.12)',
      overflow: 'hidden',
    },
    tableWrap: {
      overflowX: 'auto',
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      fontSize: '13px',
    },
    th: {
      textAlign: 'left',
      padding: '14px 20px',
      fontSize: '10px',
      color: '#6a9ac4',
      textTransform: 'uppercase',
      letterSpacing: '0.6px',
      fontWeight: 600,
      borderBottom: '1px solid rgba(30, 100, 200, 0.2)',
      background: 'rgba(14, 165, 233, 0.04)',
    },
    td: {
      padding: '14px 20px',
      borderBottom: '1px solid rgba(30, 100, 200, 0.1)',
      color: '#ddeeff',
    },
    roomNameCell: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      fontWeight: 600,
    },
    badge: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '5px',
      padding: '3px 10px',
      borderRadius: '20px',
      fontSize: '11px',
      fontWeight: 500,
      background: 'rgba(14, 165, 233, 0.1)',
      color: '#5fb8e8',
      border: '1px solid rgba(14, 165, 233, 0.25)',
    },
    emptyState: {
      padding: '60px 20px',
      textAlign: 'center',
      color: '#6a9ac4',
    },
    emptyIcon: {
      width: '52px',
      height: '52px',
      borderRadius: '14px',
      background: 'rgba(14, 165, 233, 0.08)',
      border: '1px solid rgba(14, 165, 233, 0.2)',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: '14px',
    },
    emptyTitle: {
      fontSize: '14px',
      color: '#ddeeff',
      fontWeight: 600,
      marginBottom: '4px',
    },
    emptyText: {
      fontSize: '12px',
      color: '#6a9ac4',
    },
    errorBox: {
      background: 'rgba(220, 38, 38, 0.08)',
      border: '1px solid rgba(220, 38, 38, 0.25)',
      borderRadius: '8px',
      padding: '10px 12px',
      display: 'flex',
      alignItems: 'flex-start',
      gap: '8px',
      fontSize: '12px',
      color: '#fca5a5',
      lineHeight: '1.4',
      marginBottom: '16px',
    },
    loadingWrap: {
      padding: '70px 20px',
      textAlign: 'center',
      color: '#6a9ac4',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '12px',
      fontSize: '12px',
    },
    spin: {
      animation: 'rooms-spin 0.9s linear infinite',
    },
    // Modal
    overlay: {
      position: 'fixed',
      inset: 0,
      background: 'rgba(2, 8, 18, 0.7)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 100,
      padding: '20px',
    },
    modal: {
      width: '420px',
      maxWidth: '100%',
      background: '#061223',
      border: '1px solid rgba(30, 100, 200, 0.25)',
      borderRadius: '16px',
      padding: '28px',
      boxShadow: '0 25px 60px rgba(0, 0, 0, 0.65), 0 0 40px rgba(26, 111, 212, 0.15)',
      animation: 'rooms-fadeUp 0.25s both',
    },
    modalHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '20px',
    },
    modalTitle: {
      fontSize: '16px',
      fontWeight: 600,
      color: '#ddeeff',
      margin: 0,
    },
    closeBtn: {
      background: 'none',
      border: 'none',
      color: '#6a9ac4',
      cursor: 'pointer',
      display: 'flex',
      padding: '4px',
    },
    fieldGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: '6px',
      marginBottom: '16px',
    },
    label: {
      fontSize: '10px',
      color: '#6a9ac4',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      fontWeight: 500,
    },
    input: {
      width: '100%',
      padding: '11px 14px',
      background: '#04122a',
      border: '1px solid rgba(30, 100, 200, 0.25)',
      borderRadius: '8px',
      color: '#ddeeff',
      fontSize: '13px',
      outline: 'none',
      fontFamily: "'Sora', sans-serif",
      transition: 'all 0.2s',
      boxSizing: 'border-box',
    },
    modalActions: {
      display: 'flex',
      gap: '10px',
      marginTop: '6px',
    },
    cancelBtn: {
      flex: 1,
      background: 'transparent',
      border: '1px solid rgba(30, 100, 200, 0.25)',
      color: '#6a9ac4',
      borderRadius: '8px',
      padding: '11px',
      fontSize: '13px',
      fontWeight: 600,
      cursor: 'pointer',
      fontFamily: "'Sora', sans-serif",
    },
    saveBtn: {
      flex: 1,
      background: 'linear-gradient(135deg, #0ea5e9 0%, #1a6fd4 100%)',
      border: 'none',
      color: 'white',
      borderRadius: '8px',
      padding: '11px',
      fontSize: '13px',
      fontWeight: 600,
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      fontFamily: "'Sora', sans-serif",
      boxShadow: '0 4px 15px rgba(26, 111, 212, 0.3)',
    },
    saveBtnDisabled: {
      background: '#0d2040',
      color: '#2d4a6a',
      cursor: 'not-allowed',
      boxShadow: 'none',
    },
    // Toast
    toast: {
      position: 'fixed',
      bottom: '28px',
      left: '50%',
      transform: 'translateX(-50%)',
      background: '#061223',
      border: '1px solid rgba(14, 165, 233, 0.3)',
      borderRadius: '10px',
      padding: '12px 20px',
      fontSize: '13px',
      color: '#ddeeff',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
      zIndex: 200,
      animation: 'rooms-fadeUp 0.25s both',
    },
    toastError: {
      border: '1px solid rgba(220, 38, 38, 0.3)',
    },
  };

  const focusOn = (e) => {
    e.target.style.borderColor = '#0ea5e9';
    e.target.style.boxShadow = '0 0 10px rgba(14, 165, 233, 0.2)';
  };
  const blurOff = (e) => {
    e.target.style.borderColor = 'rgba(30, 100, 200, 0.25)';
    e.target.style.boxShadow = 'none';
  };

  // ---- Data fetching ----
  const fetchRooms = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(ROOMS_API_URL, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        throw new Error(`Failed to load rooms (HTTP ${res.status})`);
      }
      const data = await res.json();
      setRooms(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Network error: could not reach the rooms service.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  // ---- Derived list ----
  const floors = useMemo(() => {
    const unique = Array.from(new Set(rooms.map((r) => r.floor))).sort((a, b) => a - b);
    return unique;
  }, [rooms]);

  const filteredRooms = useMemo(() => {
    return rooms
      .filter((r) => (floorFilter === 'all' ? true : String(r.floor) === String(floorFilter)))
      .filter((r) => r.roomName?.toLowerCase().includes(search.trim().toLowerCase()))
      .sort((a, b) => a.floor - b.floor || a.roomName.localeCompare(b.roomName));
  }, [rooms, search, floorFilter]);

  // ---- Modal helpers ----
  const openAddModal = () => {
    setFormData({ id: null, roomName: '', floor: '', capacity: '' });
    setFormError('');
    setModalMode('add');
  };

  const closeModal = () => {
    setModalMode(null);
    setFormError('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const roomName = formData.roomName.trim();
    const floor = Number(formData.floor);
    const capacity = Number(formData.capacity);

    if (!roomName) {
      setFormError('Room name is required.');
      return;
    }
    if (formData.floor === '' || Number.isNaN(floor)) {
      setFormError('Floor must be a number.');
      return;
    }
    if (formData.capacity === '' || Number.isNaN(capacity) || capacity < 0) {
      setFormError('Capacity must be a non-negative number.');
      return;
    }

    setSaving(true);
    setFormError('');

    const payload = { roomName, floor, capacity };

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(ROOMS_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        let errorData = {};
        try {
          errorData = await res.json();
        } catch (_) {}
        throw new Error(errorData.message || `Add failed (HTTP ${res.status})`);
      }

      await fetchRooms();
      setToast({ type: 'success', message: 'Room added.' });
      closeModal();
    } catch (err) {
      setFormError(err.message || 'Network error: could not save the room.');
    } finally {
      setSaving(false);
    }
  };

  const goToRoom = (room) => navigate(`/room/${room.id}`);

  return (
    <div style={styles.page}>
      <style>{`
        @keyframes rooms-fadeUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes rooms-spin {
          to { transform: rotate(360deg); }
        }
        .rooms-row:hover {
          background: rgba(14, 165, 233, 0.06);
        }
        .rooms-add-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(26, 111, 212, 0.45) !important;
        }
      `}</style>

      <div style={styles.glow1} />
      <div style={styles.glow2} />
      <div style={styles.scanlines} />

      <div style={styles.content}>
        <div style={styles.headerRow}>
          <div style={styles.headerLeft}>
            <div style={styles.logoBox}>
              <DoorOpen size={24} color="#0ea5e9" />
            </div>
            <div>
              <h1 style={styles.title}>Rooms</h1>
              <p style={styles.subtitle}>Block D · Room Inventory</p>
            </div>
          </div>
          <button
            type="button"
            className="rooms-add-btn"
            style={styles.addButton}
            onClick={openAddModal}
          >
            <Plus size={16} />
            <span>Add Room</span>
          </button>
        </div>

        {error && (
          <div style={styles.errorBox}>
            <AlertCircle size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
            <span>{error}</span>
          </div>
        )}

        <div style={styles.toolsRow}>
          <div style={styles.searchBox}>
            <Search size={14} style={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search by room name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={styles.searchInput}
              onFocus={focusOn}
              onBlur={blurOff}
            />
          </div>
          <select
            value={floorFilter}
            onChange={(e) => setFloorFilter(e.target.value)}
            style={styles.floorSelect}
          >
            <option value="all">All floors</option>
            {floors.map((f) => (
              <option key={f} value={f}>
                Floor {f}
              </option>
            ))}
          </select>
        </div>

        <div style={styles.panel}>
          {loading ? (
            <div style={styles.loadingWrap}>
              <Loader2 size={22} style={styles.spin} />
              <span>Loading rooms...</span>
            </div>
          ) : filteredRooms.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>
                <DoorOpen size={24} color="#0ea5e9" />
              </div>
              <div style={styles.emptyTitle}>
                {rooms.length === 0 ? 'No rooms yet' : 'No rooms match your filters'}
              </div>
              <div style={styles.emptyText}>
                {rooms.length === 0
                  ? 'Add your first room to get started.'
                  : 'Try a different search term or floor.'}
              </div>
            </div>
          ) : (
            <div style={styles.tableWrap}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Room</th>
                    <th style={styles.th}>Floor</th>
                    <th style={styles.th}>Capacity</th>
                    <th style={{ ...styles.th, width: '32px' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRooms.map((room) => (
                    <tr
                      key={room.id}
                      className="rooms-row"
                      onClick={() => goToRoom(room)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td style={styles.td}>
                        <div style={styles.roomNameCell}>
                          <DoorOpen size={15} color="#0ea5e9" />
                          {room.roomName}
                        </div>
                      </td>
                      <td style={styles.td}>
                        <span style={styles.badge}>
                          <Layers size={11} />
                          Floor {room.floor}
                        </span>
                      </td>
                      <td style={styles.td}>
                        <span style={styles.badge}>
                          <Users size={11} />
                          {room.capacity}
                        </span>
                      </td>
                      <td style={{ ...styles.td, textAlign: 'right' }}>
                        <ChevronRight size={16} color="#2d4a6a" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit modal */}
      {modalMode && (
        <div style={styles.overlay} onClick={closeModal}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>Add Room</h2>
              <button type="button" style={styles.closeBtn} onClick={closeModal}>
                <X size={18} />
              </button>
            </div>

            {formError && (
              <div style={styles.errorBox}>
                <AlertCircle size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSave}>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Room Name</label>
                <input
                  type="text"
                  placeholder="e.g. B202"
                  value={formData.roomName}
                  onChange={(e) => setFormData({ ...formData, roomName: e.target.value })}
                  style={styles.input}
                  onFocus={focusOn}
                  onBlur={blurOff}
                  disabled={saving}
                  autoFocus
                />
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <div style={{ ...styles.fieldGroup, flex: 1 }}>
                  <label style={styles.label}>Floor</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={formData.floor}
                    onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                    style={styles.input}
                    onFocus={focusOn}
                    onBlur={blurOff}
                    disabled={saving}
                  />
                </div>
                <div style={{ ...styles.fieldGroup, flex: 1 }}>
                  <label style={styles.label}>Capacity</label>
                  <input
                    type="number"
                    placeholder="0"
                    min="0"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                    style={styles.input}
                    onFocus={focusOn}
                    onBlur={blurOff}
                    disabled={saving}
                  />
                </div>
              </div>

              <div style={styles.modalActions}>
                <button type="button" style={styles.cancelBtn} onClick={closeModal} disabled={saving}>
                  Cancel
                </button>
                <button
                  type="submit"
                  style={saving ? { ...styles.saveBtn, ...styles.saveBtnDisabled } : styles.saveBtn}
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <Loader2 size={14} style={styles.spin} />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Add Room</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div style={{ ...styles.toast, ...(toast.type === 'error' ? styles.toastError : {}) }}>
          {toast.message}
        </div>
      )}
    </div>
  );
}
