import React, { useState, useEffect, useCallback, useRef } from 'react';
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
  Edit,
  Trophy
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import {
  Speaker,
  CampusAmbassador,
  CampusBooking,
  HackathonInquiry,
  ResourceItem,
  ResourceItemInsert,
  ApplicationStatus,
  ResourceType,
  ResourceCategory,
  ResourceBadgeType
} from '../../types/database';
import {
  fetchSpeakers,
  updateSpeaker,
  exportSpeakersToCsv
} from '../../services/speakerService';
import {
  fetchCampusAmbassadors,
  updateAmbassador,
  exportAmbassadorsToCsv
} from '../../services/ambassadorService';
import {
  fetchCampusBookings,
  updateBooking,
  exportBookingsToCsv
} from '../../services/campusBookingService';
import {
  fetchHackathonInquiries,
  updateHackathonInquiry,
  exportHackathonInquiriesToCsv
} from '../../services/hackathonService';
import {
  fetchAdminResources,
  createResource,
  updateResource,
  deleteResource,
  toDirectImageUrl
} from '../../services/resourceService';
import {
  openWhatsApp,
  getSpeakerApprovedConfirmationMessage,
  getCampusBookingApprovedConfirmationMessage,
  getStatusUpdateMessage
} from '../../services/whatsappService';
import { ADMIN_PAGE_SIZE, checkIsAdmin, MutationResult, RecordFilterOptions } from '../../lib/adminRecords';
import { downloadCsv } from '../../lib/csv';
import { useDialog } from '../../lib/useDialog';
import { DetailField, RecordDetail } from './RecordDetail';

interface AdminDashboardProps {
  onClose: () => void;
}

type SubmissionTab = 'speakers' | 'bookings' | 'ambassadors' | 'hackathons';
type Tab = SubmissionTab | 'resources';
type Submission = Speaker | CampusBooking | CampusAmbassador | HackathonInquiry;
type Changes = { status?: ApplicationStatus; internalNotes?: string };

interface SubmissionSource {
  fetch: (options: RecordFilterOptions) => Promise<{ records: Submission[]; totalCount: number; error?: string }>;
  update: (id: string, changes: Changes) => Promise<MutationResult>;
  toCsv: (records: Submission[]) => string;
  fileName: string;
}

const SOURCES: Record<SubmissionTab, SubmissionSource> = {
  speakers: {
    fetch: fetchSpeakers,
    update: updateSpeaker,
    toCsv: (records) => exportSpeakersToCsv(records as Speaker[]),
    fileName: 'CDG_Speakers',
  },
  bookings: {
    fetch: fetchCampusBookings,
    update: updateBooking,
    toCsv: (records) => exportBookingsToCsv(records as CampusBooking[]),
    fileName: 'CDG_Campus_Bookings',
  },
  ambassadors: {
    fetch: fetchCampusAmbassadors,
    update: updateAmbassador,
    toCsv: (records) => exportAmbassadorsToCsv(records as CampusAmbassador[]),
    fileName: 'CDG_Ambassadors',
  },
  hackathons: {
    fetch: fetchHackathonInquiries,
    update: updateHackathonInquiry,
    toCsv: (records) => exportHackathonInquiriesToCsv(records as HackathonInquiry[]),
    fileName: 'CDG_Hackathon_Inquiries',
  },
};

const EMPTY_RECORDS: Record<SubmissionTab, Submission[]> = { speakers: [], bookings: [], ambassadors: [], hackathons: [] };

const speakerPhoto = (speaker: Speaker): string | null => {
  const url = speaker.photo_url || speaker.resume_url || '';
  return /^(https:\/\/|data:image\/)/i.test(url) ? url : null;
};

/** Heading, contact and answers of a submission, for the detail view. */
const describe = (tab: SubmissionTab, record: Submission): {
  title: string;
  subtitle: string;
  name: string;
  phone: string;
  refId: string;
  subject: string;
  photoUrl?: string | null;
  fields: DetailField[];
} => {
  const submitted = { label: 'Submitted', value: new Date(record.created_at).toLocaleString() };
  if (tab === 'speakers') {
    const s = record as Speaker;
    return {
      title: s.full_name, subtitle: `${s.designation} at ${s.company}`, name: s.full_name, phone: s.phone,
      refId: s.registration_id, subject: 'your resource person application', photoUrl: speakerPhoto(s),
      fields: [
        { label: 'Registration ID', value: s.registration_id },
        { label: 'Email', value: s.email, href: `mailto:${s.email}` },
        { label: 'Phone', value: s.phone, href: `tel:${s.phone}` },
        { label: 'LinkedIn', value: s.linkedin_url, href: s.linkedin_url },
        { label: 'Portfolio', value: s.portfolio_url, href: s.portfolio_url ?? undefined },
        { label: 'Topics', value: s.topics },
        { label: 'Experience', value: s.speaking_experience },
        { label: 'Mode', value: s.preferred_mode },
        { label: 'Fee range', value: s.fee_range },
        submitted,
      ],
    };
  }
  if (tab === 'bookings') {
    const b = record as CampusBooking;
    return {
      title: b.institution_name, subtitle: b.department, name: b.contact_person, phone: b.phone_number,
      refId: b.booking_id, subject: 'your campus session request',
      fields: [
        { label: 'Booking ID', value: b.booking_id },
        { label: 'Contact', value: `${b.contact_person} (${b.designation})` },
        { label: 'Email', value: b.official_email, href: `mailto:${b.official_email}` },
        { label: 'Phone', value: b.phone_number, href: `tel:${b.phone_number}` },
        { label: 'Location', value: b.college_location },
        { label: 'Program', value: b.program_type },
        { label: 'Topic', value: b.preferred_topic },
        { label: 'Preferred date', value: b.preferred_date },
        { label: 'Alternative date', value: b.alternative_date },
        { label: 'Audience', value: b.participants },
        { label: 'Mode and venue', value: `${b.delivery_mode}, ${b.venue}` },
        { label: 'Duration', value: b.session_duration },
        { label: 'Budget', value: b.budget_range },
        { label: 'Requirements', value: b.requirements },
        submitted,
      ],
    };
  }
  if (tab === 'ambassadors') {
    const a = record as CampusAmbassador;
    return {
      title: a.full_name, subtitle: `${a.college_name}, ${a.city_state}`, name: a.full_name, phone: a.phone,
      refId: a.application_id, subject: 'your campus ambassador application',
      fields: [
        { label: 'Application ID', value: a.application_id },
        { label: 'Email', value: a.email, href: `mailto:${a.email}` },
        { label: 'Phone', value: a.phone, href: `tel:${a.phone}` },
        { label: 'Branch and year', value: `${a.branch}, ${a.year_of_study}` },
        { label: 'LinkedIn', value: a.linkedin_url, href: a.linkedin_url },
        { label: 'Clubs', value: a.club_involvement },
        { label: 'Outreach plan', value: a.outreach_plan },
        submitted,
      ],
    };
  }
  const h = record as HackathonInquiry;
  const isCollege = h.inquiry_type === 'college';
  return {
    title: h.organization, subtitle: isCollege ? 'College hackathon' : 'Corporate sponsor', name: h.contact_name,
    phone: h.phone, refId: h.inquiry_id, subject: 'your hackathon inquiry',
    fields: [
      { label: 'Inquiry ID', value: h.inquiry_id },
      { label: 'Contact', value: h.contact_name },
      { label: 'Email', value: h.email, href: `mailto:${h.email}` },
      { label: 'Phone', value: h.phone, href: `tel:${h.phone}` },
      { label: isCollege ? 'Hackathon' : 'Sponsorship tier', value: h.event_or_tier },
      { label: isCollege ? 'Students expected' : 'Hiring volume', value: h.expected_scale },
      { label: 'Details', value: h.notes },
      submitted,
    ],
  };
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<Tab>('speakers');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [adminEmail, setAdminEmail] = useState<string>('');
  const [loginEmail, setLoginEmail] = useState<string>('');
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [loginLoading, setLoginLoading] = useState<boolean>(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  // Data states
  const [records, setRecords] = useState(EMPTY_RECORDS);
  const [totals, setTotals] = useState<Partial<Record<Tab, number>>>({});
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [exporting, setExporting] = useState<boolean>(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'all'>('all');
  const [searchInput, setSearchInput] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selected, setSelected] = useState<{ tab: SubmissionTab; id: string } | null>(null);
  const latestLoad = useRef(0);

  const speakers = records.speakers as Speaker[];
  const bookings = records.bookings as CampusBooking[];
  const ambassadors = records.ambassadors as CampusAmbassador[];
  const inquiries = records.hackathons as HackathonInquiry[];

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
    if (!isSupabaseConfigured()) {
      setIsAuthenticated(true);
      setAdminEmail('Preview, no database connected');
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
  }, []);

  // Signing in is not enough: the account must also be an administrator.
  useEffect(() => {
    if (!isAuthenticated || !isSupabaseConfigured()) {
      setIsAdmin(null);
      return;
    }
    let current = true;
    checkIsAdmin().then((result) => {
      if (current) setIsAdmin(result);
    });
    return () => {
      current = false;
    };
  }, [isAuthenticated, adminEmail]);

  // Wait for a pause in typing before searching
  useEffect(() => {
    const timer = setTimeout(() => setSearchQuery(searchInput), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Load records. An older reply never replaces a newer one.
  const loadData = useCallback(async (offset = 0) => {
    if (!isAuthenticated || !isSupabaseConfigured()) return;
    const load = ++latestLoad.current;
    setLoading(true);

    if (activeTab === 'resources') {
      const res = await fetchAdminResources();
      if (load !== latestLoad.current) return;
      setNotice(res.error ? `Resources could not be loaded: ${res.error}` : null);
      setResources(res.resources);
      setTotals((prev) => ({ ...prev, resources: res.resources.length }));
    } else {
      const tab = activeTab;
      const res = await SOURCES[tab].fetch({ status: statusFilter, searchQuery, offset });
      if (load !== latestLoad.current) return;
      setNotice(res.error ? `Records could not be loaded: ${res.error}` : null);
      if (!res.error) {
        setRecords((prev) => {
          const known = new Set(offset ? prev[tab].map((record) => record.id) : []);
          const added = res.records.filter((record) => !known.has(record.id));
          return { ...prev, [tab]: offset ? [...prev[tab], ...added] : added };
        });
        setTotals((prev) => ({ ...prev, [tab]: res.totalCount }));
      }
    }
    setLoading(false);
  }, [isAuthenticated, activeTab, statusFilter, searchQuery]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const dialog = useDialog(true, onClose, 'Admin portal');
  const resourceDialog = useDialog(isResourceModalOpen, () => setIsResourceModalOpen(false), 'Book or resource');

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
        setLoginPassword('');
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
    setRecords(EMPTY_RECORDS);
    setResources([]);
    setTotals({});
    setSelected(null);
    setNotice(null);
    setLoginPassword('');
  };

  const saveChanges = async (tab: SubmissionTab, id: string, changes: Changes): Promise<boolean> => {
    const res = await SOURCES[tab].update(id, changes);
    if (!res.success) {
      alert(`The change was not saved. ${res.error}`);
      return false;
    }
    setRecords((prev) => ({
      ...prev,
      [tab]: prev[tab].map((record) =>
        record.id === id
          ? {
              ...record,
              ...(changes.status ? { status: changes.status, reviewed_at: new Date().toISOString() } : {}),
              ...(changes.internalNotes !== undefined ? { internal_notes: changes.internalNotes.trim() || null } : {}),
            }
          : record
      ),
    }));
    return true;
  };

  // Opens WhatsApp with a draft that matches the record's current status.
  const openMessage = (tab: SubmissionTab, record: Submission) => {
    const { name, phone, refId, subject } = describe(tab, record);
    if (record.status === 'approved' && tab === 'speakers') {
      openWhatsApp(phone, getSpeakerApprovedConfirmationMessage(name, refId));
      return;
    }
    if (record.status === 'approved' && tab === 'bookings') {
      const booking = record as CampusBooking;
      openWhatsApp(phone, getCampusBookingApprovedConfirmationMessage({
        contactPerson: name,
        institution: booking.institution_name,
        refId,
        preferredDate: booking.preferred_date,
        topic: booking.preferred_topic,
        deliveryMode: booking.delivery_mode,
      }));
      return;
    }
    openWhatsApp(phone, getStatusUpdateMessage({ name, subject, refId, status: record.status }));
  };

  // Export everything that matches the current filter, not only the rows on screen
  const handleExportCsv = async () => {
    if (activeTab === 'resources') return;
    const source = SOURCES[activeTab];
    setExporting(true);
    const all: Submission[] = [];
    const batch = 500;
    for (let offset = 0; ; offset += batch) {
      const res = await source.fetch({ status: statusFilter, searchQuery, limit: batch, offset });
      if (res.error) {
        alert(`The export stopped and no file was saved. ${res.error}`);
        setExporting(false);
        return;
      }
      all.push(...res.records);
      if (res.records.length < batch) break;
    }
    setExporting(false);
    if (all.length === 0) {
      alert('There is nothing to export for this filter.');
      return;
    }
    downloadCsv(source.toCsv(all), `${source.fileName}_${new Date().toISOString().slice(0, 10)}.csv`);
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
      link_url: item.link_url === '#' ? '' : item.link_url || '',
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

  const selectedRecord = selected ? records[selected.tab].find((record) => record.id === selected.id) : undefined;
  const selectedInfo = selected && selectedRecord ? describe(selected.tab, selectedRecord) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div {...dialog} className="bg-[#021D41] text-white rounded-2xl w-full max-w-6xl max-h-[94vh] outline-none shadow-2xl border border-[#0364ED]/40 flex flex-col overflow-hidden">
        
        {/* Top Header Bar */}
        <div className="px-4 sm:px-5 py-4 bg-[#011229] border-b border-[#0364ED]/30 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex shrink-0 w-9 h-9 rounded-xl bg-[#027B6F]/20 text-[#027B6F] items-center justify-center border border-[#027B6F]/30">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>Ctrl + Data + Grow</span>
                <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#0364ED]/30 text-[#7FD1C8] border border-[#0364ED]/40">
                  Admin Portal
                </span>
              </h2>
              <p className="hidden sm:block text-xs text-slate-400">
                Applications, bookings, inquiries and learning resources
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated && (
              <div className="flex items-center gap-2 text-xs text-slate-300 bg-white/5 px-3 py-1.5 rounded-lg border border-white/10">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="hidden sm:inline font-mono text-[11px]">{adminEmail}</span>
                <button
                  onClick={handleLogout}
                  title="Sign Out"
                  aria-label="Sign out"
                  className="p-1 sm:ml-1 text-slate-300 hover:text-rose-400 transition-colors cursor-pointer"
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
            <div className="max-w-md w-full bg-[#06264E] rounded-2xl p-6 sm:p-8 border border-[#0364ED]/30 shadow-2xl">
              <div className="w-12 h-12 rounded-xl bg-[#027B6F]/20 text-[#027B6F] flex items-center justify-center mx-auto mb-4 border border-[#027B6F]/30">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-center text-white">Administrator Access</h3>
              <p className="text-xs text-center text-slate-300 mt-1 mb-6">
                Sign in with your administrator account
              </p>

              {loginError && (
                <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{loginError}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label htmlFor="admin-loginEmail" className="block text-xs font-semibold text-slate-200 mb-1">
                    Admin Email Address
                  </label>
                  <input id="admin-loginEmail"
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    autoComplete="username"
                    placeholder="you@example.com"
                    className="w-full bg-[#011229] border border-[#0364ED]/40 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#027B6F]"
                  />
                </div>

                <div>
                  <label htmlFor="admin-loginPassword" className="block text-xs font-semibold text-slate-200 mb-1">
                    Password
                  </label>
                  <input id="admin-loginPassword"
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    autoComplete="current-password"
                    placeholder="••••••••••••"
                    className="w-full bg-[#011229] border border-[#0364ED]/40 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#027B6F]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="w-full bg-[#027B6F] hover:bg-[#026258] text-white font-bold text-xs py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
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
        ) : isAdmin === false ? (
          <div className="p-8 sm:p-12 flex-1 flex items-center justify-center overflow-y-auto">
            <div className="max-w-md text-center">
              <Lock className="w-6 h-6 text-[#7FD1C8] mx-auto mb-3" />
              <h3 className="text-lg font-bold">This account is not an administrator</h3>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                You are signed in as {adminEmail}, but it has no access to these records. Ask an administrator to add it, or sign in with another account.
              </p>
              <button
                type="button"
                onClick={handleLogout}
                className="mt-5 px-4 py-2.5 rounded-xl bg-[#027B6F] hover:bg-[#026258] text-xs font-bold"
              >
                Sign out
              </button>
            </div>
          </div>
        ) : (
          /* Authenticated Dashboard Body */
          <div className="flex-1 min-h-0 flex flex-col overflow-y-auto sm:overflow-hidden">
            
            {/* Control Strip: 4 Tabs, Search, Actions */}
            <div className="p-4 bg-[#021D41] border-b border-[#0364ED]/20 space-y-3 shrink-0">
              <div className="flex flex-wrap items-center justify-between gap-3">
                
                {/* Navigation Tabs */}
                <div className="flex flex-wrap items-center gap-1.5 bg-[#011229] p-1 rounded-xl border border-[#0364ED]/30">
                  {([
                    { id: 'speakers', label: 'Resource Persons', icon: User },
                    { id: 'bookings', label: 'Campus Bookings', icon: Calendar },
                    { id: 'hackathons', label: 'Hackathons', icon: Trophy },
                    { id: 'ambassadors', label: 'Ambassadors', icon: GraduationCap },
                    { id: 'resources', label: 'Books & CMS', icon: BookOpen },
                  ] as const).map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={activeTab === id}
                      onClick={() => setActiveTab(id)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                        activeTab === id ? 'bg-[#027B6F] text-white shadow-sm' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{label}</span>
                      {totals[id] !== undefined && (
                        <span className="px-1.5 rounded-full text-[10px] bg-white/20">{totals[id]}</span>
                      )}
                    </button>
                  ))}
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
                    onClick={() => loadData()}
                    disabled={loading}
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
                    title="Refresh Data"
                    aria-label="Refresh data"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#027B6F]' : ''}`} />
                  </button>

                  {activeTab !== 'resources' && (
                    <button
                      onClick={handleExportCsv}
                      disabled={exporting}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0364ED]/30 hover:bg-[#0364ED]/50 border border-[#0364ED]/40 text-xs font-bold text-[#7FD1C8] transition-all cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{exporting ? 'Exporting...' : 'Export CSV'}</span>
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
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      placeholder={`Search ${activeTab}...`}
                      aria-label={`Search ${activeTab}`}
                      className="w-full bg-[#011229] border border-[#0364ED]/30 rounded-xl pl-9 pr-3.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#027B6F]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-1 text-xs">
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

            {notice && (
              <div role="alert" className="mx-4 mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2 shrink-0">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{notice}</span>
              </div>
            )}

            {/* TAB CONTENT 1: Resource Persons (Speakers) */}
            {activeTab === 'speakers' && (
              <div className="flex-1 sm:overflow-y-auto p-4">
                {speakers.length === 0 ? (
                  <div className="text-center py-16 text-slate-400 text-xs">
                    {loading ? 'Loading...' : 'No speaker registrations match this filter.'}
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-[#0364ED]/20 bg-[#011229]">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#06264E] text-slate-300 font-semibold border-b border-[#0364ED]/30">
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
                      <tbody className="divide-y divide-[#0364ED]/20 text-slate-200">
                        {speakers.map((s) => (
                          <tr key={s.id} className="hover:bg-white/5 transition-colors">
                            <td className="p-3 font-mono text-[11px] text-[#7FD1C8]">
                              {s.registration_id}
                            </td>
                            <td className="p-3 font-bold text-white">
                              <div className="flex items-center gap-2">
                              {speakerPhoto(s) && (
                                <img
                                  src={speakerPhoto(s) ?? undefined}
                                  alt={s.full_name}
                                  className="w-7 h-7 rounded-full object-cover border border-[#027B6F]"
                                />
                              )}
                              <span>{s.full_name}</span>
                              </div>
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
                                  onClick={() => setSelected({ tab: 'speakers', id: s.id })}
                                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white"
                                  title="View Details"
                                  aria-label="View details"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>

                                <button
                                  onClick={() => openMessage('speakers', s)}
                                  className="p-1.5 rounded-lg bg-emerald-600/30 hover:bg-emerald-600 text-emerald-300 hover:text-white transition-colors"
                                  title="Open WhatsApp message"
                                  aria-label="Open WhatsApp message"
                                >
                                  <MessageSquare className="w-3.5 h-3.5" />
                                </button>

                                {s.status !== 'approved' && (
                                  <button
                                    onClick={() => saveChanges('speakers', s.id, { status: 'approved' })}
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
              <div className="flex-1 sm:overflow-y-auto p-4">
                {bookings.length === 0 ? (
                  <div className="text-center py-16 text-slate-400 text-xs">
                    {loading ? 'Loading...' : 'No campus bookings match this filter.'}
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-[#0364ED]/20 bg-[#011229]">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#06264E] text-slate-300 font-semibold border-b border-[#0364ED]/30">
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
                      <tbody className="divide-y divide-[#0364ED]/20 text-slate-200">
                        {bookings.map((b) => (
                          <tr key={b.id} className="hover:bg-white/5 transition-colors">
                            <td className="p-3 font-mono text-[11px] text-[#7FD1C8]">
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
                                  onClick={() => setSelected({ tab: 'bookings', id: b.id })}
                                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white"
                                  title="View Details"
                                  aria-label="View details"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>

                                <button
                                  onClick={() => openMessage('bookings', b)}
                                  className="p-1.5 rounded-lg bg-emerald-600/30 hover:bg-emerald-600 text-emerald-300 hover:text-white transition-colors"
                                  title="Open WhatsApp message"
                                  aria-label="Open WhatsApp message"
                                >
                                  <MessageSquare className="w-3.5 h-3.5" />
                                </button>

                                {b.status !== 'approved' && (
                                  <button
                                    onClick={() => saveChanges('bookings', b.id, { status: 'approved' })}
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
              <div className="flex-1 sm:overflow-y-auto p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {resources.map((item) => (
                    <div
                      key={item.id}
                      className="bg-[#011229] rounded-xl p-4 border border-[#0364ED]/30 flex flex-col justify-between"
                    >
                      <div>
                        {item.cover_image_url && toDirectImageUrl(item.cover_image_url) && (
                          <div className="w-full h-32 rounded-lg overflow-hidden mb-3 bg-black/40">
                            <img
                              src={toDirectImageUrl(item.cover_image_url)!}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#027B6F]/20 text-[#7FD1C8] border border-[#027B6F]/30">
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
                            aria-label={`Edit ${item.title}`}
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteResource(item.id)}
                            className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white"
                            title="Delete Resource"
                            aria-label={`Delete ${item.title}`}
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
              <div className="flex-1 sm:overflow-y-auto p-4">
                {ambassadors.length === 0 ? (
                  <div className="text-center py-16 text-slate-400 text-xs">
                    {loading ? 'Loading...' : 'No ambassador applications match this filter.'}
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-[#0364ED]/20 bg-[#011229]">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#06264E] text-slate-300 font-semibold border-b border-[#0364ED]/30">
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
                      <tbody className="divide-y divide-[#0364ED]/20 text-slate-200">
                        {ambassadors.map((a) => (
                          <tr key={a.id} className="hover:bg-white/5 transition-colors">
                            <td className="p-3 font-mono text-[11px] text-[#7FD1C8]">{a.application_id}</td>
                            <td className="p-3 font-bold text-white">{a.full_name}</td>
                            <td className="p-3">{a.college_name} - {a.branch}</td>
                            <td className="p-3 font-mono">{a.phone}</td>
                            <td className="p-3">{a.year_of_study}</td>
                            <td className="p-3">{renderStatusBadge(a.status)}</td>
                            <td className="p-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() => setSelected({ tab: 'ambassadors', id: a.id })}
                                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white"
                                  title="View Details"
                                  aria-label="View details"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                {a.status !== 'approved' && (
                                  <button
                                    onClick={() => saveChanges('ambassadors', a.id, { status: 'approved' })}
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

            {/* TAB CONTENT 5: Hackathon and sponsorship inquiries */}
            {activeTab === 'hackathons' && (
              <div className="flex-1 sm:overflow-y-auto p-4">
                {inquiries.length === 0 ? (
                  <div className="text-center py-16 text-slate-400 text-xs">
                    {loading ? 'Loading...' : 'No hackathon inquiries match this filter.'}
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-[#0364ED]/20 bg-[#011229]">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#06264E] text-slate-300 font-semibold border-b border-[#0364ED]/30">
                        <tr>
                          <th className="p-3">Inquiry ID</th>
                          <th className="p-3">Organization</th>
                          <th className="p-3">From</th>
                          <th className="p-3">Contact &amp; Phone</th>
                          <th className="p-3">Hackathon / Tier</th>
                          <th className="p-3">Status</th>
                          <th className="p-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#0364ED]/20 text-slate-200">
                        {inquiries.map((h) => (
                          <tr key={h.id} className="hover:bg-white/5 transition-colors">
                            <td className="p-3 font-mono text-[11px] text-[#7FD1C8]">{h.inquiry_id}</td>
                            <td className="p-3 font-bold text-white">{h.organization}</td>
                            <td className="p-3">{h.inquiry_type === 'college' ? 'College' : 'Sponsor'}</td>
                            <td className="p-3">
                              <div>{h.contact_name}</div>
                              <div className="text-slate-400 font-mono text-[11px]">{h.phone}</div>
                            </td>
                            <td className="p-3">{h.event_or_tier || 'Not given'}</td>
                            <td className="p-3">{renderStatusBadge(h.status)}</td>
                            <td className="p-3 text-right">
                              <button
                                onClick={() => setSelected({ tab: 'hackathons', id: h.id })}
                                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white"
                                title="View Details"
                                aria-label="View details"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab !== 'resources' && records[activeTab].length > 0 && (
              <div className="px-4 py-2.5 border-t border-[#0364ED]/20 flex items-center justify-between gap-3 text-xs text-slate-300 shrink-0">
                <span>
                  Showing {records[activeTab].length} of {totals[activeTab] ?? records[activeTab].length}
                </span>
                {records[activeTab].length < (totals[activeTab] ?? 0) && (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => loadData(records[activeTab].length)}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 font-semibold disabled:opacity-60"
                  >
                    {loading ? 'Loading...' : `Load ${Math.min(ADMIN_PAGE_SIZE, (totals[activeTab] ?? 0) - records[activeTab].length)} more`}
                  </button>
                )}
              </div>
            )}

          </div>
        )}

        {selected && selectedRecord && selectedInfo && (
          <RecordDetail
            key={selected.id}
            title={selectedInfo.title}
            subtitle={selectedInfo.subtitle}
            photoUrl={selectedInfo.photoUrl}
            fields={selectedInfo.fields}
            status={selectedRecord.status}
            statusBadge={renderStatusBadge(selectedRecord.status)}
            internalNotes={selectedRecord.internal_notes}
            reviewedAt={selectedRecord.reviewed_at}
            approveLabel={selected.tab === 'bookings' ? 'Confirm session' : 'Approve'}
            onStatusChange={async (status) => {
              await saveChanges(selected.tab, selected.id, { status });
            }}
            onSaveNotes={(internalNotes) => saveChanges(selected.tab, selected.id, { internalNotes })}
            onWhatsApp={() => openMessage(selected.tab, selectedRecord)}
            onClose={() => setSelected(null)}
          />
        )}

        {/* Modal: Add / Edit Book & Resource CMS */}
        {isResourceModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70">
            <div {...resourceDialog} className="bg-[#06264E] rounded-2xl max-w-lg w-full outline-none p-6 border border-[#0364ED]/40 text-white relative max-h-[88vh] overflow-y-auto">
              <button
                onClick={() => setIsResourceModalOpen(false)}
                aria-label="Close resource form"
                className="absolute top-4 right-4 p-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="text-lg font-bold text-white mb-4">
                {editingResource ? 'Edit Resource / Book' : 'Add New Book or Resource'}
              </h3>

              <form onSubmit={handleSaveResource} className="space-y-3.5 text-xs">
                <div>
                  <label htmlFor="admin-title" className="block text-slate-300 font-semibold mb-1">Title *</label>
                  <input id="admin-title"
                    type="text"
                    required
                    placeholder="e.g. SQL & MySQL Master Handbook"
                    value={resourceFormData.title}
                    onChange={(e) => setResourceFormData({ ...resourceFormData, title: e.target.value })}
                    className="w-full bg-[#011229] border border-[#0364ED]/40 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-[#027B6F]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="admin-type" className="block text-slate-300 font-semibold mb-1">Type *</label>
                    <select id="admin-type"
                      value={resourceFormData.type}
                      onChange={(e) => setResourceFormData({ ...resourceFormData, type: e.target.value as ResourceType })}
                      className="w-full bg-[#011229] border border-[#0364ED]/40 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-[#027B6F]"
                    >
                      <option value="book">📖 Book / Handbook</option>
                      <option value="guide">📑 Guide</option>
                      <option value="toolkit">🛠️ Toolkit / Code Kit</option>
                      <option value="blueprint">📊 Dashboard Blueprint</option>
                      <option value="cheatsheet">📝 Cheat Sheet</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="admin-category" className="block text-slate-300 font-semibold mb-1">Category *</label>
                    <select id="admin-category"
                      value={resourceFormData.category}
                      onChange={(e) => setResourceFormData({ ...resourceFormData, category: e.target.value as ResourceCategory })}
                      className="w-full bg-[#011229] border border-[#0364ED]/40 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-[#027B6F]"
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
                    <label htmlFor="admin-author" className="block text-slate-300 font-semibold mb-1">Author / Publisher</label>
                    <input id="admin-author"
                      type="text"
                      placeholder="e.g. CDG Editorial"
                      value={resourceFormData.author || ''}
                      onChange={(e) => setResourceFormData({ ...resourceFormData, author: e.target.value })}
                      className="w-full bg-[#011229] border border-[#0364ED]/40 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-[#027B6F]"
                    />
                  </div>

                  <div>
                    <label htmlFor="admin-price" className="block text-slate-300 font-semibold mb-1">Price (₹, 0 = Free)</label>
                    <input id="admin-price"
                      type="number"
                      min="0"
                      value={resourceFormData.price}
                      onChange={(e) => setResourceFormData({ ...resourceFormData, price: Number(e.target.value) })}
                      className="w-full bg-[#011229] border border-[#0364ED]/40 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-[#027B6F]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="admin-badge" className="block text-slate-300 font-semibold mb-1">Badge *</label>
                    <input id="admin-badge"
                      type="text"
                      required
                      placeholder="e.g. FREE BOOK"
                      value={resourceFormData.badge}
                      onChange={(e) => setResourceFormData({ ...resourceFormData, badge: e.target.value })}
                      className="w-full bg-[#011229] border border-[#0364ED]/40 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-[#027B6F]"
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-badge_type" className="block text-slate-300 font-semibold mb-1">Badge style *</label>
                    <select id="admin-badge_type"
                      value={resourceFormData.badge_type}
                      onChange={(e) => setResourceFormData({ ...resourceFormData, badge_type: e.target.value as ResourceBadgeType })}
                      className="w-full bg-[#011229] border border-[#0364ED]/40 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-[#027B6F]"
                    >
                      <option value="free">Free</option>
                      <option value="premium">Premium</option>
                      <option value="official">Official</option>
                      <option value="doc">Document</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="admin-tag" className="block text-slate-300 font-semibold mb-1">Topic tag *</label>
                    <input id="admin-tag"
                      type="text"
                      required
                      placeholder="e.g. SQL & MySQL"
                      value={resourceFormData.tag}
                      onChange={(e) => setResourceFormData({ ...resourceFormData, tag: e.target.value })}
                      className="w-full bg-[#011229] border border-[#0364ED]/40 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-[#027B6F]"
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-link_text" className="block text-slate-300 font-semibold mb-1">Button text *</label>
                    <input id="admin-link_text"
                      type="text"
                      required
                      placeholder="e.g. Read Book"
                      value={resourceFormData.link_text}
                      onChange={(e) => setResourceFormData({ ...resourceFormData, link_text: e.target.value })}
                      className="w-full bg-[#011229] border border-[#0364ED]/40 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-[#027B6F]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="admin-cover_image_url" className="block text-slate-300 font-semibold mb-1">Cover Image URL</label>
                  <input id="admin-cover_image_url"
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={resourceFormData.cover_image_url || ''}
                    onChange={(e) => setResourceFormData({ ...resourceFormData, cover_image_url: e.target.value })}
                    className="w-full bg-[#011229] border border-[#0364ED]/40 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-[#027B6F]"
                  />
                </div>

                <div>
                  <label htmlFor="admin-link_url" className="block text-slate-300 font-semibold mb-1">Resource Link / PDF / Drive URL</label>
                  <input id="admin-link_url"
                    type="url"
                    placeholder="https://drive.google.com/... or download URL"
                    value={resourceFormData.link_url || ''}
                    onChange={(e) => setResourceFormData({ ...resourceFormData, link_url: e.target.value })}
                    className="w-full bg-[#011229] border border-[#0364ED]/40 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-[#027B6F]"
                  />
                  <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">
                    {resourceFormData.price > 0
                      ? 'Selling is not set up yet. A priced item with a link stays hidden from the public site.'
                      : 'Without a link starting with https:// the site shows this as coming soon.'}
                  </p>
                </div>

                <div>
                  <label htmlFor="admin-description" className="block text-slate-300 font-semibold mb-1">Short Description *</label>
                  <textarea id="admin-description"
                    rows={2}
                    required
                    placeholder="Brief overview of what students will learn..."
                    value={resourceFormData.description}
                    onChange={(e) => setResourceFormData({ ...resourceFormData, description: e.target.value })}
                    className="w-full bg-[#011229] border border-[#0364ED]/40 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-[#027B6F]"
                  />
                </div>

                <div>
                  <label htmlFor="admin-content_preview" className="block text-slate-300 font-semibold mb-1">Content Preview / Syllabus Points</label>
                  <textarea id="admin-content_preview"
                    rows={2}
                    placeholder="Detailed bullet points or module breakdown..."
                    value={resourceFormData.content_preview || ''}
                    onChange={(e) => setResourceFormData({ ...resourceFormData, content_preview: e.target.value })}
                    className="w-full bg-[#011229] border border-[#0364ED]/40 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-[#027B6F]"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="is_published"
                    checked={resourceFormData.is_published}
                    onChange={(e) => setResourceFormData({ ...resourceFormData, is_published: e.target.checked })}
                    className="rounded text-[#027B6F] focus:ring-0"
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
                    className="px-5 py-2 rounded-xl bg-[#027B6F] hover:bg-[#026258] text-white text-xs font-bold shadow-md"
                  >
                    {editingResource ? 'Update Resource' : resourceFormData.is_published ? 'Save & Publish' : 'Save Draft'}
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
