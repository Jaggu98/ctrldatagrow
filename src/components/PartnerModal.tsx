import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  Send,
  Building,
  User,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  Calendar,
  Clock,
  DollarSign,
  MessageSquare,
  Navigation,
  Briefcase,
  AlertCircle,
  Share2
} from 'lucide-react';
import { Expert } from '../data/mockData';
import { submitCampusBooking } from '../services/campusBookingService';
import {
  openWhatsApp,
  getCampusBookingUserMessage,
  getCampusBookingAdminAlert,
  CDG_OFFICIAL_WHATSAPP
} from '../services/whatsappService';

interface PartnerModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedExpert?: Expert | null;
  initialFormat?: string;
}

export const PartnerModal: React.FC<PartnerModalProps> = ({
  isOpen,
  onClose,
  preselectedExpert,
  initialFormat
}) => {
  const [formData, setFormData] = useState({
    institutionName: '',      // 1. Institution name
    contactPerson: '',        // 2. Contact person
    designation: 'CLASS TEACHER', // 3. Designation (Alphabetical default)
    officialEmail: '',        // 4. Official email
    phoneNumber: '',          // 5. Phone number
    collegeLocation: '',      // 6. College location
    department: 'Aerospace & Aeronautical Engineering', // 7. Department (Alphabetical default)
    programType: initialFormat || 'Business Analytics Workshops', // 8. Program type
    preferredTopic: preselectedExpert ? preselectedExpert.expertise : 'Business Analytics & Data-driven Decision Making with SQL & Power BI', // 9. Preferred topic
    participants: '40-60',    // 10. Expected Audience Size
    preferredDate: '',        // 11. Preferred date
    alternativeDate: '',      // 12. Alternative date
    deliveryMode: 'Hybrid (Keynote + Remote Labs)', // 13. Delivery Mode (Alphabetical default)
    sessionDuration: '90–120 min', // 14. Session duration
    venue: 'Auditorium',      // 15. Venue (Alphabetical default)
    budgetRange: 'Institutional Budget Approved', // 16. Budget range
    requirements: '',         // 17. Requirements
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string>('');
  const [isLocating, setIsLocating] = useState(false);
  const [locationStatus, setLocationStatus] = useState<string | null>(null);

  const handleGetLiveLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus('Geolocation is not supported by your browser.');
      return;
    }
    setIsLocating(true);
    setLocationStatus('Detecting live location...');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          if (res.ok) {
            const data = await res.json();
            const addr = data.address || {};
            const city = addr.city || addr.town || addr.village || addr.county || addr.state_district || '';
            const state = addr.state || '';
            const country = addr.country || '';
            const parts = [city, state, country].filter(Boolean);
            const locStr = parts.length > 0 ? parts.join(', ') : `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
            setFormData(prev => ({ ...prev, collegeLocation: locStr }));
            setLocationStatus('Live location detected successfully.');
          } else {
            setFormData(prev => ({ ...prev, collegeLocation: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}` }));
            setLocationStatus('Live coordinates detected.');
          }
        } catch {
          setFormData(prev => ({ ...prev, collegeLocation: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}` }));
          setLocationStatus('Live coordinates detected.');
        } finally {
          setIsLocating(false);
          setTimeout(() => setLocationStatus(null), 4000);
        }
      },
      (err) => {
        setIsLocating(false);
        if (err.code === 1) {
          setLocationStatus('Location permission denied. Please type your location manually.');
        } else {
          setLocationStatus('Unable to fetch live location. Please type manually.');
        }
        setTimeout(() => setLocationStatus(null), 5000);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await submitCampusBooking(formData);
      if (res.success) {
        const ref = res.referenceId || 'CB-' + Date.now().toString().slice(-6);
        setReferenceId(ref);
        setSubmitted(true);
      } else {
        setErrorMsg(res.error || 'Failed to submit campus booking request. Please check required fields.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setReferenceId('');
    setErrorMsg(null);
    onClose();
  };

  const handleSendUserReceipt = () => {
    const msg = getCampusBookingUserMessage(
      formData.contactPerson || 'Colleague',
      formData.institutionName || 'your campus',
      referenceId,
      formData.preferredTopic
    );
    openWhatsApp(formData.phoneNumber, msg);
  };

  const handleAlertAdminDesk = () => {
    const msg = getCampusBookingAdminAlert({
      institution: formData.institutionName,
      contactPerson: formData.contactPerson,
      phone: formData.phoneNumber,
      preferredDate: formData.preferredDate,
      topic: formData.preferredTopic,
      refId: referenceId
    });
    openWhatsApp(CDG_OFFICIAL_WHATSAPP, msg);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-3xl w-full p-5 sm:p-8 shadow-2xl border border-[#D7EAF3] max-h-[92vh] overflow-y-auto relative">
        
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {!submitted ? (
          <div>
            {/* Header matching Slide 12 */}
            <div className="mb-6">
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-[#EAF6FA] border border-[#D7EAF3] text-[#138A9E] text-[11px] font-bold tracking-widest uppercase mb-2">
                <span>Campus Booking Form</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F33] tracking-tight">
                Let&apos;s plan something <span className="text-[#138A9E]">valuable for your campus</span>
              </h3>
              <p className="text-xs sm:text-sm text-[#4A6D88] mt-1.5 font-normal">
                {preselectedExpert
                  ? `Configuring requested session with ${preselectedExpert.name}`
                  : 'Submit your institutional parameters below. Our academic liaison desk will verify schedule availability.'}
              </p>
            </div>

            {preselectedExpert && (
              <div className="mb-5 p-3.5 rounded-2xl bg-[#F0F7FA] border border-[#D7EAF3] flex items-center gap-3.5">
                <img
                  src={preselectedExpert.image}
                  alt={preselectedExpert.name}
                  className="w-12 h-12 rounded-xl object-cover border border-[#138A9E]"
                />
                <div>
                  <h4 className="text-sm font-bold text-[#0B1F33]">{preselectedExpert.name}</h4>
                  <p className="text-xs text-[#138A9E] font-medium">{preselectedExpert.role}</p>
                  <p className="text-[11px] text-[#4A6D88] mt-0.5">Specialization: {preselectedExpert.expertise}</p>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">

              {/* SECTION 1: Institutional & Contact Details */}
              <div className="space-y-3.5">
                <div className="flex items-center gap-2 pb-1 border-b border-[#EAF4F8]">
                  <Building className="w-4 h-4 text-[#138A9E]" />
                  <span className="text-xs font-bold text-[#0B1F33] tracking-wider uppercase">
                    1. Institutional &amp; Contact Details
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Institution name */}
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F33] mb-1">
                      Institution Name <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Building className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        required
                        placeholder="e.g. SRM / GITAM / IIT"
                        value={formData.institutionName}
                        onChange={(e) => setFormData({ ...formData, institutionName: e.target.value })}
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-[#0B1F33] focus:border-[#138A9E] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Contact person */}
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F33] mb-1">
                      Contact Person <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        required
                        placeholder="e.g. Dr. K. Sharma"
                        value={formData.contactPerson}
                        onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-[#0B1F33] focus:border-[#138A9E] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Designation (Alphabetical select) */}
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F33] mb-1">
                      Designation <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                      <select
                        value={formData.designation}
                        onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-[#0B1F33] focus:border-[#138A9E] focus:outline-none bg-white cursor-pointer"
                      >
                        <option value="ASSISTANT PROFESSOR">ASSISTANT PROFESSOR</option>
                        <option value="ASSOCIATE PROFESSOR">ASSOCIATE PROFESSOR</option>
                        <option value="CLASS TEACHER">CLASS TEACHER</option>
                        <option value="DEAN / PRINCIPAL">DEAN / PRINCIPAL</option>
                        <option value="DEPARTMENT HEAD (HOD)">DEPARTMENT HEAD (HOD)</option>
                        <option value="PLACEMENT OFFICER">PLACEMENT OFFICER</option>
                        <option value="PROFESSOR">PROFESSOR</option>
                        <option value="STUDENT BODY LEAD">STUDENT BODY LEAD</option>
                      </select>
                    </div>
                  </div>

                  {/* Official email */}
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F33] mb-1">
                      Official Email <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="email"
                        required
                        placeholder="dean.academics@college.edu.in"
                        value={formData.officialEmail}
                        onChange={(e) => setFormData({ ...formData, officialEmail: e.target.value })}
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-[#0B1F33] focus:border-[#138A9E] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Phone number */}
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F33] mb-1">
                      Phone / WhatsApp Number <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="tel"
                        required
                        placeholder="+91 98765 43210"
                        value={formData.phoneNumber}
                        onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-[#0B1F33] focus:border-[#138A9E] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Location with Live GPS Option */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-semibold text-[#0B1F33]">
                        Location <span className="text-red-500">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={handleGetLiveLocation}
                        disabled={isLocating}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#138A9E] hover:text-[#0B1F33] transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Navigation className={`w-3 h-3 ${isLocating ? 'animate-spin' : ''}`} />
                        <span>{isLocating ? 'Locating...' : 'Live Location'}</span>
                      </button>
                    </div>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        required
                        placeholder="Type location or use live GPS"
                        value={formData.collegeLocation}
                        onChange={(e) => setFormData({ ...formData, collegeLocation: e.target.value })}
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-[#0B1F33] focus:border-[#138A9E] focus:outline-none"
                      />
                    </div>
                    {locationStatus && (
                      <p className="text-[10px] text-[#138A9E] mt-1 font-medium">{locationStatus}</p>
                    )}
                  </div>
                </div>

                {/* Department (Alphabetical default) */}
                <div>
                  <label className="block text-xs font-semibold text-[#0B1F33] mb-1">
                    Department (Engineering &amp; Technology Branches) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                    <select
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-[#0B1F33] focus:border-[#138A9E] focus:outline-none bg-white cursor-pointer"
                    >
                      <option value="Aerospace & Aeronautical Engineering">Aerospace &amp; Aeronautical Engineering</option>
                      <option value="Artificial Intelligence & Data Science (AI & DS)">Artificial Intelligence &amp; Data Science (AI &amp; DS)</option>
                      <option value="Automobile Engineering">Automobile Engineering</option>
                      <option value="Biomedical & Biotechnology Engineering">Biomedical &amp; Biotechnology Engineering</option>
                      <option value="Chemical Engineering">Chemical Engineering</option>
                      <option value="Civil & Structural Engineering">Civil &amp; Structural Engineering</option>
                      <option value="Computer Science & Engineering (CSE)">Computer Science &amp; Engineering (CSE)</option>
                      <option value="Cyber Security & Forensics">Cyber Security &amp; Forensics</option>
                      <option value="Electrical & Electronics Engineering (EEE)">Electrical &amp; Electronics Engineering (EEE)</option>
                      <option value="Electronics & Communication Engineering (ECE)">Electronics &amp; Communication Engineering (ECE)</option>
                      <option value="Industrial & Production Engineering">Industrial &amp; Production Engineering</option>
                      <option value="Information Technology (IT)">Information Technology (IT)</option>
                      <option value="Management & Business Studies (MBA/BBA)">Management &amp; Business Studies (MBA/BBA)</option>
                      <option value="Mechanical Engineering">Mechanical Engineering</option>
                      <option value="Mechatronics & Robotics">Mechatronics &amp; Robotics</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* SECTION 2: Program & Topic Scope */}
              <div className="space-y-3.5">
                <div className="flex items-center gap-2 pb-1 border-b border-[#EAF4F8]">
                  <GraduationCap className="w-4 h-4 text-[#138A9E]" />
                  <span className="text-xs font-bold text-[#0B1F33] tracking-wider uppercase">
                    2. Program &amp; Topic Scope
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Program type */}
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F33] mb-1">
                      Program Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.programType}
                      onChange={(e) => setFormData({ ...formData, programType: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-[#0B1F33] focus:border-[#138A9E] focus:outline-none bg-white cursor-pointer"
                    >
                      <option value="Azure Databricks & Cloud Analytics">Azure Databricks &amp; Cloud Analytics</option>
                      <option value="Business Analytics & Decision Making">Business Analytics &amp; Decision Making</option>
                      <option value="Career Readiness & Placement Acceleration">Career Readiness &amp; Placement Acceleration</option>
                      <option value="Hackathon Mentorship & Project Evaluation">Hackathon Mentorship &amp; Project Evaluation</option>
                      <option value="Hands-on Technical Bootcamp">Hands-on Technical Bootcamp</option>
                      <option value="Keynote Address & Tech Symposium">Keynote Address &amp; Tech Symposium</option>
                      <option value="Microsoft Excel & Analytics Mastery">Microsoft Excel &amp; Analytics Mastery</option>
                      <option value="Power BI & Tableau Dashboard Sprint">Power BI &amp; Tableau Dashboard Sprint</option>
                      <option value="Python for Modern Data Analytics">Python for Modern Data Analytics</option>
                      <option value="SQL & MySQL Optimization Workshop">SQL &amp; MySQL Optimization Workshop</option>
                    </select>
                  </div>

                  {/* Audience size */}
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F33] mb-1">
                      Expected Audience Size <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.participants}
                      onChange={(e) => setFormData({ ...formData, participants: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-[#0B1F33] focus:border-[#138A9E] focus:outline-none bg-white cursor-pointer"
                    >
                      <option value="20-40">20–40 (Focused Batch)</option>
                      <option value="40-60">40–60 (Standard Class/Hall)</option>
                      <option value="60-120">60–120 (Combined Department)</option>
                      <option value="120-250">120–250 (Auditorium Keynote)</option>
                      <option value="250+">250+ (College-wide Symposium)</option>
                    </select>
                  </div>
                </div>

                {/* Preferred topic */}
                <div>
                  <label className="block text-xs font-semibold text-[#0B1F33] mb-1">
                    Preferred Topic <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SQL & MySQL, Business Analytics, Power BI & Tableau, Python..."
                    value={formData.preferredTopic}
                    onChange={(e) => setFormData({ ...formData, preferredTopic: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-[#0B1F33] focus:border-[#138A9E] focus:outline-none"
                  />
                </div>
              </div>

              {/* SECTION 3: Schedule, Delivery & Logistics */}
              <div className="space-y-3.5">
                <div className="flex items-center gap-2 pb-1 border-b border-[#EAF4F8]">
                  <Calendar className="w-4 h-4 text-[#138A9E]" />
                  <span className="text-xs font-bold text-[#0B1F33] tracking-wider uppercase">
                    3. Schedule, Logistics, Venue &amp; Budget
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Preferred Date */}
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F33] mb-1">
                      Preferred Date <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="date"
                        required
                        value={formData.preferredDate}
                        onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-[#0B1F33] focus:border-[#138A9E] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Alternative Date */}
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F33] mb-1">
                      Alternative Date
                    </label>
                    <input
                      type="date"
                      value={formData.alternativeDate}
                      onChange={(e) => setFormData({ ...formData, alternativeDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-[#0B1F33] focus:border-[#138A9E] focus:outline-none"
                    />
                  </div>

                  {/* Delivery mode */}
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F33] mb-1">
                      Delivery Mode <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.deliveryMode}
                      onChange={(e) => setFormData({ ...formData, deliveryMode: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-[#0B1F33] focus:border-[#138A9E] focus:outline-none bg-white cursor-pointer"
                    >
                      <option value="Hybrid (Keynote + Remote Labs)">Hybrid (Keynote + Remote Labs)</option>
                      <option value="In-Person Campus Session (On-Site)">In-Person Campus Session (On-Site)</option>
                      <option value="Virtual / Live Interactive Webinar">Virtual / Live Interactive Webinar</option>
                    </select>
                  </div>

                  {/* Duration */}
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F33] mb-1">
                      Duration <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                      <select
                        value={formData.sessionDuration}
                        onChange={(e) => setFormData({ ...formData, sessionDuration: e.target.value })}
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-[#0B1F33] focus:border-[#138A9E] focus:outline-none bg-white cursor-pointer"
                      >
                        <option value="60–90 min">60–90 min (Keynote)</option>
                        <option value="90–120 min">90–120 min (Workshop)</option>
                        <option value="Half Day (3–4 hrs)">Half Day (3–4 hrs hands-on)</option>
                        <option value="Full Day Bootcamp (6 hrs)">Full Day Bootcamp (6 hrs)</option>
                      </select>
                    </div>
                  </div>

                  {/* Venue */}
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F33] mb-1">
                      Venue <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.venue}
                      onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-[#0B1F33] focus:border-[#138A9E] focus:outline-none bg-white cursor-pointer"
                    >
                      <option value="Auditorium">Auditorium</option>
                      <option value="Computer Lab">Computer Lab</option>
                      <option value="Seminar Hall">Seminar Hall</option>
                      <option value="Virtual Zoom / Teams Room">Virtual Zoom / Teams Room</option>
                    </select>
                  </div>

                  {/* Budget Allocation */}
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F33] mb-1">
                      Budget Allocation <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <DollarSign className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                      <select
                        value={formData.budgetRange}
                        onChange={(e) => setFormData({ ...formData, budgetRange: e.target.value })}
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-[#0B1F33] focus:border-[#138A9E] focus:outline-none bg-white cursor-pointer"
                      >
                        <option value="Institutional Budget Approved">Institutional Budget Approved</option>
                        <option value="Sponsored / Industry Grant">Sponsored / Industry Grant</option>
                        <option value="Student Delegate Registration Model">Student Delegate Registration Model</option>
                        <option value="Seeking Subsidized Academic Pricing">Seeking Subsidized Academic Pricing</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Requirements */}
                <div>
                  <label className="block text-xs font-semibold text-[#0B1F33] mb-1">
                    Specific Syllabus Mapping or Speaker Requirements
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Mention specific course modules, semester year, projector/lab setup, or speaker background preferences..."
                    value={formData.requirements}
                    onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-[#0B1F33] focus:border-[#138A9E] focus:outline-none"
                  />
                </div>
              </div>

              {/* Verified note */}
              <div className="p-3 rounded-xl bg-[#F0F7FA] border border-[#D7EAF3] flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#138A9E] shrink-0" />
                <p className="text-[11px] text-[#244866] font-medium italic">
                  &ldquo;The calendar offers only dates with genuinely configured expert availability.&rdquo;
                </p>
              </div>

              {/* Submit CTA */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 bg-[#1769AA] hover:bg-[#0B1F33] text-white text-xs sm:text-sm font-semibold px-6 py-2.5 rounded-xl shadow-md transition-all active:scale-[0.98] cursor-pointer disabled:opacity-60"
                >
                  {loading ? (
                    <span>Saving request to database...</span>
                  ) : (
                    <>
                      <span>Submit Campus Booking Request</span>
                      <Send className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>
        ) : (
          /* Submission Confirmation */
          <div className="text-center py-8 sm:py-10">
            <div className="w-16 h-16 bg-[#2BAE66]/15 text-[#2BAE66] rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-2xl font-extrabold text-[#0B1F33]">
              Campus Request Saved
            </h4>
            <p className="text-sm text-[#4A6D88] mt-2 max-w-md mx-auto">
              Thank you, <span className="font-semibold text-[#0B1F33]">{formData.contactPerson || 'Partner'}</span> ({formData.designation}). Your institutional request for <span className="font-semibold text-[#0B1F33]">{formData.institutionName || 'your institution'}</span> has been recorded in the database.
            </p>

            {/* Reference Badge */}
            <div className="mt-3 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-mono font-bold">
              <span>Booking Ref: {referenceId}</span>
            </div>

            <div className="mt-4 p-4 rounded-xl bg-[#F4F9FC] border border-[#D7EAF3] max-w-sm mx-auto text-xs text-slate-600 text-left space-y-1">
              <p>Department: <span className="font-bold text-[#0B1F33]">{formData.department}</span></p>
              <p>Program: <span className="font-bold text-[#0B1F33]">{formData.programType}</span></p>
              <p>Topic: <span className="font-bold text-[#0B1F33]">{formData.preferredTopic}</span></p>
              <p>Date: <span className="font-bold text-[#0B1F33]">{formData.preferredDate}</span></p>
              <p>Audience Size: <span className="font-bold text-[#0B1F33]">{formData.participants} Students</span></p>
              <p>Venue: <span className="font-bold text-[#0B1F33]">{formData.venue}</span></p>
              <p>Status: <span className="font-bold text-amber-600">Pending Academic Desk Review</span></p>
            </div>

            {/* WhatsApp Notification Actions */}
            <div className="mt-6 space-y-2 max-w-sm mx-auto">
              <button
                type="button"
                onClick={handleSendUserReceipt}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm transition-all"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Receive WhatsApp Acknowledgement</span>
              </button>
              
              <button
                type="button"
                onClick={handleAlertAdminDesk}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#1286A0] hover:bg-[#0B1F33] text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Send Direct Notice to CDG Desk (+91)</span>
              </button>
            </div>

            <button
              onClick={handleReset}
              className="mt-6 bg-[#0B1F33] hover:bg-[#1769AA] text-white text-xs font-semibold px-6 py-2.5 rounded-xl shadow-sm transition-all cursor-pointer"
            >
              Close Window
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
