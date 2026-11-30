import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Search,
  Download,
  RefreshCw,
  LogOut,
  ShieldCheck,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
  User,
  GraduationCap,
  Lock,
  Loader2,
  AlertCircle,
  BookOpen,
  Calendar,
  MessageSquare,
  Plus,
  Trash2,
  Edit
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import {
  Speaker,
  CampusAmbassador,
  CampusBooking,
  ResourceItem,
  ResourceItemInsert,
  ApplicationStatus,
  ResourceType,
  ResourceCategory
} from '../../types/database';
import {
  fetchSpeakers,
  updateSpeakerStatus,
  exportSpeakersToCsv
} from '../../services/speakerService';
import {
  fetchCampusAmbassadors,
  updateAmbassadorStatus,
  exportAmbassadorsToCsv
} from '../../services/ambassadorService';
import {
  fetchCampusBookings,
  updateBookingStatus,
  exportBookingsToCsv
} from '../../services/campusBookingService';
import {
  fetchAdminResources,
  createResource,
  updateResource,
  deleteResource
} from '../../services/resourceService';
import {
  openWhatsApp,
  getSpeakerApprovedConfirmationMessage,
  getCampusBookingApprovedConfirmationMessage
} from '../../services/whatsappService';

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'speakers' | 'bookings' | 'resources' | 'ambassadors'>('speakers');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [adminEmail, setAdminEmail] = useState<string>('');
  const [loginEmail, setLoginEmail] = useState<string>('');
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [loginLoading, setLoginLoading] = useState<boolean>(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Data states
  const [speakers, setSpeakers] = useState<Speaker[]>([]);
  const [bookings, setBookings] = useState<CampusBooking[]>([]);
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [ambassadors, setAmbassadors] = useState<CampusAmbassador[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Selected item inspection modals
  const [selectedSpeaker, setSelectedSpeaker] = useState<Speaker | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<CampusBooking | null>(null);
  const [selectedAmbassador, setSelectedAmbassador] = useState<CampusAmbassador | null>(null);

  // Resource CMS modal state
  const [isResourceModalOpen, setIsResourceModalOpen] = useState<boolean>(false);
  const [editingResource, setEditingResource] = useState<ResourceItem | null>(null);
  const [resourceFormData, setResourceFormData] = useState<ResourceItemInsert>({
    title: '',
    type: 'book',
    category: 'sql',
    badge: 'FREE BOOK',
    badge_type: 'free',
    description: '',
    price: 0,
    link_text: 'Read Book',
    link_url: '',
    cover_image_url: '',
    author: 'Ctrl Data Grow Editorial',
    tag: 'SQL & MySQL',
    content_preview: '',
    is_published: true,
  });

  // Check auth session on load
  useEffect(() => {
    if (!isOpen) return;

    if (!isSupabaseConfigured()) {
      setIsAuthenticated(true);
      setAdminEmail('admin@ctrldatagrow.com (Local Preview Mode)');
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setIsAuthenticated(true);
        setAdminEmail(session.user.email || 'Admin');
      } else {
        setIsAuthenticated(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setIsAuthenticated(true);
        setAdminEmail(session.user.email || 'Admin');
      } else {
        setIsAuthenticated(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [isOpen]);

  // Load records
  const loadData = useCallback(async () => {
    if (!isOpen || !isAuthenticated) return;
    setLoading(true);

    try {
      if (activeTab === 'speakers') {
        const res = await fetchSpeakers({ status: statusFilter, searchQuery });
        setSpeakers(res.speakers);
      } else if (activeTab === 'bookings') {
        const res = await fetchCampusBookings({ status: statusFilter, searchQuery });
        setBookings(res.bookings);
      } else if (activeTab === 'resources') {
        const res = await fetchAdminResources();
        setResources(res.resources);
      } else if (activeTab === 'ambassadors') {
        const res = await fetchCampusAmbassadors({ status: statusFilter, searchQuery });
        setAmbassadors(res.ambassadors);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [isOpen, isAuthenticated, activeTab, statusFilter, searchQuery]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (!isOpen) return null;

  // Handle Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });

      if (error) throw error;

      if (data.user) {
        setIsAuthenticated(true);
        setAdminEmail(data.user.email || '');
      }
    } catch (err: any) {
      setLoginError(err?.message || 'Invalid administrator credentials. Please check your email and password.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsAuthenticated(false);
    setAdminEmail('');
    setSpeakers([]);
    setBookings([]);
    setAmbassadors([]);
  };

  // Status changers
  const handleUpdateSpeakerStatus = async (id: string, newStatus: ApplicationStatus) => {
    const res = await updateSpeakerStatus(id, newStatus);
    if (res.success) {
      setSpeakers(prev => prev.map(s => s.id === id ? { ...s, status: newStatus } : s));
      if (selectedSpeaker && selectedSpeaker.id === id) {
        setSelectedSpeaker(prev => prev ? { ...prev, status: newStatus } : null);
      }
    } else {
      alert(`Error updating status: ${res.error}`);
    }
  };

  const handleUpdateBookingStatus = async (id: string, newStatus: ApplicationStatus) => {
    const res = await updateBookingStatus(id, newStatus);
    if (res.success) {
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status: newStatus } : b));
      if (selectedBooking && selectedBooking.id === id) {
        setSelectedBooking(prev => prev ? { ...prev, status: newStatus } : null);
      }
    } else {
      alert(`Error updating status: ${res.error}`);
    }
  };

  const handleUpdateAmbassadorStatus = async (id: string, newStatus: ApplicationStatus) => {
    const res = await updateAmbassadorStatus(id, newStatus);
    if (res.success) {
      setAmbassadors(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));
      if (selectedAmbassador && selectedAmbassador.id === id) {
        setSelectedAmbassador(prev => prev ? { ...prev, status: newStatus } : null);
      }
    } else {
      alert(`Error updating status: ${res.error}`);
    }
  };

  // WhatsApp Actions
  const handleSendSpeakerWhatsApp = (speaker: Speaker) => {
    const msg = getSpeakerApprovedConfirmationMessage(speaker.full_name, speaker.registration_id);
    openWhatsApp(speaker.phone, msg);
  };

  const handleSendBookingWhatsApp = (booking: CampusBooking) => {
    const msg = getCampusBookingApprovedConfirmationMessage({
      contactPerson: booking.contact_person,
      institution: booking.institution_name,
      refId: booking.booking_id,
      preferredDate: booking.preferred_date,
      topic: booking.preferred_topic,
      deliveryMode: booking.delivery_mode,
    });
    openWhatsApp(booking.phone_number, msg);
  };

  // CSV Export
  const handleExportCsv = () => {
    if (activeTab === 'speakers') {
      const csv = exportSpeakersToCsv(speakers);
      downloadCsv(csv, `CDG_Speakers_${new Date().toISOString().slice(0, 10)}.csv`);
    } else if (activeTab === 'bookings') {
      exportBookingsToCsv(bookings);
    } else if (activeTab === 'ambassadors') {
      const csv = exportAmbassadorsToCsv(ambassadors);
      downloadCsv(csv, `CDG_Ambassadors_${new Date().toISOString().slice(0, 10)}.csv`);
    }
  };

  const downloadCsv = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Resource CMS Actions
  const handleOpenAddResource = () => {
    setEditingResource(null);
    setResourceFormData({
      title: '',
      type: 'book',
      category: 'sql',
      badge: 'FREE BOOK',
      badge_type: 'free',
      description: '',
      price: 0,
      link_text: 'Read Book',
      link_url: '',
      cover_image_url: '',
      author: 'Ctrl Data Grow Editorial',
      tag: 'SQL & MySQL',
      content_preview: '',
      is_published: true,
    });
    setIsResourceModalOpen(true);
  };

  const handleOpenEditResource = (item: ResourceItem) => {
    setEditingResource(item);
    setResourceFormData({
      title: item.title,
      type: item.type,
      category: item.category,
      badge: item.badge,
      badge_type: item.badge_type,
      description: item.description,
      price: item.price,
      link_text: item.link_text,
      link_url: item.link_url || '',
      cover_image_url: item.cover_image_url || '',
      author: item.author || '',
      tag: item.tag,
      content_preview: item.content_preview || '',
      is_published: item.is_published,
    });
    setIsResourceModalOpen(true);
  };

  const handleSaveResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resourceFormData.title.trim()) return;

    if (editingResource) {
      const res = await updateResource(editingResource.id, resourceFormData);
      if (res.success) {
        setIsResourceModalOpen(false);
        loadData();
      } else {
        alert('Failed to update resource: ' + res.error);
      }
    } else {
      const res = await createResource(resourceFormData);
      if (res.success) {
        setIsResourceModalOpen(false);
        loadData();
      } else {
        alert('Failed to create resource: ' + res.error);
      }
    }
  };

  const handleDeleteResource = async (id: string) => {
    if (!confirm('Are you sure you want to delete this resource/book?')) return;
    const res = await deleteResource(id);
    if (res.success) {
      setResources(prev => prev.filter(r => r.id !== id));
    } else {
      alert('Failed to delete resource: ' + res.error);
    }
  };

  const renderStatusBadge = (status: ApplicationStatus) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <CheckCircle className="w-3 h-3 text-emerald-600" /> Approved
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
            <XCircle className="w-3 h-3 text-rose-600" /> Rejected
          </span>
        );
      case 'under_review':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-800 border border-sky-300">
            <Clock className="w-3 h-3 text-sky-600" /> Under Review
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
            <Clock className="w-3 h-3 text-amber-600" /> Pending
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#0B1F33] text-white rounded-2xl w-full max-w-6xl max-h-[94vh] shadow-2xl border border-[#1769AA]/40 flex flex-col overflow-hidden">
        
        {/* Top Header Bar */}
        <div className="px-5 py-4 bg-[#071524] border-b border-[#1769AA]/30 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#138A9E]/20 text-[#138A9E] flex items-center justify-center border border-[#138A9E]/30">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <span>Ctrl + Data + Grow</span>
                <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#1769AA]/30 text-[#8ED0EA] border border-[#1769AA]/40">
                  Admin Portal
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Resource Persons, Campus Bookings &amp; Learning Resources CMS
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated && (
              <div className="hidden sm:flex items-center gap-2 text-xs text-slate-300 bg-white/5 px-3 py-1.5 rounded-lg border border-white/10">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="font-mono text-[11px]">{adminEmail}</span>
                <button
                  onClick={handleLogout}
                  title="Sign Out"
                  className="ml-2 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors cursor-pointer"
              aria-label="Close admin dashboard"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Auth Barrier if not logged in */}
        {!isAuthenticated ? (
          <div className="p-8 sm:p-12 flex-1 flex items-center justify-center overflow-y-auto">
            <div className="max-w-md w-full bg-[#102A45] rounded-2xl p-6 sm:p-8 border border-[#1769AA]/30 shadow-2xl">
              <div className="w-12 h-12 rounded-xl bg-[#138A9E]/20 text-[#138A9E] flex items-center justify-center mx-auto mb-4 border border-[#138A9E]/30">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-center text-white">Administrator Access</h3>
              <p className="text-xs text-center text-slate-300 mt-1 mb-6">
                Sign in with authorized administrator credentials (<code className="text-[#8ED0EA]">admin@ctrldatagrow.com</code>)
              </p>

              {loginError && (
                <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{loginError}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1">
                    Admin Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="admin@ctrldatagrow.com"
                    className="w-full bg-[#071524] border border-[#1769AA]/40 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#138A9E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-[#071524] border border-[#1769AA]/40 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#138A9E]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="w-full bg-[#138A9E] hover:bg-[#0E6D82] text-white font-bold text-xs py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                >
                  {loginLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <span>Sign In to Admin Portal</span>
                  )}
                </button>
              </form>
            </div>
          </div>
        ) : (
          /* Authenticated Dashboard Body */
          <div className="flex-1 flex flex-col overflow-hidden">
            
            {/* Control Strip: 4 Tabs, Search, Actions */}
            <div className="p-4 bg-[#0B1F33] border-b border-[#1769AA]/20 space-y-3 shrink-0">
              <div className="flex flex-wrap items-center justify-between gap-3">
                
                {/* 4 Navigation Tabs */}
                <div className="flex flex-wrap items-center gap-1.5 bg-[#071524] p-1 rounded-xl border border-[#1769AA]/30">
                  <button
                    onClick={() => setActiveTab('speakers')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                      activeTab === 'speakers'
                        ? 'bg-[#138A9E] text-white shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Resource Persons</span>
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20">
                      {speakers.length}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('bookings')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                      activeTab === 'bookings'
                        ? 'bg-[#138A9E] text-white shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Campus Bookings</span>
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20">
                      {bookings.length}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('resources')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                      activeTab === 'resources'
                        ? 'bg-[#138A9E] text-white shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Books &amp; CMS</span>
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20">
                      {resources.length}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('ambassadors')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                      activeTab === 'ambassadors'
                        ? 'bg-[#138A9E] text-white shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Ambassadors</span>
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20">
                      {ambassadors.length}
                    </span>
                  </button>
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-2">
                  {activeTab === 'resources' && (
                    <button
                      onClick={handleOpenAddResource}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white shadow-sm transition-all cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Book / Resource</span>
                    </button>
                  )}

                  <button
                    onClick={loadData}
                    disabled={loading}
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
                    title="Refresh Data"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#138A9E]' : ''}`} />
                  </button>

                  {activeTab !== 'resources' && (
                    <button
                      onClick={handleExportCsv}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1769AA]/30 hover:bg-[#1769AA]/50 border border-[#1769AA]/40 text-xs font-bold text-[#8ED0EA] transition-all cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export CSV</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Search & Status Filters */}
              {activeTab !== 'resources' && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="relative flex-1 min-w-[240px]">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={`Search ${activeTab}...`}
                      className="w-full bg-[#071524] border border-[#1769AA]/30 rounded-xl pl-9 pr-3.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#138A9E]"
                    />
                  </div>

                  <div className="flex items-center gap-1 text-xs">
                    <span className="text-slate-400 text-[11px] mr-1">Status:</span>
                    {(['all', 'pending', 'under_review', 'approved', 'rejected'] as const).map((st) => (
                      <button
                        key={st}
                        onClick={() => setStatusFilter(st)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                          statusFilter === st
                            ? 'bg-white/20 text-white border border-white/30'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {st.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* TAB CONTENT 1: Resource Persons (Speakers) */}
            {activeTab === 'speakers' && (
              <div className="flex-1 overflow-y-auto p-4">
                {speakers.length === 0 ? (
                  <div className="text-center py-16 text-slate-400 text-xs">
                    No speaker registrations found matching current filter.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-[#1769AA]/20 bg-[#071524]">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#102A45] text-slate-300 font-semibold border-b border-[#1769AA]/30">
                        <tr>
                          <th className="p-3">Ref ID</th>
                          <th className="p-3">Speaker Name</th>
                          <th className="p-3">Designation &amp; Company</th>
                          <th className="p-3">Phone / WhatsApp</th>
                          <th className="p-3">Key Topics</th>
                          <th className="p-3">Status</th>
                          <th className="p-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1769AA]/20 text-slate-200">
                        {speakers.map((s) => (
                          <tr key={s.id} className="hover:bg-white/5 transition-colors">
                            <td className="p-3 font-mono text-[11px] text-[#8ED0EA]">
                              {s.registration_id}
                            </td>
                            <td className="p-3 font-bold text-white flex items-center gap-2">
                              {s.photo_url && (
                                <img
                                  src={s.photo_url}
                                  alt={s.full_name}
                                  className="w-7 h-7 rounded-full object-cover border border-[#138A9E]"
                                />
                              )}
                              <span>{s.full_name}</span>
                            </td>
                            <td className="p-3">
                              <span className="font-semibold">{s.designation}</span> at {s.company}
                            </td>
                            <td className="p-3 font-mono">{s.phone}</td>
                            <td className="p-3 truncate max-w-xs">{s.topics}</td>
                            <td className="p-3">{renderStatusBadge(s.status)}</td>
                            <td className="p-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() => setSelectedSpeaker(s)}
                                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white"
                                  title="View Details"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>

                                <button
                                  onClick={() => handleSendSpeakerWhatsApp(s)}
                                  className="p-1.5 rounded-lg bg-emerald-600/30 hover:bg-emerald-600 text-emerald-300 hover:text-white transition-colors"
                                  title="Send WhatsApp Confirmation"
                                >
                                  <MessageSquare className="w-3.5 h-3.5" />
                                </button>

                                {s.status !== 'approved' && (
                                  <button
                                    onClick={() => handleUpdateSpeakerStatus(s.id, 'approved')}
                                    className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-[10px] font-bold text-white transition-colors"
                                  >
                                    Approve
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT 2: Campus Bookings */}
            {activeTab === 'bookings' && (
              <div className="flex-1 overflow-y-auto p-4">
                {bookings.length === 0 ? (
                  <div className="text-center py-16 text-slate-400 text-xs">
                    No campus bookings found matching current filter.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-[#1769AA]/20 bg-[#071524]">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#102A45] text-slate-300 font-semibold border-b border-[#1769AA]/30">
                        <tr>
                          <th className="p-3">Booking ID</th>
                          <th className="p-3">Institution Name</th>
                          <th className="p-3">Contact Person &amp; Phone</th>
                          <th className="p-3">Department</th>
                          <th className="p-3">Session Date</th>
                          <th className="p-3">Topic</th>
                          <th className="p-3">Status</th>
                          <th className="p-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1769AA]/20 text-slate-200">
                        {bookings.map((b) => (
                          <tr key={b.id} className="hover:bg-white/5 transition-colors">
                            <td className="p-3 font-mono text-[11px] text-[#8ED0EA]">
                              {b.booking_id}
                            </td>
                            <td className="p-3 font-bold text-white">
                              {b.institution_name}
                            </td>
                            <td className="p-3">
                              <div>{b.contact_person} ({b.designation})</div>
                              <div className="text-slate-400 font-mono text-[11px]">{b.phone_number}</div>
                            </td>
                            <td className="p-3 truncate max-w-xs">{b.department}</td>
                            <td className="p-3 font-semibold text-amber-300">{b.preferred_date}</td>
                            <td className="p-3 truncate max-w-xs">{b.preferred_topic}</td>
                            <td className="p-3">{renderStatusBadge(b.status)}</td>
                            <td className="p-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() => setSelectedBooking(b)}
                                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white"
                                  title="View Details"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>

                                <button
                                  onClick={() => handleSendBookingWhatsApp(b)}
                                  className="p-1.5 rounded-lg bg-emerald-600/30 hover:bg-emerald-600 text-emerald-300 hover:text-white transition-colors"
                                  title="Send WhatsApp Confirmation"
                                >
                                  <MessageSquare className="w-3.5 h-3.5" />
                                </button>

                                {b.status !== 'approved' && (
                                  <button
                                    onClick={() => handleUpdateBookingStatus(b.id, 'approved')}
                                    className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-[10px] font-bold text-white transition-colors"
                                  >
                                    Confirm
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT 3: Books & Learning Resources CMS */}
            {activeTab === 'resources' && (
              <div className="flex-1 overflow-y-auto p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {resources.map((item) => (
                    <div
                      key={item.id}
                      className="bg-[#071524] rounded-xl p-4 border border-[#1769AA]/30 flex flex-col justify-between"
                    >
                      <div>
                        {item.cover_image_url && (
                          <div className="w-full h-32 rounded-lg overflow-hidden mb-3 bg-black/40">
                            <img
                              src={item.cover_image_url}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#138A9E]/20 text-[#8ED0EA] border border-[#138A9E]/30">
                            {item.type === 'book' ? '📖 Book' : item.type}
                          </span>
                          <span className="text-[10px] font-bold text-emerald-400">
                            {item.price > 0 ? `₹${item.price}` : 'Free'}
                          </span>
                        </div>

                        <h4 className="text-sm font-bold text-white mb-1">{item.title}</h4>
                        {item.author && (
                          <p className="text-[11px] text-slate-400 mb-2">By {item.author}</p>
                        )}
                        <p className="text-xs text-slate-300 line-clamp-2">{item.description}</p>
                      </div>

                      <div className="pt-3 mt-3 border-t border-white/10 flex items-center justify-between">
                        <span className={`text-[10px] font-semibold ${item.is_published ? 'text-emerald-400' : 'text-slate-500'}`}>
                          {item.is_published ? '● Published' : '○ Draft'}
                        </span>

                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => handleOpenEditResource(item)}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white"
                            title="Edit Resource"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteResource(item.id)}
                            className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white"
                            title="Delete Resource"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB CONTENT 4: Campus Ambassadors */}
            {activeTab === 'ambassadors' && (
              <div className="flex-1 overflow-y-auto p-4">
                {ambassadors.length === 0 ? (
                  <div className="text-center py-16 text-slate-400 text-xs">
                    No ambassador applications found matching current filter.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-[#1769AA]/20 bg-[#071524]">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#102A45] text-slate-300 font-semibold border-b border-[#1769AA]/30">
                        <tr>
                          <th className="p-3">App ID</th>
                          <th className="p-3">Applicant Name</th>
                          <th className="p-3">College &amp; Branch</th>
                          <th className="p-3">Phone</th>
                          <th className="p-3">Year</th>
                          <th className="p-3">Status</th>
                          <th className="p-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1769AA]/20 text-slate-200">
                        {ambassadors.map((a) => (
                          <tr key={a.id} className="hover:bg-white/5 transition-colors">
                            <td className="p-3 font-mono text-[11px] text-[#8ED0EA]">{a.application_id}</td>
                            <td className="p-3 font-bold text-white">{a.full_name}</td>
                            <td className="p-3">{a.college_name} - {a.branch}</td>
                            <td className="p-3 font-mono">{a.phone}</td>
                            <td className="p-3">{a.year_of_study}</td>
                            <td className="p-3">{renderStatusBadge(a.status)}</td>
                            <td className="p-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() => setSelectedAmbassador(a)}
                                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white"
                                  title="View Details"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                {a.status !== 'approved' && (
                                  <button
                                    onClick={() => handleUpdateAmbassadorStatus(a.id, 'approved')}
                                    className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-[10px] font-bold text-white transition-colors"
                                  >
                                    Approve
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

          </div>
        )}

        {/* Modal: View Speaker Details */}
        {selectedSpeaker && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <div className="bg-[#102A45] rounded-2xl max-w-lg w-full p-6 border border-[#1769AA]/40 text-white relative max-h-[85vh] overflow-y-auto">
              <button
                onClick={() => setSelectedSpeaker(null)}
                className="absolute top-4 right-4 p-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="text-lg font-bold text-white mb-1">{selectedSpeaker.full_name}</h3>
              <p className="text-xs text-[#8ED0EA]">{selectedSpeaker.designation} at {selectedSpeaker.company}</p>

              <div className="my-4 space-y-2 text-xs text-slate-300 bg-[#071524] p-3.5 rounded-xl border border-white/5">
                <p>Registration ID: <strong className="font-mono text-[#8ED0EA]">{selectedSpeaker.registration_id}</strong></p>
                <p>Email: <strong>{selectedSpeaker.email}</strong></p>
                <p>Phone: <strong>{selectedSpeaker.phone}</strong></p>
                <p>LinkedIn: <a href={selectedSpeaker.linkedin_url} target="_blank" rel="noreferrer" className="text-sky-400 underline">{selectedSpeaker.linkedin_url}</a></p>
                <p>Topics: <strong>{selectedSpeaker.topics}</strong></p>
                <p>Mode: <strong>{selectedSpeaker.preferred_mode}</strong></p>
                <p>Status: {renderStatusBadge(selectedSpeaker.status)}</p>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => handleSendSpeakerWhatsApp(selectedSpeaker)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#25D366] text-white text-xs font-bold hover:bg-[#20ba59]"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Send WhatsApp Confirmation</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleUpdateSpeakerStatus(selectedSpeaker.id, 'approved')}
                    className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white"
                  >
                    Approve Profile
                  </button>
                  <button
                    onClick={() => handleUpdateSpeakerStatus(selectedSpeaker.id, 'rejected')}
                    className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal: View Campus Booking Details */}
        {selectedBooking && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <div className="bg-[#102A45] rounded-2xl max-w-lg w-full p-6 border border-[#1769AA]/40 text-white relative max-h-[85vh] overflow-y-auto">
              <button
                onClick={() => setSelectedBooking(null)}
                className="absolute top-4 right-4 p-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="text-lg font-bold text-white mb-1">{selectedBooking.institution_name}</h3>
              <p className="text-xs text-[#8ED0EA]">{selectedBooking.department}</p>

              <div className="my-4 space-y-2 text-xs text-slate-300 bg-[#071524] p-3.5 rounded-xl border border-white/5">
                <p>Booking ID: <strong className="font-mono text-[#8ED0EA]">{selectedBooking.booking_id}</strong></p>
                <p>Contact: <strong>{selectedBooking.contact_person}</strong> ({selectedBooking.designation})</p>
                <p>Email: <strong>{selectedBooking.official_email}</strong></p>
                <p>Phone: <strong>{selectedBooking.phone_number}</strong></p>
                <p>Date: <strong className="text-amber-300">{selectedBooking.preferred_date}</strong> {selectedBooking.alternative_date && `(Alt: ${selectedBooking.alternative_date})`}</p>
                <p>Topic: <strong>{selectedBooking.preferred_topic}</strong></p>
                <p>Audience Size: <strong>{selectedBooking.participants}</strong></p>
                <p>Mode &amp; Venue: <strong>{selectedBooking.delivery_mode} ({selectedBooking.venue})</strong></p>
                <p>Duration: <strong>{selectedBooking.session_duration}</strong></p>
                {selectedBooking.requirements && (
                  <p>Requirements: <em>{selectedBooking.requirements}</em></p>
                )}
                <p>Status: {renderStatusBadge(selectedBooking.status)}</p>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => handleSendBookingWhatsApp(selectedBooking)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#25D366] text-white text-xs font-bold hover:bg-[#20ba59]"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Send WhatsApp Confirmation</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleUpdateBookingStatus(selectedBooking.id, 'approved')}
                    className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white"
                  >
                    Confirm Session
                  </button>
                  <button
                    onClick={() => handleUpdateBookingStatus(selectedBooking.id, 'rejected')}
                    className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Add / Edit Book & Resource CMS */}
        {isResourceModalOpen && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <div className="bg-[#102A45] rounded-2xl max-w-lg w-full p-6 border border-[#1769AA]/40 text-white relative max-h-[88vh] overflow-y-auto">
              <button
                onClick={() => setIsResourceModalOpen(false)}
                className="absolute top-4 right-4 p-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="text-lg font-bold text-white mb-4">
                {editingResource ? 'Edit Resource / Book' : 'Add New Book or Resource'}
              </h3>

              <form onSubmit={handleSaveResource} className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SQL & MySQL Master Handbook"
                    value={resourceFormData.title}
                    onChange={(e) => setResourceFormData({ ...resourceFormData, title: e.target.value })}
                    className="w-full bg-[#071524] border border-[#1769AA]/40 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-[#138A9E]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Type *</label>
                    <select
                      value={resourceFormData.type}
                      onChange={(e) => setResourceFormData({ ...resourceFormData, type: e.target.value as ResourceType })}
                      className="w-full bg-[#071524] border border-[#1769AA]/40 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-[#138A9E]"
                    >
                      <option value="book">📖 Book / Handbook</option>
                      <option value="guide">📑 Guide</option>
                      <option value="toolkit">🛠️ Toolkit / Code Kit</option>
                      <option value="blueprint">📊 Dashboard Blueprint</option>
                      <option value="cheatsheet">📝 Cheat Sheet</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Category *</label>
                    <select
                      value={resourceFormData.category}
                      onChange={(e) => setResourceFormData({ ...resourceFormData, category: e.target.value as ResourceCategory })}
                      className="w-full bg-[#071524] border border-[#1769AA]/40 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-[#138A9E]"
                    >
                      <option value="sql">SQL &amp; MySQL</option>
                      <option value="analytics">Business Analytics</option>
                      <option value="python">Python &amp; Databricks</option>
                      <option value="bi">Power BI &amp; Tableau</option>
                      <option value="career">Career Growth</option>
                      <option value="general">General</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Author / Publisher</label>
                    <input
                      type="text"
                      placeholder="e.g. Vikram Malhotra & CDG Experts"
                      value={resourceFormData.author || ''}
                      onChange={(e) => setResourceFormData({ ...resourceFormData, author: e.target.value })}
                      className="w-full bg-[#071524] border border-[#1769AA]/40 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-[#138A9E]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Price (₹, 0 = Free)</label>
                    <input
                      type="number"
                      min="0"
                      value={resourceFormData.price}
                      onChange={(e) => setResourceFormData({ ...resourceFormData, price: Number(e.target.value) })}
                      className="w-full bg-[#071524] border border-[#1769AA]/40 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-[#138A9E]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Cover Image URL</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={resourceFormData.cover_image_url || ''}
                    onChange={(e) => setResourceFormData({ ...resourceFormData, cover_image_url: e.target.value })}
                    className="w-full bg-[#071524] border border-[#1769AA]/40 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-[#138A9E]"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Resource Link / PDF / Drive URL</label>
                  <input
                    type="text"
                    placeholder="https://drive.google.com/... or download URL"
                    value={resourceFormData.link_url || ''}
                    onChange={(e) => setResourceFormData({ ...resourceFormData, link_url: e.target.value })}
                    className="w-full bg-[#071524] border border-[#1769AA]/40 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-[#138A9E]"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Short Description *</label>
                  <textarea
                    rows={2}
                    required
                    placeholder="Brief overview of what students will learn..."
                    value={resourceFormData.description}
                    onChange={(e) => setResourceFormData({ ...resourceFormData, description: e.target.value })}
                    className="w-full bg-[#071524] border border-[#1769AA]/40 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-[#138A9E]"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Content Preview / Syllabus Points</label>
                  <textarea
                    rows={2}
                    placeholder="Detailed bullet points or module breakdown..."
                    value={resourceFormData.content_preview || ''}
                    onChange={(e) => setResourceFormData({ ...resourceFormData, content_preview: e.target.value })}
                    className="w-full bg-[#071524] border border-[#1769AA]/40 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-[#138A9E]"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="is_published"
                    checked={resourceFormData.is_published}
                    onChange={(e) => setResourceFormData({ ...resourceFormData, is_published: e.target.checked })}
                    className="rounded text-[#138A9E] focus:ring-0"
                  />
                  <label htmlFor="is_published" className="text-slate-300 font-semibold cursor-pointer">
                    Publish immediately (Visible in Public Student Hub)
                  </label>
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setIsResourceModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#138A9E] hover:bg-[#0E6D82] text-white text-xs font-bold shadow-md"
                  >
                    {editingResource ? 'Update Resource' : 'Save & Publish'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
