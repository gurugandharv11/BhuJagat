import React, { useEffect, useState } from 'react';
import { ShieldCheck, Check, X, AlertTriangle, Users, FileText, History } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../services/api';
import { pickText } from '../i18n/translations';

export const AdminPage: React.FC = () => {
  const { lang, user, setAuthModalOpen } = useApp();
  const [analytics, setAnalytics] = useState<any>(null);
  const [listings, setListings] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [tab, setTab] = useState<'moderation' | 'reports' | 'users' | 'audit'>('moderation');
  const [msg, setMsg] = useState('');

  const loadAll = () => {
    if (!user || (user.role !== 'ADMIN' && user.role !== 'VERIFIER')) return;
    apiRequest('/admin/analytics').then(setAnalytics).catch(() => {});
    apiRequest('/admin/listings').then((r) => setListings(r.listings)).catch(() => {});
    apiRequest('/admin/fraud-reports').then((r) => setReports(r.reports)).catch(() => {});
    apiRequest('/admin/audit-logs').then((r) => setLogs(r.logs)).catch(() => {});
    if (user.role === 'ADMIN') {
      apiRequest('/admin/users').then((r) => setUsers(r.users)).catch(() => {});
    }
  };

  useEffect(() => {
    document.title = 'Admin Moderation Panel — BhuJagat';
    loadAll();
  }, [user]);

  if (!user || (user.role !== 'ADMIN' && user.role !== 'VERIFIER')) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="bhu-card p-8 space-y-4">
          <ShieldCheck className="mx-auto h-12 w-12 text-amber-700" />
          <h1 className="text-xl font-extrabold text-bhu-950">{pickText(lang, 'एडमिन अनुमति आवश्यक', 'Admin / Verifier Role Required')}</h1>
          <p className="text-xs text-slate-600">{pickText(lang, 'परीक्षण हेतु लॉग-इन विंडो में "एडमिन" डेमो खाता चुनें।', 'Sign in using the Admin demo button in the login modal to review moderation queues.')}</p>
          <button type="button" onClick={() => setAuthModalOpen(true)} className="bhu-btn-primary w-full">{pickText(lang, 'लॉग-इन करें', 'Sign In')}</button>
        </div>
      </div>
    );
  }

  const moderate = async (id: string, status: string, verificationLevel?: string) => {
    await apiRequest(`/admin/listings/${id}/moderate`, {
      method: 'PATCH',
      body: JSON.stringify({ status, verificationLevel, note: `Moderated by ${user.name}` }),
    });
    setMsg(`Listing updated to ${status}`);
    loadAll();
  };

  const updateReport = async (id: string, status: string) => {
    await apiRequest(`/admin/fraud-reports/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
    setMsg(`Report marked ${status}`);
    loadAll();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-bhu-950 flex items-center gap-2">
          <ShieldCheck className="h-7 w-7 text-bhu-700" />
          {pickText(lang, 'एडमिन मॉडरेशन एवं सुरक्षा पैनल', 'Admin Moderation, Verification & Audit Panel')}
        </h1>
        <p className="text-xs text-slate-600">Logged in as <strong>{user.name}</strong> ({user.role})</p>
      </div>

      {msg && <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2 text-xs font-bold text-emerald-900">{msg}</div>}

      {analytics && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Users', val: analytics.totalUsers },
            { label: 'Active Listings', val: analytics.activeListings },
            { label: 'Pending Review', val: analytics.pendingReview },
            { label: 'Open Fraud Reports', val: analytics.openFraudReports },
            { label: 'Land Record Searches', val: analytics.landRecordSearches },
            { label: 'Buyer Requirements', val: analytics.reverseRequirements },
            { label: 'Enquiries', val: analytics.totalEnquiries },
            { label: 'Total Listings', val: analytics.totalListings },
          ].map((k) => (
            <div key={k.label} className="bhu-card p-4">
              <div className="text-2xl font-extrabold text-bhu-900">{k.val}</div>
              <div className="text-xs font-semibold text-slate-600">{k.label}</div>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'moderation', label: 'Listing Moderation', Icon: FileText },
          { id: 'reports', label: 'Fraud Reports', Icon: AlertTriangle },
          { id: 'users', label: 'Users & Roles', Icon: Users },
          { id: 'audit', label: 'Audit Logs', Icon: History },
        ].map(({ id, label, Icon }) => (
          <button key={id} type="button" onClick={() => setTab(id as any)} className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold border ${tab === id ? 'bg-bhu-700 text-white border-bhu-700' : 'bg-white text-slate-700 border-slate-200'}`}>
            <Icon className="h-3.5 w-3.5" /> {label}
          </button>
        ))}
      </div>

      <div className="bhu-card p-5 overflow-x-auto">
        {tab === 'moderation' && (
          <table className="w-full text-left text-xs min-w-[700px]">
            <thead className="border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2 pr-3">Code</th>
                <th className="py-2 pr-3">Title & District</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3">Verification</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {listings.map((l) => (
                <tr key={l.id}>
                  <td className="py-3 pr-3 font-bold">{l.code}</td>
                  <td className="py-3 pr-3"><div className="font-bold">{l.title_en}</div><div className="text-slate-500">{l.district_name_en} • {l.seller_name}</div></td>
                  <td className="py-3 pr-3"><span className={`rounded-full px-2.5 py-0.5 font-bold ${l.status === 'PENDING_REVIEW' ? 'bg-amber-100 text-amber-900' : l.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-100 text-slate-700'}`}>{l.status}</span></td>
                  <td className="py-3 pr-3">{l.verification_level}</td>
                  <td className="py-3 flex gap-1.5">
                    <button type="button" onClick={() => moderate(l.id, 'ACTIVE', 'REVIEW_IN_PROGRESS')} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-white font-bold hover:bg-emerald-700"><Check className="h-3.5 w-3.5" /> Approve</button>
                    <button type="button" onClick={() => moderate(l.id, 'CHANGES_REQUESTED')} className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1.5 text-white font-bold">Request Changes</button>
                    <button type="button" onClick={() => moderate(l.id, 'REJECTED')} className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1.5 text-white font-bold"><X className="h-3.5 w-3.5" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'reports' && (
          reports.length === 0 ? <p className="text-xs text-slate-500">No fraud reports submitted yet.</p> : (
            <div className="space-y-3">
              {reports.map((r) => (
                <div key={r.id} className="rounded-xl border border-slate-200 p-4 text-xs flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-extrabold text-rose-800">{r.reason} ({r.property_code || 'General'})</div>
                    <div className="text-slate-700">{r.details}</div>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => updateReport(r.id, 'INVESTIGATING')} className="bhu-btn-soft !min-h-[34px] text-xs">Investigate</button>
                    <button type="button" onClick={() => updateReport(r.id, 'RESOLVED')} className="bhu-btn-primary !min-h-[34px] text-xs">Resolve</button>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {tab === 'users' && (
          <table className="w-full text-left text-xs min-w-[500px]">
            <thead className="border-b border-slate-200 text-slate-600">
              <tr><th className="py-2">Name</th><th className="py-2">Phone</th><th className="py-2">Role</th><th className="py-2">KYC</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}><td className="py-2.5 font-bold">{u.name}</td><td className="py-2.5">{u.phone}</td><td className="py-2.5">{u.role}</td><td className="py-2.5">{u.kyc_status}</td></tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'audit' && (
          <div className="space-y-2 text-xs">
            {logs.map((lg) => (
              <div key={lg.id} className="rounded-lg bg-slate-50 border border-slate-200 p-2.5 flex flex-wrap justify-between gap-2">
                <span><strong>{lg.action}</strong> • {lg.target_type}:{lg.target_id} • by {lg.actor_name || 'System'}</span>
                <span className="text-slate-500">{lg.created_at}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
