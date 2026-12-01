import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import AdminLayout from '../../components/admin/AdminLayout';

const ALL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function AdminSettingsPage() {
  const { settings, updateSettings } = useApp();
  const [form, setForm] = useState({
    ...settings,
    phonesText: settings.phones.join(', '),
  });
  const [savedMsg, setSavedMsg] = useState('');

  const toggleDay = (day) => {
    setForm((prev) => {
      const exists = prev.operatingDays.includes(day);
      return {
        ...prev,
        operatingDays: exists
          ? prev.operatingDays.filter((d) => d !== day)
          : [...prev.operatingDays, day],
      };
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings({
      businessName: form.businessName.trim(),
      slogan: form.slogan.trim(),
      tagline: form.tagline.trim(),
      phones: form.phonesText.split(',').map((p) => p.trim()).filter(Boolean),
      location: form.location.trim(),
      openingTime: form.openingTime,
      closingTime: form.closingTime,
      operatingDays: form.operatingDays,
      isTemporarilyClosed: form.isTemporarilyClosed,
      closureReason: form.closureReason.trim(),
      deliveryEnabled: form.deliveryEnabled,
      deliveryFee: Number(form.deliveryFee) || 0,
    });
    setSavedMsg('Business settings & hours updated successfully.');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  return (
    <AdminLayout>
      <h2 style={{ marginBottom: 16 }}>Business Settings & Operating Hours</h2>

      {savedMsg && <div className="alert alert-success" style={{ marginBottom: 16 }}>{savedMsg}</div>}

      <form className="card" style={{ padding: 20, maxWidth: 680 }} onSubmit={handleSave}>
        <div className="form-group">
          <label className="form-label">Business Name</label>
          <input
            type="text"
            className="form-control"
            value={form.businessName}
            onChange={(e) => setForm({ ...form, businessName: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Slogan</label>
          <input
            type="text"
            className="form-control"
            value={form.slogan}
            onChange={(e) => setForm({ ...form, slogan: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Contact Phone Numbers (comma-separated)</label>
          <input
            type="text"
            className="form-control"
            value={form.phonesText}
            onChange={(e) => setForm({ ...form, phonesText: e.target.value })}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="form-group">
            <label className="form-label">Opening Time (Lagos)</label>
            <input
              type="time"
              className="form-control"
              value={form.openingTime}
              onChange={(e) => setForm({ ...form, openingTime: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Closing Time (Lagos)</label>
            <input
              type="time"
              className="form-control"
              value={form.closingTime}
              onChange={(e) => setForm({ ...form, closingTime: e.target.value })}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Operating Days</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {ALL_DAYS.map((day) => (
              <button
                key={day}
                type="button"
                className={`btn btn-sm ${form.operatingDays.includes(day) ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => toggleDay(day)}
              >
                {day.slice(0, 3)}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 12 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem' }}>
            <input
              type="checkbox"
              checked={form.deliveryEnabled}
              onChange={(e) => setForm({ ...form, deliveryEnabled: e.target.checked })}
            />
            Enable Campus Delivery
          </label>

          <div className="form-group">
            <label className="form-label">Delivery Fee (₦)</label>
            <input
              type="number"
              className="form-control"
              value={form.deliveryFee}
              onChange={(e) => setForm({ ...form, deliveryFee: e.target.value })}
            />
          </div>
        </div>

        <div className="form-group" style={{ marginTop: 8 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem', color: 'var(--danger)', fontWeight: 600 }}>
            <input
              type="checkbox"
              checked={form.isTemporarilyClosed}
              onChange={(e) => setForm({ ...form, isTemporarilyClosed: e.target.checked })}
            />
            Temporarily Close Ordering (Admin Override)
          </label>
        </div>

        {form.isTemporarilyClosed && (
          <div className="form-group">
            <label className="form-label">Closure Reason</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Closed for campus holiday"
              value={form.closureReason}
              onChange={(e) => setForm({ ...form, closureReason: e.target.value })}
            />
          </div>
        )}

        <button type="submit" className="btn btn-primary" style={{ marginTop: 10 }}>
          Save Settings
        </button>
      </form>
    </AdminLayout>
  );
}
