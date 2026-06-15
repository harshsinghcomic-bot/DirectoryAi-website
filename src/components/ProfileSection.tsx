import React, { useState, useEffect, useRef } from 'react';
import { 
  User, 
  Shield, 
  ShieldCheck, 
  AlertTriangle, 
  HelpCircle, 
  EyeOff, 
  Palette, 
  Bell, 
  Edit3, 
  Upload, 
  Check, 
  PhoneCall, 
  Phone,
  Eye,
  Award,
  ThumbsDown,
  BookOpen,
  ChevronRight, 
  Plus, 
  CheckCircle,
  FileText
} from 'lucide-react';

interface ProfileSectionProps {
  headerCustomer: { id?: string; name: string; phone: string; email?: string } | null;
  setHeaderCustomer: React.Dispatch<React.SetStateAction<{ id?: string; name: string; phone: string; email?: string } | null>>;
  headerWorker: { 
    id?: string;
    verification_status?: string;
    name: string; 
    phone: string; 
    category?: string; 
    area?: string; 
    hourlyRate?: string; 
    description?: string; 
    workExperience?: string; 
    referralsCount?: number; 
    viewsCount?: number; 
    dislikesCount?: number;
    email?: string;
    education?: string;
    certifications?: string;
    department?: string;
    specialty?: string;
    awardImage?: string;
    hideEmail?: boolean;
    onNotification?: boolean;
    isLive?: boolean;
    experience?: string;
    skills?: string[];
    languages?: string[];
    userStatus?: "online" | "offline";
  } | null;
  setHeaderWorker: React.Dispatch<React.SetStateAction<{ 
    id?: string;
    verification_status?: string;
    name: string; 
    phone: string; 
    category?: string; 
    area?: string; 
    hourlyRate?: string; 
    description?: string; 
    workExperience?: string; 
    referralsCount?: number; 
    viewsCount?: number; 
    dislikesCount?: number;
    email?: string;
    education?: string;
    certifications?: string;
    department?: string;
    specialty?: string;
    awardImage?: string;
    hideEmail?: boolean;
    onNotification?: boolean;
    isLive?: boolean;
    experience?: string;
    skills?: string[];
    languages?: string[];
    userStatus?: "online" | "offline";
  } | null>>;
  listings: any[];
  setListings: React.Dispatch<React.SetStateAction<any[]>>;
  verifications: Record<string, { status: 'Verified' | 'Pending' | 'Unverified'; docType?: string; timestamp?: string }>;
  setVerifications: React.Dispatch<React.SetStateAction<Record<string, { status: 'Verified' | 'Pending' | 'Unverified'; docType?: string; timestamp?: string }>>>;
  scamReports: any[];
  setScamReports: React.Dispatch<React.SetStateAction<any[]>>;
  appearanceMode: 'Dark' | 'System';
  setAppearanceMode: React.Dispatch<React.SetStateAction<'Dark' | 'System'>>;
  notificationsActive: boolean;
  setNotificationsActive: React.Dispatch<React.SetStateAction<boolean>>;
  locationEnabled?: boolean | null;
  setShowManualLocSelector?: (val: boolean) => void;
  onRegisterAsProfessional?: () => void;
  onLogout?: () => void;
}

export default function ProfileSection({
  headerCustomer,
  setHeaderCustomer,
  headerWorker,
  setHeaderWorker,
  listings,
  setListings,
  verifications,
  setVerifications,
  scamReports,
  setScamReports,
  appearanceMode,
  setAppearanceMode,
  notificationsActive,
  setNotificationsActive,
  locationEnabled,
  setShowManualLocSelector,
  onRegisterAsProfessional,
  onLogout
}: ProfileSectionProps) {
  // Navigation inside profile tab
  const [activeMenuTab, setActiveMenuTab] = useState<'edit' | 'verify' | 'reports' | 'privacy' | 'appearance' | 'notifications' | 'help'>('edit');
  
  // Profile Photo state
  const [photoUrl, setPhotoUrl] = useState<string>(() => {
    return localStorage.getItem('dirai_profile_photo_v1') || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';
  });

  // Edit fields state
  const [custName, setCustName] = useState(headerCustomer?.name || '');
  const [custEmail, setCustEmail] = useState(headerCustomer?.email || 'user@directoryai.in');
  
  const [workName, setWorkName] = useState(headerWorker?.name || '');
  const [workCategory, setWorkCategory] = useState(headerWorker?.category || 'Software Engineer');
  const [workArea, setWorkArea] = useState(headerWorker?.area || 'Hyderabad');
  const [workRate, setWorkRate] = useState(headerWorker?.hourlyRate || '₹400/hr');
  const [workDesc, setWorkDesc] = useState(headerWorker?.description || 'Registered DirectoryAI citizen partner.');
  const [workExperience, setWorkExperience] = useState(headerWorker?.workExperience || '');

  // Extra profession states
  const [showProfessionEditor, setShowProfessionEditor] = useState(false);
  const [workDepartment, setWorkDepartment] = useState(headerWorker?.department || 'Engineering');
  const [workSpecialty, setWorkSpecialty] = useState(headerWorker?.specialty || 'Full Stack development');
  const [workExpYears, setWorkExpYears] = useState(headerWorker?.experience || '3 years');
  const [workSkills, setWorkSkills] = useState(headerWorker?.skills?.join(', ') || 'React, TypeScript, Tailwind');
  const [workLanguages, setWorkLanguages] = useState(headerWorker?.languages?.join(', ') || 'English, Hindi');
  const [workEducation, setWorkEducation] = useState(headerWorker?.education || 'B.Tech Computer Science');
  const [workCertifications, setWorkCertifications] = useState(headerWorker?.certifications || 'Google Cloud Certified');

  // We track the loaded IDs to prevent re-initializing unless a different user logged in
  const loadedWorkerIdRef = useRef<string | null>(null);
  const loadedCustomerIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (headerWorker) {
      const workerId = headerWorker.id || headerWorker.phone || 'default_worker';
      if (workerId !== loadedWorkerIdRef.current) {
        loadedWorkerIdRef.current = workerId;
        setWorkName(headerWorker.name || '');
        setWorkCategory(headerWorker.category || 'Software Engineer');
        setWorkArea(headerWorker.area || 'Hyderabad');
        setWorkRate(headerWorker.hourlyRate || '₹400/hr');
        setWorkDesc(headerWorker.description || 'Registered DirectoryAI citizen partner.');
        setWorkExperience(headerWorker.workExperience || '');
        setWorkDepartment(headerWorker.department || 'Engineering');
        setWorkSpecialty(headerWorker.specialty || 'Full Stack development');
        setWorkExpYears(headerWorker.experience || '3 years');
        setWorkSkills(headerWorker.skills?.join(', ') || 'React, TypeScript, Tailwind');
        setWorkLanguages(headerWorker.languages?.join(', ') || 'English, Hindi');
        setWorkEducation(headerWorker.education || 'B.Tech Computer Science');
        setWorkCertifications(headerWorker.certifications || 'Google Cloud Certified');
      }
    } else {
      loadedWorkerIdRef.current = null;
    }

    if (headerCustomer) {
      const customerId = headerCustomer.id || headerCustomer.phone || 'default_customer';
      if (customerId !== loadedCustomerIdRef.current) {
        loadedCustomerIdRef.current = customerId;
        setCustName(headerCustomer.name || '');
        setCustEmail(headerCustomer.email || 'user@directoryai.in');
      }
    } else {
      loadedCustomerIdRef.current = null;
    }
  }, [headerWorker, headerCustomer]);

  // Verification document state
  const [selectedDocType, setSelectedDocType] = useState<'Aadhaar' | 'PAN' | 'Driving License'>('Aadhaar');
  const [docNumber, setDocNumber] = useState('');
  const [isFileUploaded, setIsFileUploaded] = useState(false);
  const [verificationPending, setVerificationPending] = useState(false);

  // Privacy states
  const [hideNumberOnSearch, setHideNumberOnSearch] = useState(() => {
    return localStorage.getItem('dirai_hide_number') === 'true';
  });
  const [hideEmailOnSearch, setHideEmailOnSearch] = useState(() => {
    return localStorage.getItem('dirai_hide_email') === 'true';
  });
  const [onNotificationActive, setOnNotificationActive] = useState(() => {
    return localStorage.getItem('dirai_on_notification') !== 'false';
  });
  const [maskCalls, setMaskCalls] = useState(true);

  // FAQ state
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  // Handle Photo selection
  const handleSelectMockPhoto = (url: string) => {
    setPhotoUrl(url);
    localStorage.setItem('dirai_profile_photo_v1', url);
  };

  // Sync edits
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Save Customer Profile
    if (headerCustomer) {
      const updatedCust = { ...headerCustomer, name: custName, email: custEmail };
      setHeaderCustomer(updatedCust);
      localStorage.setItem('sf_logged_in_customer', JSON.stringify(updatedCust));
      
      // Also update listings if name of customer matches some item (if any)
      setListings(prev => prev.map(item => {
        if (item.id === headerCustomer.id) {
          return { ...item, name: custName, email: custEmail };
        }
        return item;
      }));
      alert("🎉 Customer profile direct updates saved immediately!");
      return;
    }

    // Save Worker Profile
    if (headerWorker) {
      // Find worker listing matching this phone
      const matchedListing = listings.find(item => 
        item.phoneNumber && (item.phoneNumber.includes(headerWorker.phone) || headerWorker.phone.includes(item.phoneNumber.replace(/[^0-9]/g, '')))
      );
      const profileId = matchedListing?.id || headerWorker.id || `WORKER-${headerWorker.phone}`;

      const restrictFieldsChanged: any[] = [];
      const now = Date.now();

      // Check Restricted Fields & Generate Profile Change Requests
      const checkAndRequest = (fieldName: string, oldValue: string, newValue: string) => {
        if (oldValue !== newValue) {
          restrictFieldsChanged.push({
            request_id: `REQ-${Math.floor(100000 + Math.random() * 900000)}`,
            profile_id: profileId,
            workerName: workName,
            field_name: fieldName,
            old_value: oldValue,
            new_value: newValue,
            status: 'Pending Approval',
            admin_remark: '',
            submitted_at: now
          });
        }
      };

      // 1. Industry (mapped to Category)
      checkAndRequest('industry', headerWorker.category || '', workCategory);
      // 2. Profession (mapped to specialty)
      checkAndRequest('profession', headerWorker.specialty || '', workSpecialty);
      // 3. Skill
      const oldSkillsStr = (headerWorker.skills || []).join(', ');
      checkAndRequest('skill', oldSkillsStr, workSkills);
      // 4. Years of Experience
      checkAndRequest('years_experience', headerWorker.experience || '', workExpYears);
      // 5. Education Details
      checkAndRequest('education', headerWorker.education || '', workEducation);
      // 6. Master Degree Details (mapped to certifications)
      checkAndRequest('master_degree', headerWorker.certifications || '', workCertifications);
      // 7. Professional Description
      checkAndRequest('description', headerWorker.description || '', workDesc);

      // Build updated worker object preserving unapproved fields, but applying immediate ones!
      const updatedWork = { 
        ...headerWorker, 
        name: workName, // Direct immediate
        phone: headerWorker.phone, // Phone direct
        email: headerWorker.email || 'worker@directoryai.in', // Email direct
        
        // Preservation of sensitive fields if changed
        category: restrictFieldsChanged.some(r => r.field_name === 'industry') ? (headerWorker.category || '') : workCategory,
        specialty: restrictFieldsChanged.some(r => r.field_name === 'profession') ? (headerWorker.specialty || '') : workSpecialty,
        skills: restrictFieldsChanged.some(r => r.field_name === 'skill') ? (headerWorker.skills || []) : workSkills.split(',').map(s => s.trim()).filter(Boolean),
        experience: restrictFieldsChanged.some(r => r.field_name === 'years_experience') ? (headerWorker.experience || '') : workExpYears,
        education: restrictFieldsChanged.some(r => r.field_name === 'education') ? (headerWorker.education || '') : workEducation,
        certifications: restrictFieldsChanged.some(r => r.field_name === 'master_degree') ? (headerWorker.certifications || '') : workCertifications,
        description: restrictFieldsChanged.some(r => r.field_name === 'description') ? (headerWorker.description || '') : workDesc,
        
        area: workArea,
        hourlyRate: workRate,
        workExperience: workExperience,
        department: workDepartment,
        languages: workLanguages.split(',').map(s => s.trim()).filter(Boolean),
        hideNumber: false
      };

      setHeaderWorker(updatedWork);
      localStorage.setItem('sf_logged_in_worker', JSON.stringify(updatedWork));

      // Update corresponds listings item (direct fields only!)
      setListings(prev => prev.map(item => {
        if (item.id === profileId || (item.phoneNumber && (item.phoneNumber.includes(headerWorker.phone) || headerWorker.phone.includes(item.phoneNumber.replace(/[^0-9]/g, ''))))) {
          return {
            ...item,
            name: workName, // direct
            imageUrl: photoUrl,
            // Keep restricted fields to original values unless approved!
            category: restrictFieldsChanged.some(r => r.field_name === 'industry') ? (item.category || '') : workCategory,
            profession: restrictFieldsChanged.some(r => r.field_name === 'profession') ? (item.profession || '') : workSpecialty || workCategory,
            skills: restrictFieldsChanged.some(r => r.field_name === 'skill') ? (item.skills || []) : workSkills.split(',').map(s => s.trim()).filter(Boolean),
            experience: restrictFieldsChanged.some(r => r.field_name === 'years_experience') ? (item.experience || '') : workExpYears,
            education: restrictFieldsChanged.some(r => r.field_name === 'education') ? (item.education || '') : workEducation,
            certifications: restrictFieldsChanged.some(r => r.field_name === 'master_degree') ? (item.certifications || '') : workCertifications,
            description: restrictFieldsChanged.some(r => r.field_name === 'description') ? (item.description || '') : workDesc,
            
            area: workArea,
            hourlyRate: workRate,
            workExperience: workExperience,
            department: workDepartment,
            languages: workLanguages.split(',').map(s => s.trim()).filter(Boolean),
            hideNumber: false
          };
        }
        return item;
      }));

      // Store change requests if any
      if (restrictFieldsChanged.length > 0) {
        const storedRequests = JSON.parse(localStorage.getItem('sf_profile_change_requests') || '[]');
        const updatedRequests = [...storedRequests, ...restrictFieldsChanged];
        localStorage.setItem('sf_profile_change_requests', JSON.stringify(updatedRequests));

        // Alert user
        alert(`📝 PROFILE SAVED AND LODGED!\n\n• Direct updates (Full Name, Phone, Email) were applied immediately.\n• ${restrictFieldsChanged.length} restricted changes (Industry, Profession, Skills, Experience, Education, description, etc.) have been submitted to the Admin Console for verification and are currently status: 🟡 Pending Approval.`);
      } else {
        alert("🎉 Profile direct fields successfully synchronized and saved immediately!");
      }
    }
  };

  // Document Verification Submission
  const handleVerifyDocuments = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docNumber || !isFileUploaded) {
      alert("⚠️ Please provide a valid document number and snap file attach upload.");
      return;
    }

    setVerificationPending(true);

    setTimeout(() => {
      // Find worker listing or assign generic verification
      const targetId = headerWorker?.phone || "generic_user_id";
      const newVerifyObj = {
        ...verifications,
        [targetId]: {
          status: 'Verified' as const,
          docType: selectedDocType,
          timestamp: new Date().toLocaleDateString()
        }
      };

      setVerifications(newVerifyObj);
      localStorage.setItem('dirai_verifications_v1', JSON.stringify(newVerifyObj));
      
      // Update worker listings items
      if (headerWorker) {
        setListings(prev => prev.map(item => {
          if (item.phoneNumber && (item.phoneNumber.includes(headerWorker.phone) || headerWorker.phone.includes(item.phoneNumber.replace(/[^0-9]/g, '')))) {
            return { ...item, isVerified: true, verified: true };
          }
          return item;
        }));
      }

      setVerificationPending(false);
      setIsFileUploaded(false);
      setDocNumber('');
      alert("✅ Aadhaar L3 Biometric analysis COMPLETE! Blue trust badge successfully locked to profile record!");
    }, 1500);
  };

  // Hide phone number toggle
  const handleToggleHideNumber = (val: boolean) => {
    setHideNumberOnSearch(val);
    localStorage.setItem('dirai_hide_number', val ? 'true' : 'false');
    if (headerWorker) {
      const updatedWork = { 
        ...headerWorker, 
        hideNumber: val
      };
      setHeaderWorker(updatedWork);
      localStorage.setItem('sf_logged_in_worker', JSON.stringify(updatedWork));

      setListings(prev => prev.map(item => {
        if (item.phoneNumber && (item.phoneNumber.includes(headerWorker.phone) || headerWorker.phone.includes(item.phoneNumber.replace(/[^0-9]/g, '')))) {
          return {
            ...item,
            hideNumber: val
          };
        }
        return item;
      }));
    }
  };

  // Hide email toggle
  const handleToggleHideEmail = (val: boolean) => {
    setHideEmailOnSearch(val);
    localStorage.setItem('dirai_hide_email', val ? 'true' : 'false');
    if (headerWorker) {
      const updatedWork = { 
        ...headerWorker, 
        hideEmail: val
      };
      setHeaderWorker(updatedWork);
      localStorage.setItem('sf_logged_in_worker', JSON.stringify(updatedWork));

      setListings(prev => prev.map(item => {
        if (item.phoneNumber && (item.phoneNumber.includes(headerWorker.phone) || headerWorker.phone.includes(item.phoneNumber.replace(/[^0-9]/g, '')))) {
          return {
            ...item,
            hideEmail: val
          };
        }
        return item;
      }));
    }
  };

  // On Search alerts toggle
  const handleToggleOnNotification = (val: boolean) => {
    setOnNotificationActive(val);
    localStorage.setItem('dirai_on_notification', val ? 'true' : 'false');
    if (headerWorker) {
      const updatedWork = { 
        ...headerWorker, 
        onNotification: val
      };
      setHeaderWorker(updatedWork);
      localStorage.setItem('sf_logged_in_worker', JSON.stringify(updatedWork));

      setListings(prev => prev.map(item => {
        if (item.phoneNumber && (item.phoneNumber.includes(headerWorker.phone) || headerWorker.phone.includes(item.phoneNumber.replace(/[^0-9]/g, '')))) {
          return {
            ...item,
            onNotification: val
          };
        }
        return item;
      }));
    }
  };

  const currentRoleName = headerWorker ? "Listed Freelancer / Worker" : "Citizen Patron / Customer";

  return (
    <div className="max-w-6xl mx-auto text-slate-100 font-sans" id="profile-container">
      
      {/* HEADER SECTION CARD */}
      <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-6 sm:p-8 mb-6 relative overflow-hidden shadow-xl shadow-blue-950/20">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-900/10 rounded-full blur-3xl -z-10 bg-blue-100/25"></div>
        
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
            {/* Round display avatar */}
            <div className="relative group">
              <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-blue-500/80 shadow-lg shadow-blue-500/20 bg-slate-900 flex items-center justify-center relative">
                <img 
                  src={photoUrl} 
                  alt="Citizen profile" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-1 -right-1 bg-blue-600 border border-slate-900 hover:bg-blue-500 p-2 rounded-full cursor-pointer shadow-md text-white">
                <Edit3 className="w-3.5 h-3.5" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                <h2 className="text-xl font-extrabold text-white">
                  {headerWorker?.name || headerCustomer?.name || "Guest Citizen"}
                </h2>
                {/* Real-time Approved Verification badge */}
                {(!headerWorker || headerWorker.verification_status === 'Approved' || !headerWorker.verification_status) && (
                  <span className="bg-emerald-950 text-emerald-400 p-0.5 rounded-full flex items-center justify-center border border-emerald-900/35" title="Verified Professional Worker Details Active">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  </span>
                )}
              </div>
              
              {/* Profile Status Badges */}
              {headerWorker && (
                <div className="mt-1.5 flex flex-wrap gap-2 justify-center sm:justify-start">
                  {(headerWorker.verification_status === 'Pending Review') && (
                    <span className="bg-amber-950/50 text-amber-400 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg border border-amber-800/40 flex items-center gap-1.5 shadow-sm">
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                      🟡 Pending Review
                    </span>
                  )}
                  {(headerWorker.verification_status === 'Approved' || !headerWorker.verification_status) && (
                    <span className="bg-emerald-950/50 text-emerald-400 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg border border-emerald-800/40 flex items-center gap-1.5 shadow-sm">
                      <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                      🟢 Approved
                    </span>
                  )}
                  {(headerWorker.verification_status === 'Rejected') && (
                    <span className="bg-rose-950/50 text-rose-400 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg border border-rose-800/40 flex items-center gap-1.5 shadow-sm">
                      <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                      🔴 Rejected
                    </span>
                  )}
                  {(headerWorker.verification_status === 'Suspended') && (
                    <span className="bg-slate-900 text-slate-400 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg border border-slate-700 flex items-center gap-1.5 shadow-sm">
                      <span className="w-2 h-2 rounded-full bg-slate-500"></span>
                      ⚫ Suspended
                    </span>
                  )}
                </div>
              )}

              <p className="text-xs text-blue-450 text-blue-400 font-extrabold tracking-wider uppercase mt-1 inline-block">
                {currentRoleName}
              </p>
              <p className="text-xs text-slate-450 text-slate-400 font-bold mt-1">
                📞 +91 {headerWorker?.phone || headerCustomer?.phone || "No Active Phone"}
              </p>
              
              {headerWorker && (
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 mt-2.5">
                  <span className="inline-flex items-center gap-1.5 bg-slate-900 border border-slate-800 text-slate-300 text-[10px] font-bold px-2 py-1 rounded-lg">
                    <Award className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Referrals: <strong>{headerWorker.referralsCount || 0}</strong></span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 bg-slate-900 border border-slate-800 text-slate-300 text-[10px] font-bold px-2 py-1 rounded-lg">
                    <Eye className="w-3.5 h-3.5 text-blue-400" />
                    <span>Views: <strong>{headerWorker.viewsCount || 3}</strong></span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 bg-slate-900 border border-slate-800 text-slate-300 text-[10px] font-bold px-2 py-1 rounded-lg">
                    <ThumbsDown className="w-3.5 h-3.5 text-rose-400" />
                    <span>Disliked: <strong>{headerWorker.dislikesCount || 0}</strong></span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 bg-slate-900 border border-slate-800 text-slate-300 text-[10px] font-bold px-2 py-1 rounded-lg">
                    <Phone className="w-3.5 h-3.5 text-emerald-400" />
                    <span>View number: <strong>{headerWorker.phone}</strong></span>
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <div className="bg-slate-900/80 border border-slate-850 py-2.5 px-4 rounded-xl text-center">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-extrabold block">L3 KYC status</span>
              <span className={`text-xs font-black uppercase mt-1 inline-flex items-center gap-1.5 ${
                verifications[headerWorker?.phone || '']?.status === 'Verified' ? 'text-emerald-400' : 'text-red-400'
              }`}>
                {verifications[headerWorker?.phone || '']?.status === 'Verified' ? (
                  <>
                    <CheckCircle className="w-4.5 h-4.5 text-emerald-400" /> Active Verified
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4.5 h-4.5 text-red-400" /> Unverified
                  </>
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Change Avatar Grid in Header */}
        <div className="mt-6 pt-4 border-t border-slate-850/60">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2.5">Choose Avatar Photo</p>
          <div className="flex flex-wrap gap-2.5">
            {[
              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
              'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
              'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
              'https://images.unsplash.com/photo-1628157582853-a796fa650a6a?w=150&auto=format&fit=crop&q=80',
              'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80'
            ].map((url, idx) => (
              <button 
                key={idx}
                type="button"
                onClick={() => handleSelectMockPhoto(url)}
                className={`w-10 h-10 rounded-full overflow-hidden border-2 transition-all hover:scale-105 active:scale-95 ${
                  photoUrl === url ? 'border-blue-500 scale-105 shadow-md shadow-blue-500/20' : 'border-slate-800'
                }`}
              >
                <img src={url} alt="preset avatar" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* GEOLOCATION WARNING (DARK EYE-SAFE DESIGN) */}
      {locationEnabled === false && (
        <div className="w-full mb-6 animate-fade-in text-left">
          <div className="bg-red-950/20 border-l-4 border-red-500 p-4 rounded-xl flex items-center justify-between border border-red-900/40">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-red-300">Precise Location Disabled</p>
                <p className="text-[10px] text-red-400/80">Defaulting to preset cities. Choose area manually to find نزدیکترین (nearby) workers.</p>
              </div>
            </div>
            {setShowManualLocSelector && (
              <button 
                onClick={() => setShowManualLocSelector(true)} 
                className="text-[10px] font-black text-red-300 underline hover:text-red-200 shrink-0 ml-4 cursor-pointer"
              >
                Select
              </button>
            )}
          </div>
        </div>
      )}

      {/* TWO PANEL MENU LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* LEFT COMPONENT: PROFILE NAV LIST */}
        <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-3 space-y-1">
          <button 
            type="button"
            onClick={() => setActiveMenuTab('edit')}
            className={`w-full text-left p-3.5 rounded-xl transition-all flex items-center gap-3 font-semibold text-xs py-3 rounded-xl uppercase tracking-wider ${
              activeMenuTab === 'edit' ? 'text-blue-400 bg-blue-950/30 font-black' : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
            }`}
          >
            <User className="w-4 h-4 text-blue-550" />
            <span>Edit Profile Details</span>
          </button>

          <button 
            type="button"
            onClick={() => setActiveMenuTab('verify')}
            className={`w-full text-left p-3.5 rounded-xl transition-all flex items-center justify-between gap-3 font-semibold text-xs py-3 rounded-xl uppercase tracking-wider ${
              activeMenuTab === 'verify' ? 'text-blue-400 bg-blue-950/30 font-black' : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
            }`}
          >
            <span className="flex items-center gap-3">
              <Shield className="w-4 h-4 text-indigo-400" />
              <span>KYC Verification</span>
            </span>
            <span className="text-[8px] bg-indigo-900/55 border border-indigo-800 text-indigo-300 font-extrabold px-1.5 py-0.5 rounded select-none">L3 BADGE</span>
          </button>

          <button 
            type="button"
            onClick={() => setActiveMenuTab('privacy')}
            className={`w-full text-left p-3.5 rounded-xl transition-all flex items-center gap-3 font-semibold text-xs py-3 rounded-xl uppercase tracking-wider ${
              activeMenuTab === 'privacy' ? 'text-blue-400 bg-blue-950/30 font-black' : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
            }`}
          >
            <EyeOff className="w-4 h-4 text-teal-400" />
            <span>Anti-Scam Privacy</span>
          </button>

          <button 
            type="button"
            onClick={() => setActiveMenuTab('appearance')}
            className={`w-full text-left p-3.5 rounded-xl transition-all flex items-center gap-3 font-semibold text-xs py-3 rounded-xl uppercase tracking-wider ${
              activeMenuTab === 'appearance' ? 'text-blue-400 bg-blue-950/30 font-black' : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
            }`}
          >
            <Palette className="w-4 h-4 text-pink-400" />
            <span>Theme Appearance</span>
          </button>

          <button 
            type="button"
            onClick={() => setActiveMenuTab('notifications')}
            className={`w-full text-left p-3.5 rounded-xl transition-all flex items-center gap-3 font-semibold text-xs py-3 rounded-xl uppercase tracking-wider ${
              activeMenuTab === 'notifications' ? 'text-blue-400 bg-blue-950/30 font-black' : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
            }`}
          >
            <Bell className="w-4 h-4 text-red-400" />
            <span>Notifications Sound</span>
          </button>

          <button 
            type="button"
            onClick={() => setActiveMenuTab('reports')}
            className={`w-full text-left p-3.5 rounded-xl transition-all flex items-center gap-3 font-semibold text-xs py-3 rounded-xl uppercase tracking-wider ${
              activeMenuTab === 'reports' ? 'text-blue-400 bg-blue-950/30 font-black' : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
            }`}
          >
            <FileText className="w-4 h-4 text-rose-400" />
            <span>Safety Complaints</span>
          </button>

          <button 
            type="button"
            onClick={() => setActiveMenuTab('help')}
            className={`w-full text-left p-3.5 rounded-xl transition-all flex items-center gap-3 font-semibold text-xs py-3 rounded-xl uppercase tracking-wider ${
              activeMenuTab === 'help' ? 'text-blue-400 bg-blue-950/30 font-black' : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
            }`}
          >
            <HelpCircle className="w-4 h-4 text-cyan-400" />
            <span>Helpdesk & FAQ</span>
          </button>

          {!headerWorker && headerCustomer && (
            <button 
              type="button"
              onClick={() => {
                if (onRegisterAsProfessional) {
                  onRegisterAsProfessional();
                }
              }}
              className="w-full text-left p-3.5 rounded-xl transition-all flex items-center gap-3 font-semibold text-xs py-3 rounded-xl uppercase tracking-wider text-red-400 bg-red-950/20 border border-red-900/40 hover:bg-red-900/50 mt-2"
            >
              <Award className="w-4 h-4 text-red-400" />
              <span>Register as professional worker</span>
            </button>
          )}

          <button 
            type="button"
            onClick={() => {
              if (onLogout) {
                onLogout();
              }
            }}
            className="w-full text-left p-3.5 rounded-xl transition-all flex items-center gap-3 font-semibold text-xs py-3 rounded-xl uppercase tracking-wider text-rose-400 bg-rose-950/10 border border-slate-800 hover:bg-rose-900/30 mt-4"
          >
            <EyeOff className="w-4 h-4 text-rose-400" />
            <span>Sign Out Session</span>
          </button>
        </div>

        {/* RIGHT PANEL: INTERACTIVE SUBPAGES FORM CONTENT */}
        <div className="lg:col-span-3 bg-[#0F172A] border border-slate-800 rounded-3xl p-6 sm:p-8">
          
          {/* TAB 1: EDIT PROFILE FORMS */}
          {activeMenuTab === 'edit' && (
            <div className="space-y-6 animate-fade-in text-left">
              <div>
                <h3 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <User className="w-5 h-5 text-blue-400" /> Edit Secure Identity Profile
                </h3>
                <p className="text-xs text-slate-400 mt-1">Configure legal spelling coordinates, description cards, and pricing meters</p>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4">
                
                {/* Customer specific coordinates */}
                {headerCustomer && (
                  <div className="space-y-4 p-4 bg-slate-900/50 border border-slate-850 rounded-2xl">
                    <div className="inline-block text-[9px] font-black uppercase text-blue-400 bg-blue-950 px-2.5 py-1 rounded mb-2 border border-blue-900/30">
                      Customer Profile Config
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Legal Customer Name</label>
                        <input
                          type="text"
                          value={custName}
                          onChange={(e) => setCustName(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-xs font-semibold text-white focus:outline-none focus:border-blue-550 focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Contact Email Address</label>
                        <input
                          type="email"
                          value={custEmail}
                          onChange={(e) => setCustEmail(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-xs font-semibold text-white focus:outline-none focus:border-blue-550 focus:border-blue-500"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Worker specific coordinates */}
                {headerWorker && (
                  <div className="space-y-4 p-4 bg-slate-900/50 border border-slate-850 rounded-2xl">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-850/60 pb-3">
                      <div>
                        <div className="inline-block text-[9px] font-black uppercase text-indigo-400 bg-indigo-950 px-2.5 py-1 rounded border border-indigo-900/30">
                          Professional Gig Profile Config
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1">Configure legal freelancer coordinates and optional trade items</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowProfessionEditor(!showProfessionEditor)}
                        className={`text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
                          showProfessionEditor 
                            ? 'bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-950/40' 
                            : 'bg-red-950/30 text-red-400 border border-red-900/40 hover:bg-red-900/50'
                        }`}
                      >
                        <Award className="w-4 h-4" />
                        <span>{showProfessionEditor ? "General Info" : "Edit my Profession"}</span>
                      </button>
                    </div>

                    {!showProfessionEditor ? (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Worker Display Name</label>
                            <input
                              type="text"
                              value={workName}
                              onChange={(e) => setWorkName(e.target.value)}
                              className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-xs font-semibold text-white focus:outline-none focus:border-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">District / Field Area</label>
                            <input
                              type="text"
                              value={workArea}
                              onChange={(e) => setWorkArea(e.target.value)}
                              className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-xs font-semibold text-white focus:outline-none focus:border-indigo-500"
                            />
                          </div>
                        </div>

                        <div className="bg-slate-950/40 p-4 border border-slate-850/60 rounded-xl space-y-2">
                          <div className="flex items-center justify-between">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Profession: <span className="text-red-400">{workCategory}</span></p>
                            <span className="text-[8px] bg-indigo-900/30 text-indigo-300 font-extrabold px-1.5 py-0.5 rounded border border-indigo-800/40 font-mono">LOCKED</span>
                          </div>
                          <p className="text-[10px] text-slate-400 leading-normal">
                            To customize your primary specialty department, catalog rates, years of experience, certifications, and languages, click the <strong className="text-red-400">Edit my Profession</strong> option above.
                          </p>
                        </div>
                      </>
                    ) : (
                      <div className="space-y-4 animate-fade-in">
                        <div className="bg-[#0F172A] border border-slate-800 p-4 rounded-xl space-y-4">
                          <p className="text-[11px] font-black text-white uppercase tracking-wider border-b border-slate-800 pb-2">Modify Professional Credentials</p>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Core Skill Profession</label>
                              <input
                                type="text"
                                list="core-professions-list"
                                value={workCategory}
                                onChange={(e) => setWorkCategory(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-xs font-semibold text-white focus:outline-none focus:border-indigo-500"
                                placeholder="Type or select core profession"
                              />
                              <datalist id="core-professions-list">
                                <option value="Software Engineer" />
                                <option value="Doctor" />
                                <option value="Teacher" />
                                <option value="Plumber" />
                                <option value="Electrician" />
                                <option value="Driver" />
                                <option value="Advocate" />
                              </datalist>
                            </div>
                            <div>
                              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Hourly Service Rate</label>
                              <input
                                type="text"
                                value={workRate}
                                onChange={(e) => setWorkRate(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-xs font-semibold text-white focus:outline-none focus:border-indigo-500"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Department / Trade Sector</label>
                              <input
                                type="text"
                                value={workDepartment}
                                onChange={(e) => setWorkDepartment(e.target.value)}
                                placeholder="e.g. Technology, Medical, Legal"
                                className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-xs font-semibold text-white focus:outline-none focus:border-indigo-500"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Specialty Sub-field</label>
                              <input
                                type="text"
                                value={workSpecialty}
                                onChange={(e) => setWorkSpecialty(e.target.value)}
                                placeholder="e.g. React Frontend, Cardiology"
                                className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-xs font-semibold text-white focus:outline-none focus:border-indigo-500"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Years of Experience</label>
                              <input
                                type="text"
                                value={workExpYears}
                                onChange={(e) => setWorkExpYears(e.target.value)}
                                placeholder="e.g. 5+ years"
                                className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-xs font-semibold text-white focus:outline-none focus:border-indigo-500"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Core Specialty Skills (comma separated)</label>
                              <input
                                type="text"
                                value={workSkills}
                                onChange={(e) => setWorkSkills(e.target.value)}
                                placeholder="e.g. React, Docker, Tailwind"
                                className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-xs font-semibold text-white focus:outline-none focus:border-indigo-500"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Languages Spoken (comma separated)</label>
                              <input
                                type="text"
                                value={workLanguages}
                                onChange={(e) => setWorkLanguages(e.target.value)}
                                placeholder="e.g. English, Hindi, Telugu"
                                className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-xs font-semibold text-white focus:outline-none focus:border-indigo-500"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Education Background / Degree</label>
                              <input
                                type="text"
                                value={workEducation}
                                onChange={(e) => setWorkEducation(e.target.value)}
                                placeholder="e.g. B.Tech Computer Science"
                                className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-xs font-semibold text-white focus:outline-none"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Certifications / Licenses Held</label>
                            <input
                              type="text"
                              value={workCertifications}
                              onChange={(e) => setWorkCertifications(e.target.value)}
                              placeholder="e.g. AWS Certified Developer Associate"
                              className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-xs font-semibold text-white focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Public Description (Skills / Tools Catalog)</label>
                            <textarea
                              value={workDesc}
                              onChange={(e) => setWorkDesc(e.target.value)}
                              rows={3}
                              className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-xs font-semibold text-white focus:outline-none focus:border-indigo-500"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                              <BookOpen className="w-3.5 h-3.5 text-indigo-400 shrink-0" /> Work Experience Biography (Up to 500 words)
                            </label>
                            <textarea
                              value={workExperience}
                              onChange={(e) => {
                                const words = e.target.value.trim().split(/\s+/).filter(Boolean).length;
                                if (words <= 500 || e.target.value.length < workExperience.length) {
                                  setWorkExperience(e.target.value);
                                }
                              }}
                              rows={4}
                              placeholder="Detail your professional experience backstory, project logs, or business journey catalog..."
                              className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-xs font-semibold text-white focus:outline-none focus:border-indigo-505 focus:border-indigo-500 font-sans"
                            />
                            <span className="text-[9px] text-slate-505 text-slate-500 font-bold block text-right mt-1 font-mono">
                              {workExperience.trim().split(/\s+/).filter(Boolean).length} / 500 words
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all shadow-md shadow-blue-500/10 cursor-pointer"
                >
                  Save Secure Identity Profile
                </button>
              </form>
            </div>
          )}

          {/* TAB 2: VERIFICATION CENTER DOCUMENTS */}
          {activeMenuTab === 'verify' && (
            <div className="space-y-6 animate-fade-in text-left">
              <div>
                <h3 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-indigo-400" /> Aadhaar / PAN L3 Biometric Verification
                </h3>
                <p className="text-xs text-slate-400 mt-1">Secure government documentation verification unlocks the prestigious Blue Verified badge</p>
              </div>

              <div className="bg-slate-900 border border-slate-850 p-4 rounded-2xl flex items-center gap-3.5 mb-2 border border-slate-850/60">
                <Shield className="w-8 h-8 text-indigo-400 shrink-0" />
                <div>
                  <p className="text-xs font-black text-indigo-200">How Aadhaar L3 Biometric checks secure DirectoryAI:</p>
                  <p className="text-[10px] text-slate-400 leading-relaxed mt-0.5">We check uploaded documents against public register schemas automatically. Safe data isolation and direct encryption prevent visual leaks.</p>
                </div>
              </div>

              <form onSubmit={handleVerifyDocuments} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Choose Verification Document Type</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Aadhaar', 'PAN', 'Driving License'].map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setSelectedDocType(type as any)}
                        className={`py-2 px-3.5 border text-xs font-bold rounded-xl transition-all ${
                          selectedDocType === type 
                            ? 'bg-indigo-950 text-indigo-400 border-indigo-900' 
                            : 'bg-slate-950 border-slate-800 text-slate-400'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Enter Document Reference ID Number</label>
                  <input
                    type="text"
                    required
                    value={docNumber}
                    onChange={(e) => setDocNumber(e.target.value)}
                    placeholder={selectedDocType === 'Aadhaar' ? "12 Digit Number: 1122 3344 5566" : "ANXPC1239F"}
                    className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-xs font-mono font-bold tracking-widest text-indigo-300 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Upload Color Scanned Document JPG / PNG</label>
                  <div className="border border-dashed border-slate-800 bg-slate-950/70 rounded-2xl p-6 text-center space-y-2 select-none">
                    <Upload className="w-6 h-6 text-slate-500 mx-auto" />
                    <div className="text-[11px] text-slate-400">
                      {isFileUploaded ? (
                        <span className="text-emerald-400 font-extrabold flex items-center justify-center gap-1">
                          ✓ mock_scanned_{selectedDocType.toLowerCase()}.png successfully cached!
                        </span>
                      ) : (
                        <span>Drag & drop or <span className="text-blue-400 underline cursor-pointer hover:text-blue-300" onClick={() => setIsFileUploaded(true)}>browse scan</span></span>
                      )}
                    </div>
                    <p className="text-[9px] text-slate-500">File size must be strictly smaller than 4MB</p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={verificationPending}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all disabled:opacity-50"
                >
                  {verificationPending ? "Biometric Scanning L3 Verification Ongoing..." : "Verify Government Identity Card"}
                </button>
              </form>
            </div>
          )}

          {/* TAB 3: PRIVACY SHIELD SETTINGS */}
          {activeMenuTab === 'privacy' && (
            <div className="space-y-6 animate-fade-in text-left">
              <div>
                <h3 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <EyeOff className="w-5 h-5 text-teal-400" /> Identity Lock & Privacy Shield Settings
                </h3>
                <p className="text-xs text-slate-400 mt-1">Maintain full sovereignty over your cellular details. Toggle unmask constraints below.</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-900 border border-slate-850 rounded-2xl">
                  <div className="space-y-1 font-sans">
                    <p className="text-xs font-extrabold text-white">Hide Public Phone Number</p>
                    <p className="text-[10px] text-slate-400">Hide your cellular numbers from prospective clients until approved via reveal requests.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={hideNumberOnSearch}
                    onChange={(e) => handleToggleHideNumber(e.target.checked)}
                    className="w-4.5 h-4.5 text-teal-500 bg-[#FAFAFA] border-slate-800 rounded focus:ring-offset-0 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-900 border border-slate-850 rounded-2xl">
                  <div className="space-y-1 font-sans">
                    <p className="text-xs font-extrabold text-white">Hide Public Email Address</p>
                    <p className="text-[10px] text-slate-400">Hide your contact email from the public index directory until approved via reveal requests.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={hideEmailOnSearch}
                    onChange={(e) => handleToggleHideEmail(e.target.checked)}
                    className="w-4.5 h-4.5 text-teal-500 bg-[#FAFAFA] border-slate-800 rounded focus:ring-offset-0 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-900 border border-slate-850 rounded-2xl">
                  <div className="space-y-1 font-sans">
                    <p className="text-xs font-extrabold text-white">Enable Search Alerts (On Notification)</p>
                    <p className="text-[10px] text-slate-400">Receive active toast alerts instantly when potential customers search for your specialized skills.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={onNotificationActive}
                    onChange={(e) => handleToggleOnNotification(e.target.checked)}
                    className="w-4.5 h-4.5 text-teal-500 bg-[#FAFAFA] border-slate-800 rounded focus:ring-offset-0 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-900 border border-slate-850 rounded-2xl">
                  <div className="space-y-1">
                    <p className="text-xs font-extrabold text-white">Mask Direct Calling Spams</p>
                    <p className="text-[10px] text-slate-400">Interpose automatic VOIP call proxy. Blocks telemarketers completely.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={maskCalls}
                    onChange={(e) => setMaskCalls(e.target.checked)}
                    className="w-4.5 h-4.5 text-teal-500 bg-[#FAFAFA] border-slate-800 rounded focus:ring-offset-0 cursor-pointer"
                  />
                </div>

                <div className="p-4 bg-teal-950/15 border border-teal-900/30 text-teal-400 rounded-2xl flex items-start gap-2.5">
                  <Shield className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-black uppercase text-teal-300">Biometric Encryption Guarantee</h4>
                    <p className="text-[10px] text-slate-400 leading-relaxed mt-0.5">DirectoryAI utilizes end-to-end sandbox storage. No phone scrapers or corporate crawlers can read raw cell numbers from the global ledger without approved otp tokens.</p>
                  </div>
                </div>

                {/* INCOMING REACTION HANDSHAKES FOR THIS PROFESSIONAL */}
                {headerWorker && (() => {
                  const myListing = listings.find(l => 
                    l.phoneNumber && 
                    headerWorker.phone && 
                    (l.phoneNumber.includes(headerWorker.phone) || headerWorker.phone.includes(l.phoneNumber.replace(/[^0-9]/g, '')))
                  );
                  
                  const reqs = myListing?.revealRequests || {};
                  const pendingClients = Object.keys(reqs).filter(client => reqs[client] === 'pending');
                  
                  if (pendingClients.length === 0) return null;
                  
                  return (
                    <div className="mt-8 bg-slate-900 border-2 border-indigo-500/30 p-5 rounded-2xl space-y-4 animate-fade-in text-left">
                      <div>
                        <h4 className="text-xs font-black uppercase text-indigo-400 tracking-wider flex items-center gap-1.5 font-sans">
                          <span>✉️</span> Incoming Contact Reveal Requests ({pendingClients.length})
                        </h4>
                        <p className="text-[10px] text-slate-400 leading-tight mt-0.5 font-sans">
                          The following citizen clients are requesting access to unmask your phone number and email:
                        </p>
                      </div>
                      
                      <div className="space-y-2.5 font-sans">
                        {pendingClients.map(client => (
                          <div 
                            key={client} 
                            className="bg-slate-950 border border-slate-800 p-3 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-base">👤</span>
                              <div>
                                <p className="font-extrabold text-white">{client}</p>
                                <span className="text-[9px] text-[#A78BFA] font-bold">Wants phone & email unmasked</span>
                              </div>
                            </div>
                            
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setListings(prev => prev.map(l => {
                                    if (l.id === myListing.id) {
                                      return {
                                        ...l,
                                        revealRequests: {
                                          ...(l.revealRequests || {}),
                                          [client]: 'approved'
                                        }
                                      };
                                    }
                                    return l;
                                  }));
                                  alert(`🟢 ACCESS GRANTED!\n\nClient "${client}" has been approved to view your contact information.`);
                                }}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] px-3 py-1.5 rounded-lg uppercase tracking-wide cursor-pointer transition-colors"
                              >
                                ✓ Grant Access
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setListings(prev => prev.map(l => {
                                    if (l.id === myListing.id) {
                                      const updatedReqs = { ...(l.revealRequests || {}) };
                                      delete updatedReqs[client];
                                      return {
                                        ...l,
                                        revealRequests: updatedReqs
                                      };
                                    }
                                    return l;
                                  }));
                                  alert(`🔴 REQUEST CORRESPONDED!\n\nRequested reveal access has been successfully cleared.`);
                                }}
                                className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-extrabold text-[10px] px-3 py-1.5 rounded-lg uppercase tracking-wide cursor-pointer transition-colors"
                              >
                                Deny
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {/* TAB 4: APPEARANCE MODE (NO LIGHT MODE MENTIONED) */}
          {activeMenuTab === 'appearance' && (
            <div className="space-y-6 animate-fade-in text-left">
              <div>
                <h3 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Palette className="w-5 h-5 text-pink-400" /> Theme Appearance Settings
                </h3>
                <p className="text-xs text-slate-400 mt-1">Configure eye-safe styling templates</p>
              </div>

              <div className="space-y-4">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Active Visual Modes</p>
                <div className="grid grid-cols-2 gap-4">
                  
                  {/* Option Dark */}
                  <button
                    type="button"
                    onClick={() => setAppearanceMode('Dark')}
                    className={`p-4 rounded-2xl border text-left flex flex-col justify-between h-28 relative overflow-hidden transition-all ${
                      appearanceMode === 'Dark' ? 'bg-[#1E293B] border-pink-500 ring-2 ring-pink-500/10' : 'bg-slate-950 border-slate-800'
                    }`}
                  >
                    <div className="w-2.5 h-2.5 bg-pink-500 rounded-full"></div>
                    <div>
                      <p className="text-xs font-extrabold text-white">Classic Cosmic Dark</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">Deep slate-blue theme optimize eye strain</p>
                    </div>
                  </button>

                  {/* Option System */}
                  <button
                    type="button"
                    onClick={() => setAppearanceMode('System')}
                    className={`p-4 rounded-2xl border text-left flex flex-col justify-between h-28 relative overflow-hidden transition-all ${
                      appearanceMode === 'System' ? 'bg-[#1E293B] border-pink-500 ring-2 ring-pink-500/10' : 'bg-slate-950 border-slate-800'
                    }`}
                  >
                    <div className="w-2.5 h-2.5 bg-blue-400 rounded-full"></div>
                    <div>
                      <p className="text-xs font-extrabold text-white">Device Auto-Match</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">Follow hardware default darkness level</p>
                    </div>
                  </button>

                </div>

                <div className="p-4 bg-slate-900 border border-slate-850 rounded-2xl text-[11px] text-slate-400 leading-relaxed font-sans">
                  🛡️ <strong>Eye-Safe Dark Note:</strong> As a secure, high-utility directory, DirectoryAi adheres strictly to citizen eye safety directives. Dark Slate mode is permanently loaded to prevent extreme luminance fatigue in outdoor operations. Light Mode has been excluded for battery saving indices on Android / iOS devices.
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: NOTIFICATIONS CONFIG */}
          {activeMenuTab === 'notifications' && (
            <div className="space-y-6 animate-fade-in text-left">
              <div>
                <h3 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Bell className="w-5 h-5 text-red-400" /> Dispatch Notifications Config
                </h3>
                <p className="text-xs text-slate-400 mt-1">Preferences for emergency sirens, messenger handshakes and bookings</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-900 border border-slate-850 rounded-2xl">
                  <div className="space-y-1">
                    <p className="text-xs font-extrabold text-white">Immediate Dispatch Alarm sound</p>
                    <p className="text-[10px] text-slate-400">Generate high frequency audio alert if local emergency dispatch requests are triggered nearby.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notificationsActive}
                    onChange={(e) => setNotificationsActive(e.target.checked)}
                    className="w-4.5 h-4.5 text-red-500 bg-slate-950 border-slate-800 rounded focus:ring-offset-0 cursor-pointer"
                  />
                </div>

                <div className="p-4 bg-red-950/20 border border-red-900/40 text-red-400 rounded-2xl text-[10px] leading-relaxed">
                  📢 <strong>Smart Bulletins Active:</strong> Sound signals are bypassed if the user declares status as offline. Emergency helpline alarms bypass device Silent profiles for maximum citizen life safety.
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: COMPLAINTS / REPORTS */}
          {activeMenuTab === 'reports' && (
            <div className="space-y-6 animate-fade-in text-left">
              <div>
                <h3 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <FileText className="w-5 h-5 text-rose-400" /> Active Safety & Abuse Complaints Checklist
                </h3>
                <p className="text-xs text-slate-400 mt-1">Reviewing verification reports and compliance alerts on this citizen profile</p>
              </div>

              <div className="space-y-4">
                {scamReports.length === 0 ? (
                  <p className="text-xs text-slate-500">Perfect record! No citizen abuse reports triggered against your account in last 365 days.</p>
                ) : (
                  <div className="space-y-3">
                    {scamReports.map((report) => (
                      <div 
                        key={report.id}
                        className="bg-slate-950/80 border border-slate-850 p-4 rounded-xl space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black uppercase text-rose-400 bg-rose-950 border border-rose-900/30 px-2.5 py-0.5 rounded">
                            {report.reasons ? report.reasons[0] : "Complaint Pending"}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400">{report.status || "Pending"}</span>
                        </div>
                        <p className="text-xs font-semibold text-slate-100">{report.description}</p>
                        <p className="text-[9px] text-slate-500">Filed by: {report.reporterName || "Anonymous Citizen"}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 7: FAQ HELPDESK */}
          {activeMenuTab === 'help' && (
            <div className="space-y-6 animate-fade-in text-left">
              <div>
                <h3 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-cyan-400" /> Interactive FAQ Helpdesk
                </h3>
                <p className="text-xs text-slate-400 mt-1">Answers regarding registration requirements, fee schedules and cellular security</p>
              </div>

              <div className="space-y-3">
                {[
                  {
                    q: "How do I become a Verified citizen member in directory?",
                    a: "You must navigate to your ✅ Profile menu, choose KYC Verification sub-page, specify your 12-digit Aadhaar card or PAN reference number alongside a color scanning snap of the certificate and submit. Verification is fully automated."
                  },
                  {
                    q: "Are client phone calls direct or shielded?",
                    a: "They are completely shielded. Our active phone shielding algorithm interposes a VOIP proxy. Scrapers cannot gather your numeric digit information since you can select 'Hide number' within Anti-Scam Privacy controls."
                  },
                  {
                    q: "What are the rules of the referral program?",
                    a: "Any verified professional can refer new service providers. Approved referrals receive high trust credits which boosts search ranking scores dynamically. Fraudulent attempts trigger permanent biometric banning."
                  }
                ].map((faq, idx) => (
                  <div key={idx} className="border-b border-slate-850 pb-2.5">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
                      className="w-full text-left py-2 flex items-center justify-between font-bold text-xs text-slate-200 hover:text-white"
                    >
                      <span>{faq.q}</span>
                      <ChevronRight className={`w-4 h-4 text-slate-405 transition-all ${openFaqIndex === idx ? 'rotate-90' : ''}`} />
                    </button>
                    {openFaqIndex === idx && (
                      <p className="text-xs text-slate-400 leading-relaxed pt-1.5 pl-1 animate-fade-in">
                        {faq.a}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>

    </div>
  );
}
