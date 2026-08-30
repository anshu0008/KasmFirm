import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, MenuItem, Select } from '@mui/material';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [insights, setInsights] = useState([]);
  const [newsletters, setNewsletters] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    const [ins, nls, subs, cons] = await Promise.all([
      api.insights.getAll(),
      api.newsletters.getAll(),
      api.subscribers.getAll(),
      api.consultations.getAll(),
    ]);
    setInsights(ins);
    setNewsletters(nls);
    setSubscribers(subs);
    setConsultations(cons);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    await api.consultations.updateStatus(id, newStatus);
    loadData();
  };

  const activeSubsCount = subscribers.filter((s) => s.status === 'Active').length;
  const publishedInsightsCount = insights.filter((i) => i.status === 'Published').length;
  const scheduledNlCount = newsletters.filter((n) => n.status === 'Scheduled').length;
  const newInquiriesCount = consultations.filter((c) => c.status === 'New').length;

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <div className="w-10 h-10 border-4 border-[#00288e] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Welcome Banner */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#e3e1eb] luxury-card-shadow flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#00288e] mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Active Session • {user?.role}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#131b2e] tracking-tight">
            Welcome back, {user?.name}
          </h1>
          <p className="text-xs text-[#565e74] mt-0.5">
            Manage public financial intelligence publications, newsletter dispatches, and incoming corporate client inquiries.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="contained"
            onClick={() => navigate('/admin/insights/new')}
            className="bg-[#00288e] text-white text-xs font-bold px-4 py-2 rounded-lg shadow-sm"
            startIcon={<span className="material-symbols-outlined text-sm">edit_note</span>}
          >
            New Insight
          </Button>
          <Button
            variant="outlined"
            onClick={() => navigate('/admin/newsletters/new')}
            className="border-[#00288e] text-[#00288e] text-xs font-bold px-4 py-2 rounded-lg hover:bg-[#dde1ff]"
            startIcon={<span className="material-symbols-outlined text-sm">campaign</span>}
          >
            New Newsletter
          </Button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Metric 1 */}
        <div className="bg-white p-6 rounded-2xl border border-[#e3e1eb] luxury-card-shadow flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[#565e74]">Active Subscribers</div>
            <div className="text-3xl font-extrabold text-[#131b2e] mt-1">{activeSubsCount}</div>
            <div className="text-[11px] text-emerald-600 font-semibold mt-0.5">
              +12% this month
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-[#dae2fd] text-[#00288e] flex items-center justify-center">
            <span className="material-symbols-outlined text-2xl">mark_email_read</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white p-6 rounded-2xl border border-[#e3e1eb] luxury-card-shadow flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[#565e74]">Published Articles</div>
            <div className="text-3xl font-extrabold text-[#131b2e] mt-1">{publishedInsightsCount}</div>
            <div className="text-[11px] text-[#565e74] mt-0.5">
              {insights.length} total in system
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-[#f4f2fc] text-[#00288e] flex items-center justify-center">
            <span className="material-symbols-outlined text-2xl">article</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white p-6 rounded-2xl border border-[#e3e1eb] luxury-card-shadow flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[#565e74]">Inquiries Received</div>
            <div className="text-3xl font-extrabold text-[#131b2e] mt-1">{consultations.length}</div>
            <div className="text-[11px] text-amber-600 font-semibold mt-0.5">
              {newInquiriesCount} requiring review
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <span className="material-symbols-outlined text-2xl">contact_phone</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white p-6 rounded-2xl border border-[#e3e1eb] luxury-card-shadow flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[#565e74]">Scheduled Campaigns</div>
            <div className="text-3xl font-extrabold text-[#131b2e] mt-1">{scheduledNlCount}</div>
            <div className="text-[11px] text-[#565e74] mt-0.5">
              {newsletters.filter((n) => n.status === 'Sent').length} already delivered
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-[#dae2fd] text-[#00288e] flex items-center justify-center">
            <span className="material-symbols-outlined text-2xl">schedule_send</span>
          </div>
        </div>
      </div>

      {/* Two Columns: Recent Inquiries & Recent Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Col: Recent Consultation Inquiries */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#e3e1eb] luxury-card-shadow p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-lg text-[#131b2e]">Recent Consultation Requests</h3>
              <p className="text-xs text-[#565e74]">Inquiries submitted from website forms & EmailJS</p>
            </div>
            <Link to="/admin/consultations" className="text-xs font-bold text-[#00288e] hover:underline">
              View All ({consultations.length}) →
            </Link>
          </div>

          <div className="space-y-3">
            {consultations.slice(0, 4).map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl border border-slate-100 bg-[#fbf8ff] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-[#131b2e]">{item.fullName}</span>
                    {item.company && (
                      <span className="text-[11px] text-slate-500 font-medium">({item.company})</span>
                    )}
                  </div>
                  <div className="text-xs text-[#00288e] font-semibold">{item.serviceInterestedIn}</div>
                  <div className="text-[11px] text-[#565e74] line-clamp-1">{item.message}</div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <Select
                    size="small"
                    value={item.status}
                    onChange={(e) => handleStatusChange(item.id, e.target.value)}
                    className="text-xs bg-white h-8"
                    sx={{ fontSize: '11px' }}
                  >
                    <MenuItem value="New">New</MenuItem>
                    <MenuItem value="In Progress">In Progress</MenuItem>
                    <MenuItem value="Contacted">Contacted</MenuItem>
                    <MenuItem value="Completed">Completed</MenuItem>
                  </Select>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Col: Recent Insight Publications */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#e3e1eb] luxury-card-shadow p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-lg text-[#131b2e]">Recent Articles</h3>
              <p className="text-xs text-[#565e74]">Publications on Public Insights Hub</p>
            </div>
            <Link to="/admin/insights" className="text-xs font-bold text-[#00288e] hover:underline">
              Manage Articles →
            </Link>
          </div>

          <div className="space-y-3">
            {insights.slice(0, 4).map((ins) => (
              <div
                key={ins.id}
                className="p-3.5 rounded-xl border border-slate-100 bg-[#fbf8ff] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <span className="text-[10px] font-bold text-[#00288e] uppercase tracking-wider block">
                    {ins.category} • {ins.status}
                  </span>
                  <h4 className="text-xs font-bold text-[#131b2e] truncate mt-0.5">{ins.title}</h4>
                  <p className="text-[10px] text-slate-400">
                    By {ins.author.name} • {ins.readTimeMinutes} min
                  </p>
                </div>
                <Link
                  to={`/admin/insights/edit/${ins.id}`}
                  className="p-1.5 text-slate-500 hover:text-[#00288e] rounded-lg hover:bg-slate-100 flex-shrink-0"
                  title="Edit Article"
                >
                  <span className="material-symbols-outlined text-base">edit</span>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
