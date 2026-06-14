import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Submission, Stats } from '../types';
import { 
  Inbox, 
  CheckCircle2, 
  Clock, 
  Trash2, 
  MessageSquare, 
  Filter, 
  Search, 
  NotebookPen, 
  FileCheck2, 
  PieChart, 
  Users, 
  FileText,
  Mail,
  User,
  Calendar,
  Sparkles,
  RefreshCw
} from 'lucide-react';

interface AdminDashboardProps {
  token: string;
}

export default function AdminDashboard({ token }: AdminDashboardProps) {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Fitering / Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  
  // Selected Submission detail
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [isUpdatingNotes, setIsUpdatingNotes] = useState(false);
  const [notesSuccess, setNotesSuccess] = useState(false);

  // Fetch all data
  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      // Fetch submissions
      const submissionsRes = await fetch('/api/admin/submissions', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!submissionsRes.ok) throw new Error('Failed to retrieve submissions database.');
      const subData = await submissionsRes.json();
      setSubmissions(subData.submissions);

      // Fetch stats
      const statsRes = await fetch('/api/admin/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!statsRes.ok) throw new Error('Failed to retrieve statistics.');
      const statsData = await statsRes.json();
      setStats(statsData);

      // Preserve or update current selection
      if (selectedSubmission) {
        const updated = subData.submissions.find((s: Submission) => s.id === selectedSubmission.id);
        if (updated) {
          setSelectedSubmission(updated);
          setAdminNotes(updated.notes || '');
        } else {
          setSelectedSubmission(null);
        }
      }
    } catch (err: any) {
      setError(err.message || 'Connecting error.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  // Handle Mark status read / unread
  const handleToggleStatus = async (sub: Submission) => {
    const nextStatus = sub.status === 'unread' ? 'read' : 'unread';
    try {
      const response = await fetch(`/api/admin/submissions/${sub.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });

      if (response.ok) {
        // Redraw lists
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Note update
  const handleSaveNotes = async () => {
    if (!selectedSubmission) return;
    setIsUpdatingNotes(true);
    setNotesSuccess(false);

    try {
      const response = await fetch(`/api/admin/submissions/${selectedSubmission.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ notes: adminNotes })
      });

      if (response.ok) {
        setNotesSuccess(true);
        setTimeout(() => setNotesSuccess(false), 2000);
        fetchData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdatingNotes(false);
    }
  };

  // Handle row deletion
  const handleDeleteSubmission = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!confirm('Are you sure you want to delete this submission form permanently?')) return;

    try {
      const response = await fetch(`/api/admin/submissions/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        if (selectedSubmission?.id === id) {
          setSelectedSubmission(null);
        }
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Safe Selection logic
  const handleSelectSubmission = (sub: Submission) => {
    setSelectedSubmission(sub);
    setAdminNotes(sub.notes || '');
  };

  // Filtering Logic
  const filteredSubmissions = submissions.filter((sub) => {
    const matchesSearch = 
      sub.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sub.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sub.message.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || sub.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || sub.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Overview stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Applications Card */}
        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-xs transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Pathways Requested</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-pink-50 text-pink-500">
              <Users className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-display font-extrabold text-slate-800">
              {stats?.total ?? submissions.length}
            </span>
            <span className="text-xs text-rose-500 font-medium">+100% stored</span>
          </div>
        </div>

        {/* Unread Applications */}
        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-xs transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Awaiting Review</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-500">
              <Clock className="h-4.5 w-4.5 animate-pulse" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-display font-extrabold text-slate-800">
              {stats?.unread ?? submissions.filter(s => s.status === 'unread').length}
            </span>
            <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] text-indigo-600 font-semibold uppercase">Pending</span>
          </div>
        </div>

        {/* Processed / Read */}
        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-xs transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Completed / Read</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-500">
              <CheckCircle2 className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-display font-extrabold text-slate-800">
              {stats?.read ?? submissions.filter(s => s.status === 'read').length}
            </span>
            <span className="text-xs text-emerald-500 font-medium">Synced securely</span>
          </div>
        </div>

        {/* Primary Pathway distribution */}
        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-xs transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Platform DB</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-500">
              <FileCheck2 className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-2.5 space-y-1">
            <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
              <span>Mentorships:</span>
              <span className="font-bold text-slate-700">{(stats?.byCategory?.['Mentorship Program']) || 0}</span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
              <span>Volunteering:</span>
              <span className="font-bold text-slate-700">{(stats?.byCategory?.['Become a Volunteer']) || 0}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Database control panel header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-slate-100 pb-5">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-800 flex items-center gap-2">
            <Inbox className="h-5 w-5 text-rose-500" />
            <span>Submission Registry Vault</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Direct real-time view into students who registered via the She Can Web Application.
          </p>
        </div>

        {/* Actions panel */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={fetchData}
            title="Refresh database entries"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-100 hover:border-slate-250 bg-white text-slate-500 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-100 bg-white pl-9 pr-3 text-xs focus:border-violet-400 focus:ring-2 focus:ring-violet-100 focus:outline-none sm:w-56"
            />
          </div>
        </div>
      </div>

      {/* Main Grid: Left is submissions list, Right is individual details */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        
        {/* Left Column (Lists) */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-100 overflow-hidden shadow-xs">
          {/* Header Filters */}
          <div className="flex flex-wrap gap-2 border-b border-slate-50 bg-slate-50/50 p-3">
            {/* Status filters */}
            <div className="flex items-center bg-white rounded-lg border border-slate-100 p-0.5">
              {(['all', 'unread', 'read'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    statusFilter === st
                      ? 'bg-rose-50 text-rose-600'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {/* Category Select Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-lg border border-slate-100 bg-white px-2 py-1 text-[11px] font-semibold text-slate-600 focus:outline-none focus:border-rose-300"
            >
              <option value="all">All Category Pathways</option>
              <option value="General Inquiry">General Inquiry</option>
              <option value="Mentorship Program">Mentorship Program</option>
              <option value="Become a Volunteer">Become a Volunteer</option>
              <option value="Sponsorship/Partnership">Sponsorship/Partnership</option>
            </select>
          </div>

          {/* Submissions items */}
          <div className="divide-y divide-slate-100 max-h-[520px] overflow-y-auto">
            {loading && submissions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-rose-500 border-t-transparent" />
                <p className="mt-3 text-xs text-slate-400 font-medium">Accessing encrypted database logs...</p>
              </div>
            ) : filteredSubmissions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <FileText className="h-10 w-10 text-slate-350" />
                <h3 className="mt-3 text-sm font-semibold text-slate-700">No matching submissions</h3>
                <p className="mt-1 text-xs text-slate-400">Try loosening your search filters/categories.</p>
              </div>
            ) : (
              filteredSubmissions.map((sub) => (
                <div
                  key={sub.id}
                  onClick={() => handleSelectSubmission(sub)}
                  className={`group relative flex flex-col gap-2 p-4 cursor-pointer transition-colors ${
                    selectedSubmission?.id === sub.id
                      ? 'bg-rose-50/30'
                      : 'hover:bg-slate-50/50'
                  }`}
                >
                  {/* Status Indicator circle */}
                  {sub.status === 'unread' && (
                    <span className="absolute top-4 left-2.5 h-1.5 w-1.5 rounded-full bg-indigo-500" />
                  )}

                  <div className="flex items-start justify-between pl-1">
                    <div>
                      <h4 className="font-display font-bold text-slate-800 text-sm flex items-center gap-1.5">
                        {sub.name}
                        {sub.notes && (
                          <span className="inline-flex h-1.5 w-1.5 rounded-full bg-violet-400" title="Includes Admin Notes" />
                        )}
                      </h4>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">{sub.email}</p>
                    </div>

                    <div className="text-right flex flex-col items-end gap-1 shrink-0">
                      <span className="text-[10px] text-slate-400">
                        {new Date(sub.submittedAt).toLocaleDateString()}
                      </span>
                      <span className={`inline-flex items-center rounded-full px-2 py-0.25 text-[9px] font-bold ${
                        sub.category.includes('Mentorship') 
                          ? 'bg-rose-50 text-rose-600'
                          : sub.category.includes('Volunteer') 
                          ? 'bg-emerald-50 text-emerald-600'
                          : sub.category.includes('Partnership')
                          ? 'bg-violet-50 text-violet-600'
                          : 'bg-slate-50 text-slate-500'
                      }`}>
                        {sub.category.replace(' Inquiry', '').replace(' Program', '')}
                      </span>
                    </div>
                  </div>

                  {/* Snippet message */}
                  <p className="text-xs text-slate-500 line-clamp-2 pl-1 leading-relaxed">
                    {sub.message}
                  </p>

                  {/* Actions inside list */}
                  <div className="flex items-center justify-between mt-1 pl-1 pt-2 border-t border-slate-50/50">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleStatus(sub);
                      }}
                      className="text-[10px] font-bold text-indigo-500 hover:text-indigo-600 cursor-pointer"
                    >
                      {sub.status === 'unread' ? 'Mark as Read' : 'Keep Unread'}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => handleDeleteSubmission(sub.id, e)}
                      className="opacity-0 group-hover:opacity-100 text-slate-350 hover:text-red-500 transition-opacity cursor-pointer p-1 rounded hover:bg-slate-100"
                      title="Permanently Delete Form Data"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column (Single item details) */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-100 p-5 shadow-xs flex flex-col gap-5 justify-between min-h-[400px]">
          <AnimatePresence mode="wait">
            {selectedSubmission ? (
              <motion.div
                key={selectedSubmission.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.15 }}
                className="flex flex-col gap-4 h-full justify-between"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <span className="font-mono text-[9px] text-slate-400 font-bold tracking-wider uppercase">
                      ID Log: {selectedSubmission.id}
                    </span>
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold truncate ${
                      selectedSubmission.status === 'unread'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}>
                      <span className={`h-1 w-1 rounded-full ${selectedSubmission.status === 'unread' ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                      {selectedSubmission.status.toUpperCase()}
                    </span>
                  </div>

                  {/* Core bio stats */}
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-pink-50 text-rose-500">
                        <User className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Candidate Name</p>
                        <h3 className="font-display font-extrabold text-slate-800 text-sm">{selectedSubmission.name}</h3>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-500">
                        <Mail className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Direct Email Address</p>
                        <p className="font-mono text-xs font-semibold text-indigo-600">{selectedSubmission.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-500">
                        <Calendar className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Registered Timestamp</p>
                        <p className="text-xs text-slate-700 font-semibold">
                          {new Date(selectedSubmission.submittedAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Candidate request message section */}
                  <div className="mt-5 rounded-xl bg-slate-50 p-4 border border-slate-100">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">Message Description</p>
                    <p className="text-xs text-slate-600 leading-relaxed font-normal whitespace-pre-wrap">
                      “{selectedSubmission.message}”
                    </p>
                  </div>

                  {/* Admin notes input section */}
                  <div className="mt-5 space-y-2">
                    <label htmlFor="admin-notes-input" className="block text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                      <NotebookPen className="h-4 w-4 text-violet-500" />
                      <span>Internal Foundation Notes</span>
                    </label>
                    <textarea
                      id="admin-notes-input"
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      placeholder="e.g. Schedule call on Monday, matched pathways with Mentorship Cohort 4..."
                      rows={3}
                      className="block w-full rounded-xl border border-slate-100 bg-slate-50/50 p-3 text-xs transition-all focus:border-violet-400 focus:bg-white focus:outline-none"
                    />
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 font-medium">Use notes for offline followups</span>
                      <button
                        type="button"
                        onClick={handleSaveNotes}
                        disabled={isUpdatingNotes}
                        className="rounded-lg bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer"
                      >
                        {isUpdatingNotes ? 'Saving...' : notesSuccess ? '✓ Saved' : 'Save Notes'}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4 mt-6">
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(selectedSubmission)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-all cursor-pointer"
                  >
                    🚀 {selectedSubmission.status === 'unread' ? 'Mark read' : 'Keep unread'}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteSubmission(selectedSubmission.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-100 hover:bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-650 transition-all cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete Record</span>
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center gap-2 h-full my-auto">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-500">
                  <Sparkles className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-semibold text-slate-700">No application selected</h3>
                <p className="text-xs text-slate-400 max-w-xs">
                  Click on any candidate listing block to view their detailed application, take notes, or manage their pathway status.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
