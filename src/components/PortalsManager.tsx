import React, { useState, useEffect } from 'react';
import { 
  Lock, 
  Unlock, 
  Phone, 
  ShieldCheck, 
  Check, 
  MapPin, 
  Clock, 
  Star, 
  SlidersHorizontal, 
  Smartphone, 
  AlertTriangle, 
  Users, 
  LogOut, 
  Heart, 
  Trash, 
  Trash2,
  Search, 
  Play, 
  Plus, 
  CreditCard, 
  Settings, 
  PhoneCall, 
  MessageSquare,
  Sparkles,
  Award,
  CheckCircle,
  HelpCircle,
  TrendingUp,
  Activity,
  UserCheck,
  UserX,
  Building
} from 'lucide-react';
import { Listing, Booking } from '../types';
import { isSupabaseConfigured, syncBookingsToSupabase, fetchBookingsFromSupabase } from '../lib/supabaseClient';

interface PortalsProps {
  listings: Listing[];
  setListings: React.Dispatch<React.SetStateAction<Listing[]>>;
  activeNavSection: 'home' | 'listings' | 'register' | 'admin' | 'worker-portal' | 'customer-portal';
  setActiveNavSection: (section: any) => void;
  supportedCategories: any[];
  userLocation: { name: string; lat: number; lng: number };
}

// Interfaces inside the portals system

export interface SearchLog {
  id: string;
  query: string;
  timestamp: string;
  city: string;
}

export interface ContactLog {
  id: string;
  workerId: string;
  workerName: string;
  profession: string;
  city: string;
  date: string;
  channel: 'call' | 'whatsapp';
  status: string;
}

export interface ComplaintLog {
  id: string;
  workerId: string;
  workerName: string;
  reason: string;
  date: string;
  status: 'Pending Review' | 'Quarantined' | 'Resolved';
}

const DEFAULT_BOOKINGS: Booking[] = [
  {
    id: "book-1",
    workerId: "worker-1", // Ravi Kumar
    workerName: "Ravi Kumar",
    profession: "Electrician",
    category: "Electricians",
    city: "Patna",
    customerName: "Rahul Verma",
    customerPhone: "+91 98765 43210",
    phoneShared: false,
    date: "12 May 2026",
    status: "Completed",
    rating: 4.8,
    reviewText: "Excellent job repairing our central distribution fuse board! He arrived right on time.",
    privacyPreference: "ActiveOnly",
    timestamp: Date.now() - 14 * 24 * 3600 * 1000,
    paymentStatus: "Completed"
  },
  {
    id: "book-2",
    workerId: "plumber-ravi", // Ravi Plumbing Services
    workerName: "Ravi Plumbing Services",
    profession: "Emergency Plumbing & Water Tank Repair",
    category: "Plumbers",
    city: "Hyderabad",
    customerName: "Rahul Verma",
    customerPhone: "+91 94448 31024",
    phoneShared: true,
    date: "14 May 2026",
    status: "Completed",
    rating: 5.0,
    reviewText: "Very clean pipeline coupling install. Solved the kitchen leakage problem perfectly.",
    privacyPreference: "Always",
    timestamp: Date.now() - 12 * 24 * 3600 * 1000,
    paymentStatus: "Completed"
  },
  {
    id: "book-3",
    workerId: "worker-2", // Vikram Sen
    workerName: "Vikram Sen",
    profession: "Plumber",
    category: "Plumbers",
    city: "Patna",
    customerName: "Rahul Verma",
    customerPhone: "+91 98765 43210",
    phoneShared: false,
    date: "25 May 2026",
    status: "Requested",
    rating: 0,
    reviewText: "",
    privacyPreference: "Temporary",
    timestamp: Date.now() - 1 * 24 * 3600 * 1000,
    paymentStatus: "Pending"
  }
];

const DEFAULT_SEARCHES: SearchLog[] = [
  { id: "sh-1", query: "Plumber in Hyderabad", timestamp: "26 May 2026, 09:12", city: "Hyderabad" },
  { id: "sh-2", query: "Electrician in Patna", timestamp: "24 May 2026, 14:20", city: "Patna" },
  { id: "sh-3", query: "Advocate near Kukatpally", timestamp: "23 May 2026, 11:45", city: "Hyderabad" },
  { id: "sh-4", query: "AC repair near me", timestamp: "21 May 2026, 18:02", city: "Hyderabad" }
];

const DEFAULT_CONTACTS: ContactLog[] = [
  {
    id: "con-1",
    workerId: "worker-1",
    workerName: "Ravi Kumar",
    profession: "Electrician",
    city: "Patna",
    date: "24 May 2026",
    channel: "call",
    status: "Completed"
  },
  {
    id: "con-2",
    workerId: "plumber-ravi",
    workerName: "Ravi Plumbing Services",
    profession: "Emergency Plumbing & Water Tank Repair",
    city: "Hyderabad",
    date: "21 May 2026",
    channel: "whatsapp",
    status: "Completed"
  }
];

const DEFAULT_COMPLAINTS: ComplaintLog[] = [
  {
    id: "comp-1",
    workerId: "worker-12",
    workerName: "Pappu Yadav",
    reason: "Requested payment in advance before inspecting the site",
    date: "19 May 2026",
    status: "Quarantined"
  }
];

export default function PortalsManager({
  listings,
  setListings,
  activeNavSection,
  setActiveNavSection,
  supportedCategories,
  userLocation
}: PortalsProps) {

  // --- PERSISTENCE STATES FOR SESSIONS ---
  const [loggedInWorker, setLoggedInWorker] = useState<Listing | null>(() => {
    try {
      const saved = localStorage.getItem('sf_logged_in_worker');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [loggedInCustomer, setLoggedInCustomer] = useState<{ id: string; name: string; phone: string; email: string; currentCity: string } | null>(() => {
    try {
      const saved = localStorage.getItem('sf_logged_in_customer');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // --- BOOKINGS & HISTORY STATE ---
  const [bookings, setBookings] = useState<Booking[]>(() => {
    try {
      const saved = localStorage.getItem('sf_bookings_v2');
      if (saved) return JSON.parse(saved);
      localStorage.setItem('sf_bookings_v2', JSON.stringify(DEFAULT_BOOKINGS));
      return DEFAULT_BOOKINGS;
    } catch {
      return DEFAULT_BOOKINGS;
    }
  });

  const [searchHistory, setSearchHistory] = useState<SearchLog[]>(() => {
    try {
      const saved = localStorage.getItem('sf_searches_v2');
      if (saved) return JSON.parse(saved);
      localStorage.setItem('sf_searches_v2', JSON.stringify(DEFAULT_SEARCHES));
      return DEFAULT_SEARCHES;
    } catch {
      return DEFAULT_SEARCHES;
    }
  });

  const [contactHistory, setContactHistory] = useState<ContactLog[]>(() => {
    try {
      const saved = localStorage.getItem('sf_contacts_v2');
      if (saved) return JSON.parse(saved);
      localStorage.setItem('sf_contacts_v2', JSON.stringify(DEFAULT_CONTACTS));
      return DEFAULT_CONTACTS;
    } catch {
      return DEFAULT_CONTACTS;
    }
  });

  const [complaintHistory, setComplaintHistory] = useState<ComplaintLog[]>(() => {
    try {
      const saved = localStorage.getItem('sf_complaints_v1');
      if (saved) return JSON.parse(saved);
      localStorage.setItem('sf_complaints_v1', JSON.stringify(DEFAULT_COMPLAINTS));
      return DEFAULT_COMPLAINTS;
    } catch {
      return DEFAULT_COMPLAINTS;
    }
  });

  const [favoriteWorkers, setFavoriteWorkers] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('sf_favorites_v2');
      return saved ? JSON.parse(saved) : ["worker-1", "plumber-ravi"];
    } catch {
      return ["worker-1", "plumber-ravi"];
    }
  });

  // Customer Privacy Configuration
  const [customerPrivacy, setCustomerPrivacy] = useState<{
    sharePhoneByDefault: boolean;
    activeBookingOnly: boolean;
    maskedFormat: boolean;
  }>(() => {
    try {
      const saved = localStorage.getItem('sf_cust_privacy');
      return saved ? JSON.parse(saved) : { sharePhoneByDefault: false, activeBookingOnly: true, maskedFormat: true };
    } catch {
      return { sharePhoneByDefault: false, activeBookingOnly: true, maskedFormat: true };
    }
  });

  // Save changes triggers
  useEffect(() => {
    localStorage.setItem('sf_logged_in_worker', loggedInWorker ? JSON.stringify(loggedInWorker) : '');
  }, [loggedInWorker]);

  useEffect(() => {
    localStorage.setItem('sf_logged_in_customer', loggedInCustomer ? JSON.stringify(loggedInCustomer) : '');
  }, [loggedInCustomer]);

  // Load remote bookings on mount
  useEffect(() => {
    if (isSupabaseConfigured) {
      fetchBookingsFromSupabase().then(res => {
        if (res.success && res.data && res.data.length > 0) {
          setBookings(res.data);
        }
      });
    }
  }, []);

  // Sync to remote database whenever booking is updated
  useEffect(() => {
    localStorage.setItem('sf_bookings_v2', JSON.stringify(bookings));
    if (isSupabaseConfigured && bookings.length > 0) {
      syncBookingsToSupabase(bookings);
    }
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem('sf_searches_v2', JSON.stringify(searchHistory));
  }, [searchHistory]);

  useEffect(() => {
    localStorage.setItem('sf_contacts_v2', JSON.stringify(contactHistory));
  }, [contactHistory]);

  useEffect(() => {
    localStorage.setItem('sf_complaints_v1', JSON.stringify(complaintHistory));
  }, [complaintHistory]);

  useEffect(() => {
    localStorage.setItem('sf_favorites_v2', JSON.stringify(favoriteWorkers));
  }, [favoriteWorkers]);

  useEffect(() => {
    localStorage.setItem('sf_cust_privacy', JSON.stringify(customerPrivacy));
  }, [customerPrivacy]);


  // --- STATE-OF-THE-ART AADHAAR & DUAL ROLE AUTHENTICATION ENGINE ---
  const [aadhaarInput, setAadhaarInput] = useState('');
  const [authPhoneInput, setAuthPhoneInput] = useState('');
  const [authNameInput, setAuthNameInput] = useState('');
  const [authEmailInput, setAuthEmailInput] = useState('');
  const [authOtpInput, setAuthOtpInput] = useState('');
  const [authOtpGenerated, setAuthOtpGenerated] = useState<string | null>(null);
  const [isAuthOtpSent, setIsAuthOtpSent] = useState(false);
  const [authVerificationStatus, setAuthVerificationStatus] = useState<'Aadhaar Verified' | 'Phone Verified Only'>('Aadhaar Verified');
  
  // Role toggles for simultaneous dual enrollment
  const [authRoleCustomer, setAuthRoleCustomer] = useState(true);
  const [authRoleWorker, setAuthRoleWorker] = useState(false);
  const [authWorkerProfession, setAuthWorkerProfession] = useState('Electrician');
  const [authWorkerCategory, setAuthWorkerCategory] = useState('Electricians');

  // --- LOGIN WORKER CONTROLS ---
  const [workerPhoneInput, setWorkerPhoneInput] = useState('');
  const [workerOtpInput, setWorkerOtpInput] = useState('');
  const [workerOtpGenerated, setWorkerOtpGenerated] = useState<string | null>(null);
  const [isWorkerOtpSent, setIsWorkerOtpSent] = useState(false);
  const [selectedDemoWorkerId, setSelectedDemoWorkerId] = useState('');

  // --- LOGIN CUSTOMER CONTROLS ---
  const [customerNameInput, setCustomerNameInput] = useState('');
  const [customerPhoneInput, setCustomerPhoneInput] = useState('');
  const [customerEmailInput, setCustomerEmailInput] = useState('');
  const [customerOtpInput, setCustomerOtpInput] = useState('');
  const [customerOtpGenerated, setCustomerOtpGenerated] = useState<string | null>(null);
  const [isCustomerOtpSent, setIsCustomerOtpSent] = useState(false);
  const [signUpMode, setSignUpMode] = useState(false);

  // --- RATING MODAL STATE FOR COMPLETED GIGS ---
  const [activeRatingBookingId, setActiveRatingBookingId] = useState<string | null>(null);
  const [ratingStars, setRatingStars] = useState(5);
  const [ratingFeedbackText, setRatingFeedbackText] = useState('');

  // --- COMPLAINT SUBMIT SYSTEM ---
  const [activeComplaintWorkerId, setActiveComplaintWorkerId] = useState<string | null>(null);
  const [complaintReason, setComplaintReason] = useState('');

  // Aadhaar Login Handler
  const generateUnifiedOTP = () => {
    if (!authPhoneInput.trim()) {
      alert("⚠️ Phone Number is mandatory to dispatch secure OTP verification.");
      return;
    }
    // Simple Aadhaar length check if selected
    if (aadhaarInput.trim() && aadhaarInput.replace(/[^0-9]/g, '').length !== 12) {
      alert("⚠️ Invalid Aadhaar Number sequence. Please specify a genuine 12-digit UIDAI Identity code.");
      return;
    }
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    setAuthOtpGenerated(code);
    setIsAuthOtpSent(true);
    alert(`🔐 National Identity Gate: SMS Verification OTP dispatched to +91 ${authPhoneInput}. (SIMULATED SECURE OTP CODE: ${code})`);
  };

  const verifyAndInitializeDualRoleSession = () => {
    if (authOtpInput !== authOtpGenerated) {
      alert("❌ Invalid Verification SMS token. Please re-enter simulated coupon badge shown in the notification.");
      return;
    }

    if (!authRoleCustomer && !authRoleWorker) {
      alert("⚠️ You must pick at least one active profile capability (Customer or Worker) to compile local identity records.");
      return;
    }

    // Determine status and suffix
    const isAadhaar = aadhaarInput.trim() && aadhaarInput.replace(/[^0-9]/g, '').length === 12;
    const tier = isAadhaar ? 'Aadhaar Verified' : 'Phone Verified Only';
    
    // Generate Permanent Unique User ID
    const randomSuffix = Math.floor(100000 + Math.random() * 900000).toString();
    let finalUniqueCode = '';
    if (authRoleCustomer && authRoleWorker) {
      finalUniqueCode = `PUB-${randomSuffix}`;
    } else if (authRoleCustomer) {
      finalUniqueCode = `PUBCUST-${randomSuffix}`;
    } else {
      finalUniqueCode = `PUBWORK-${randomSuffix}`;
    }

    const customerObj = authRoleCustomer ? {
      id: finalUniqueCode,
      name: authNameInput || "Rahul Verma",
      phone: authPhoneInput,
      email: authEmailInput || "rahul.verma@gmail.com",
      currentCity: userLocation.name,
      aadhaar: isAadhaar ? `XXXX-XXXX-${aadhaarInput.slice(-4)}` : undefined,
      verificationStatus: tier,
      isDualRole: authRoleCustomer && authRoleWorker,
      userCode: finalUniqueCode,
      isPaused: false
    } : null;

    const workerObj = authRoleWorker ? {
      id: finalUniqueCode,
      name: authNameInput || "Rahul Verma",
      profession: authWorkerProfession,
      category: authWorkerCategory,
      city: userLocation.name,
      phoneNumber: authPhoneInput,
      verified: isAadhaar,
      rating: 4.8,
      reviewsCount: 0,
      experience: "3 Years",
      address: "Hub Area, " + userLocation.name,
      workingHours: "09:00 AM - 06:00 PM",
      lastUpdated: "Registered Just Now",
      type: "worker" as const,
      availability: "Available",
      userCode: finalUniqueCode,
      verificationStatus: tier,
      isDualRole: authRoleCustomer && authRoleWorker,
      isPaused: false
    } : null;

    // Save and dispatch
    if (customerObj) {
      localStorage.setItem('sf_logged_in_customer', JSON.stringify(customerObj));
      setLoggedInCustomer(customerObj);
    } else {
      localStorage.removeItem('sf_logged_in_customer');
      setLoggedInCustomer(null);
    }

    if (workerObj) {
      localStorage.setItem('sf_logged_in_worker', JSON.stringify(workerObj));
      setLoggedInWorker(workerObj);
      // Register into list
      setListings(prev => {
        if (!prev.some(l => l.id === finalUniqueCode)) {
          return [workerObj, ...prev];
        }
        return prev;
      });
    } else {
      localStorage.removeItem('sf_logged_in_worker');
      setLoggedInWorker(null);
    }

    // Save current active viewing mode toggle
    const initialMode = authRoleCustomer ? 'customer' : 'worker';
    localStorage.setItem('sf_role_mode', initialMode);
    
    // Auto shift view tabs
    if (authRoleCustomer) {
      setActiveNavSection('customer-portal');
    } else {
      setActiveNavSection('worker-portal');
    }

    alert(`🎉 Aadhaar Identity Handshake verified! Welcome, ${authNameInput || "Rahul Verma"}.\nID: ${finalUniqueCode} (${tier})`);
    
    // Clear inputs
    setAuthNameInput('');
    setAuthPhoneInput('');
    setAuthEmailInput('');
    setAadhaarInput('');
    setAuthOtpInput('');
    setAuthOtpGenerated(null);
    setIsAuthOtpSent(false);
  };

  // Helpers for OTP
  const generateWorkerOTP = (phoneNum: string) => {
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    setWorkerOtpGenerated(code);
    setIsWorkerOtpSent(true);
    alert(`🔐 Worker Security OTP verification SMS dispatched to +91 ${phoneNum}. (SIMULATED OTP: ${code})`);
  };

  const verifyAndLoginWorker = () => {
    if (workerOtpInput === workerOtpGenerated) {
      // Find worker profile by phone
      const matched = listings.find(l => l.phoneNumber.replace(/[^0-9]/g, '').includes(workerPhoneInput.replace(/[^0-9]/g, '')) || l.id === selectedDemoWorkerId);
      if (matched) {
        setLoggedInWorker(matched);
        alert(`🎉 Welcome back, ${matched.name}! Workers management console active.`);
        setWorkerPhoneInput('');
        setWorkerOtpInput('');
        setWorkerOtpGenerated(null);
        setIsWorkerOtpSent(false);
      } else {
        // Fallback or create dummy verified profile so we don't block
        const randSuffix = Math.floor(100000 + Math.random() * 900000).toString();
        const finalUniqueCode = `PUBWORK-${randSuffix}`;
        const dummy: Listing = {
          id: finalUniqueCode,
          name: "Anonymous Partner",
          profession: "Electrician",
          category: "Electricians",
          city: userLocation.name,
          phoneNumber: workerPhoneInput || "+91 99999 12345",
          verified: true,
          rating: 4.5,
          reviewsCount: 1,
          experience: "1 Year",
          address: "Central Area, " + userLocation.name,
          workingHours: "09:00 AM - 06:00 PM",
          lastUpdated: "Just Now",
          type: "worker",
          availability: "Available"
        };
        setListings(prev => [...prev, dummy]);
        setLoggedInWorker(dummy);
        alert(`🎉 Registered new Quick-Account for +91 ${workerPhoneInput}. Welcome! User ID code assigned: ${finalUniqueCode}`);
        setWorkerPhoneInput('');
        setWorkerOtpInput('');
        setWorkerOtpGenerated(null);
        setIsWorkerOtpSent(false);
      }
    } else {
      alert("❌ Invalid security token entered. Correct simulated numbers are shown in the blue bubble.");
    }
  };

  const loginAsDemoWorker = (worker: Listing) => {
    // Inject permanent user ID property if missing
    if (!worker.id.startsWith('PUB')) {
      (worker as any).userCode = `PUBWORK-${Math.floor(100000 + Math.random() * 900000)}`;
      (worker as any).verificationStatus = 'Aadhaar Verified';
    }
    setLoggedInWorker(worker);
    alert(`⚡ Instantly logged in as Demo Worker: ${worker.name} (${worker.profession})`);
  };

  // Customer Authentication helpers
  const generateCustomerOTP = (phoneNum: string) => {
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    setCustomerOtpGenerated(code);
    setIsCustomerOtpSent(true);
    alert(`🔐 Customer Security OTP verification SMS dispatched to +91 ${phoneNum}. (SIMULATED OTP: ${code})`);
  };

  const verifyAndLoginCustomer = () => {
    if (customerOtpInput === customerOtpGenerated) {
      const targetName = customerNameInput || "Rahul Verma";
      const targetEmail = customerEmailInput || "rahul.verma@gmail.com";
      const randomID = `PUBCUST-${Math.floor(100000 + Math.random() * 900000)}`;
      const customerSession = {
        id: randomID,
        name: targetName,
        phone: customerPhoneInput || "+91 98765 43210",
        email: targetEmail,
        currentCity: userLocation.name,
        verificationStatus: 'Phone Verified Only',
        userCode: randomID,
        isPaused: false
      };
      setLoggedInCustomer(customerSession);
      alert(`🎉 Welcome back, ${targetName}! Safegig client portal initialized. Assigned ID: ${randomID}`);
      setCustomerNameInput('');
      setCustomerPhoneInput('');
      setCustomerEmailInput('');
      setCustomerOtpInput('');
      setCustomerOtpGenerated(null);
      setIsCustomerOtpSent(false);
    } else {
      alert("❌ Invalid OTP sequence. Verify simulated bubble code.");
    }
  };

  // Quick helper: helper method to mask telephone
  const maskPhone = (phoneStr: string) => {
    const clean = phoneStr.replace(/\s+/g, '');
    if (clean.length < 4) return "+91 XXXXX XXX";
    const lastDigits = clean.substring(clean.length - 4);
    return `+91 XXXXX ${lastDigits}`;
  };


  // Toggle favorite worker
  const toggleFavorite = (wId: string) => {
    if (favoriteWorkers.includes(wId)) {
      setFavoriteWorkers(prev => prev.filter(id => id !== wId));
    } else {
      setFavoriteWorkers(prev => [...prev, wId]);
    }
  };

  // Re-search helper
  const handleReSearch = (query: string) => {
    // Add logic to perform home screen query transition
    alert(`🔄 Initiating directory rescan for: "${query}"`);
    setActiveNavSection('home');
    // Scroll and set in input if available on elements
    const searchField = document.getElementById('search-input-box') as HTMLInputElement;
    if (searchField) {
      searchField.value = query;
      searchField.dispatchEvent(new Event('input', { bubbles: true }));
      searchField.focus();
    }
  };

  // Delete search item
  const handleDeleteSearch = (id: string) => {
    setSearchHistory(prev => prev.filter(sh => sh.id !== id));
  };

  // Update business profile (Worker)
  const handleUpdateWorkerProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loggedInWorker) return;
    const form = e.currentTarget as HTMLFormElement;
    const rate = Number((form.elements.namedItem("worker_rate") as HTMLInputElement).value);
    const address = (form.elements.namedItem("worker_addr") as HTMLInputElement).value;
    const hours = (form.elements.namedItem("worker_hours") as HTMLInputElement).value;
    const avail = (form.elements.namedItem("worker_avail") as HTMLSelectElement).value;
    
    // Privacy and Identity Options
    const isPaused = (form.elements.namedItem("worker_is_paused") as HTMLInputElement).checked;
    const phoneMaskingEnabled = (form.elements.namedItem("worker_phone_masking") as HTMLInputElement).checked;
    const gpsVisibility = (form.elements.namedItem("worker_gps_visibility") as HTMLSelectElement).value;

    const updated = {
      ...loggedInWorker,
      hourlyRate: rate,
      address,
      workingHours: hours,
      availability: avail,
      isPaused,
      phoneMaskingEnabled,
      gpsVisibility
    };

    setLoggedInWorker(updated);
    setListings(prev => prev.map(l => l.id === loggedInWorker.id ? updated : l));
    
    // Persist into user storage
    localStorage.setItem("sf_logged_in_worker", JSON.stringify(updated));
    
    alert("✅ Safety-linked Professional Profile Settings synced & dispatched successfully across the local radar grid!");
  };

  // Adjust Booking Status
  const handleUpdateBookingStatus = (bookingId: string, newStatus: Booking['status']) => {
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: newStatus } : b));
    alert(`📢 Booking status updated to: "${newStatus}"`);
  };

  // Submit Feedback Rating
  const handleSubmitRatingFeedback = () => {
    if (!activeRatingBookingId) return;
    setBookings(prev => prev.map(b => b.id === activeRatingBookingId ? { ...b, status: "Completed", rating: ratingStars, reviewText: ratingFeedbackText } : b));
    
    // Also save in work history of the worker
    const booking = bookings.find(b => b.id === activeRatingBookingId);
    if (booking) {
      setListings(prev => prev.map(l => {
        if (l.id === booking.workerId) {
          const newReviewsCount = l.reviewsCount + 1;
          const newRating = Number(((l.rating * l.reviewsCount + ratingStars) / newReviewsCount).toFixed(1));
          return {
            ...l,
            rating: newRating,
            reviewsCount: newReviewsCount
          };
        }
        return l;
      }));
    }

    alert(`⭐️ Rating of ${ratingStars} stars submitted! Transparency log recorded.`);
    setActiveRatingBookingId(null);
    setRatingFeedbackText('');
  };

  // Submit Complaint Fraud
  const handleSubmitComplaint = () => {
    if (!activeComplaintWorkerId) return;
    const worker = listings.find(l => l.id === activeComplaintWorkerId);
    const newComplaint: ComplaintLog = {
      id: `comp-${Date.now()}`,
      workerId: activeComplaintWorkerId,
      workerName: worker ? worker.name : "Unknown",
      reason: complaintReason,
      date: "26 May 2026",
      status: "Pending Review"
    };
    setComplaintHistory(prev => [newComplaint, ...prev]);
    alert("⚠️ Fraud / policy violation report registered. Emergency dispatch cell has queued this worker for audit verification!");
    setActiveComplaintWorkerId(null);
    setComplaintReason('');
  };

  return (
    <div className="space-y-8 animate-fade-in font-sans">

      {/* --- RATING INPUT MODAL --- */}
      {activeRatingBookingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-slate-200 shadow-2xl space-y-4">
            <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-500 fill-amber-500" /> Commit Service Rating
            </h3>
            <p className="text-xs text-slate-500">Provide transparent star ratings to help keep local gig-worker registries clean and secure.</p>
            
            <div className="flex items-center gap-2 justify-center py-2">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  onClick={() => setRatingStars(star)}
                  className="text-2xl transition-all hover:scale-110 cursor-pointer"
                >
                  <Star className={`w-8 h-8 ${star <= ratingStars ? 'text-amber-400 fill-amber-400' : 'text-slate-200'}`} />
                </button>
              ))}
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Written Review</label>
              <textarea
                value={ratingFeedbackText}
                onChange={(e) => setRatingFeedbackText(e.target.value)}
                placeholder="Give honest details about timing, behavior, and charges"
                className="w-full h-24 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold text-slate-800"
              />
            </div>

            <div className="flex gap-2 font-black text-xs uppercase italic">
              <button
                onClick={handleSubmitRatingFeedback}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl transition-all"
              >
                Submit Star Audit
              </button>
              <button
                onClick={() => setActiveRatingBookingId(null)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 rounded-xl transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- COMPLAINT REPORT MODAL --- */}
      {activeComplaintWorkerId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-slate-200 shadow-2xl space-y-4">
            <h3 className="text-lg font-extrabold text-red-600 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 animate-bounce" /> Report Suspect / Fraud Activity
            </h3>
            <p className="text-xs text-slate-500">File a direct grievance. Fraudulent listings asking for upfront deposits or advance UPI transfers are quarantined immediately.</p>

            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Violation Reason</label>
              <textarea
                value={complaintReason}
                onChange={(e) => setComplaintReason(e.target.value)}
                placeholder="e.g. Demanded ₹500 advanced fee via PhonePe before visiting structural site..."
                className="w-full h-24 bg-red-50/50 border border-red-100 rounded-xl p-3 text-xs font-bold text-slate-800 focus:border-red-400 focus:ring-0"
              />
            </div>

            <div className="flex gap-2 font-black text-xs uppercase">
              <button
                onClick={handleSubmitComplaint}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl transition-all"
              >
                File Grievance
              </button>
              <button
                onClick={() => setActiveComplaintWorkerId(null)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 rounded-xl transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}


      {/* --- 1. WORKER SECTION GATEWAY --- */}
      {activeNavSection === 'worker-portal' && (
        <div className="max-w-5xl mx-auto">
          {!loggedInWorker ? (
            /* WORKER AADHAAR LOGIN BLOCK */
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-12 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50/20 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-50/20 rounded-full blur-3xl pointer-events-none" />
              
              <div className="space-y-6 self-start">
                <div className="inline-flex items-center gap-2 px-3  py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold rounded-lg uppercase">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Aadhaar Secure Registry Platform
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                  Verify Citizens & <span className="text-emerald-600">Secure Dispatch</span> Credentials
                </h2>
                <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                  In compliance with safety codes, all local providers and customers authenticate through the UIDAI Aadhaar Gateway with simulated OTP validation. This ensures clean records, deters advance-fee scammers, and grants instant dual-role access.
                </p>

                {/* DENSE HELPER INFORMATION LIST */}
                <div className="space-y-3.5 border-t border-slate-100 pt-5">
                  <div className="flex gap-3">
                    <div className="p-1.5 bg-emerald-50 text-emerald-700 rounded-lg shrink-0">
                      <Award className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 leading-none">Government-Grade Identity Badge</h4>
                      <p className="text-[10px] text-slate-500 mt-1">Authenticating with your Aadhaar automatically grants a "✅ Aadhaar Verified" rating badge on community feeds.</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="p-1.5 bg-indigo-50 text-indigo-700 rounded-lg shrink-0">
                      <Users className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 leading-none">Dual-Role Swapping Engine</h4>
                      <p className="text-[10px] text-slate-500 mt-1">Tick both roles below to receive your permanent "PUB-XXXXXX" identity card, letting you swap roles in one click from the homepage.</p>
                    </div>
                  </div>
                </div>

                {/* QUICK TEST DEMO ENTRANCE HELPER */}
                <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-4 text-xs space-y-3">
                  <span className="font-extrabold text-slate-600 uppercase text-[10px] tracking-wider block">⚡ Quick-Test Demo Worker Profiles:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {listings.slice(0, 3).map(worker => (
                      <button
                        key={worker.id}
                        type="button"
                        onClick={() => {
                          loginAsDemoWorker(worker);
                          // Mirror log into customer profile to mock dual role
                          const customerSession = {
                            id: worker.id,
                            name: worker.name,
                            phone: worker.phoneNumber,
                            email: `${worker.name.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
                            currentCity: worker.city,
                            verificationStatus: 'Aadhaar Verified',
                            userCode: worker.id,
                            isPaused: false
                          };
                          localStorage.setItem('sf_logged_in_customer', JSON.stringify(customerSession));
                          setLoggedInCustomer(customerSession);
                        }}
                        className="text-left bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 p-2 text-[10px] rounded-xl transition-all font-sans cursor-pointer"
                      >
                        <p className="font-extrabold text-slate-800 truncate">{worker.name}</p>
                        <p className="text-[9px] text-[#64748B]">{worker.profession} • {worker.city}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* UNIFIED AADHAAR AUTHENTICATION GATE */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-8 space-y-4 shadow-2xs self-start">
                <span className="text-xs font-black text-slate-700 uppercase tracking-widest block mb-1">Aadhaar Unified Verification Gateway</span>
                
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Citizen Full Name</label>
                    <input
                      type="text"
                      disabled={isAuthOtpSent}
                      value={authNameInput}
                      onChange={(e) => setAuthNameInput(e.target.value)}
                      placeholder="e.g. Rahul Verma"
                      className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl font-bold text-slate-800 focus:outline-none focus:border-indigo-400"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Aadhaar Card Number (12-Digit)</label>
                    <input
                      type="text"
                      maxLength={12}
                      disabled={isAuthOtpSent}
                      value={aadhaarInput}
                      onChange={(e) => setAadhaarInput(e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder="e.g. 5289 1045 9812"
                      className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl font-bold font-mono tracking-wider text-slate-800 focus:outline-none focus:border-indigo-400"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Mobile Contact Number (Linked to Aadhaar)</label>
                    <input
                      type="tel"
                      disabled={isAuthOtpSent}
                      value={authPhoneInput}
                      onChange={(e) => setAuthPhoneInput(e.target.value)}
                      placeholder="e.g. 98765 43210"
                      className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl font-bold font-mono text-slate-800 focus:outline-none focus:border-indigo-400"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Email Coordinates (Optional)</label>
                    <input
                      type="email"
                      disabled={isAuthOtpSent}
                      value={authEmailInput}
                      onChange={(e) => setAuthEmailInput(e.target.value)}
                      placeholder="e.g. rahul.verma@gmail.com"
                      className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl font-semibold text-slate-800 focus:outline-none focus:border-indigo-400"
                    />
                  </div>

                  {/* ACCOUNT CAPABILITY DECREES */}
                  <div className="border-t border-b border-slate-200/80 py-3 my-3 space-y-2">
                    <span className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Configure Registered Profiles</span>
                    
                    <label className="flex items-center gap-2 cursor-pointer select-none py-1">
                      <input
                        type="checkbox"
                        checked={authRoleCustomer}
                        onChange={(e) => setAuthRoleCustomer(e.target.checked)}
                        className="rounded text-emerald-600 w-4.5 h-4.5 focus:ring-0"
                      />
                      <div>
                        <span className="font-extrabold text-slate-800">Assign Customer Profile</span>
                        <p className="text-[9px] text-slate-400 shrink-0">Access booking panels, bookmark workers, & manage search histories</p>
                      </div>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer select-none py-1">
                      <input
                        type="checkbox"
                        checked={authRoleWorker}
                        onChange={(e) => setAuthRoleWorker(e.target.checked)}
                        className="rounded text-indigo-600 w-4.5 h-4.5 focus:ring-0"
                      />
                      <div>
                        <span className="font-extrabold text-[#4F46E5]">Assign Worker/Provider Profile</span>
                        <p className="text-[9px] text-[#6366F1] shrink-0">Display on near-me directory feed, coordinate spatial availability, etc.</p>
                      </div>
                    </label>
                  </div>

                  {/* DYNAMIC WORKER CATEGORY CHOOSER IF ACTIVE */}
                  {authRoleWorker && (
                    <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl space-y-2 animate-fade-in">
                      <span className="text-[9px] font-black text-[#4F46E5] uppercase tracking-wider block">Configure Professional Listing Card</span>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Profession</label>
                          <input
                            type="text"
                            value={authWorkerProfession}
                            onChange={(e) => setAuthWorkerProfession(e.target.value)}
                            placeholder="e.g. Professional Plumber"
                            className="w-full bg-white border border-slate-200 p-2 text-xs font-bold rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Category Router</label>
                          <select
                            value={authWorkerCategory}
                            onChange={(e) => setAuthWorkerCategory(e.target.value)}
                            className="w-full bg-white border border-slate-200 p-2 text-xs font-bold rounded-lg"
                          >
                            <option value="Electricians">Electricians</option>
                            <option value="Plumbers">Plumbers</option>
                            <option value="Drivers">Drivers</option>
                            <option value="Mechanics">Mechanics</option>
                            <option value="Tutors">Tutors</option>
                            <option value="Other Skill">Other Skill</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* OTP DISPATCH LOGIC */}
                  {isAuthOtpSent && (
                    <div className="space-y-2 animate-fade-in border-t border-slate-200/60 pt-3">
                      <div className="flex items-center justify-between">
                        <label className="block font-bold text-slate-600">Simulated National Auth OTP</label>
                        {authOtpGenerated && (
                          <button
                            type="button"
                            onClick={() => setAuthOtpInput(authOtpGenerated)}
                            className="bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[10px] font-black rounded-md py-0.5 px-2 border border-emerald-200 animate-bounce cursor-pointer"
                          >
                            Autofill Key: {authOtpGenerated}
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        maxLength={4}
                        value={authOtpInput}
                        onChange={(e) => setAuthOtpInput(e.target.value)}
                        placeholder="Enter 4 digit OTP"
                        className="w-full bg-white border border-slate-200 px-4 py-2.5 rounded-xl font-bold font-mono text-center tracking-widest text-slate-900 focus:outline-none"
                      />
                    </div>
                  )}

                  {!isAuthOtpSent ? (
                    <button
                      type="button"
                      onClick={generateUnifiedOTP}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-black uppercase tracking-wider text-xs transition-all cursor-pointer shadow-md shadow-emerald-100"
                    >
                      Authenticate with Aadhaar Secure SMS OTP
                    </button>
                  ) : (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={verifyAndInitializeDualRoleSession}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-black uppercase text-xs transition-all cursor-pointer shadow-md"
                      >
                        Confirm Identity Handshake
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsAuthOtpSent(false)}
                        className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-3 py-3 rounded-xl text-xs font-black cursor-pointer"
                      >
                        Reset
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* WORKER DASHBOARD VIEW PANEL */
            <div className="space-y-6">
              
              {/* WELL MET BANNER DESIGN */}
              <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 border-b-4 border-indigo-500 shadow-md">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-slate-800 border-2 border-indigo-400 flex items-center justify-center p-1 shrink-0 overflow-hidden">
                    <SlidersHorizontal className="w-7 h-7 text-indigo-400 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-black tracking-tight">{loggedInWorker.name}</h3>
                    <p className="text-xs text-slate-400 font-mono flex items-center gap-1.5 mt-0.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                      {loggedInWorker.profession} • Active Registry Profile {loggedInWorker.verified ? "(VERIFIED)" : "(PENDING)"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      setLoggedInWorker(null);
                      alert("Logged out from worker console.");
                    }}
                    className="bg-red-950/40 hover:bg-red-900/60 text-red-400 hover:text-red-300 font-bold text-xs p-3 rounded-xl border border-red-900/60 flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" /> Exit Console
                  </button>
                </div>
              </div>

              {/* THE TWO COLUMN DASHBOARD GRID */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                {/* LEFT PROFILE SETTINGS COLUMN */}
                <div className="space-y-6 md:col-span-1">
                  
                  {/* UPDATE GIG SETTINGS & PROFILE STATS */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4 shadow-xs">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <span className="font-extrabold text-xs text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                        <Settings className="w-4 h-4 text-indigo-600" /> State controls
                      </span>
                      <span className="text-[10px] font-bold font-mono text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                        Live Sync
                      </span>
                    </div>

                    <form onSubmit={handleUpdateWorkerProfile} className="space-y-4 text-xs">
                      <div>
                        <label className="block font-bold text-slate-600 mb-1">Availability Status Toggle</label>
                        <select
                          name="worker_avail"
                          defaultValue={loggedInWorker.availability || 'Available'}
                          className="w-full bg-[#FAFAFA] border border-slate-200 px-3 py-2 rounded-xl text-xs font-bold text-slate-800"
                        >
                          <option value="Available">Available (Broadcasting Dispatch Radar)</option>
                          <option value="Busy">Busy (Engaged with active citizen)</option>
                          <option value="Offline">Offline (Unavailable)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-600 mb-1">Hourly Compensation Rate (₹)</label>
                        <input
                          type="number"
                          name="worker_rate"
                          required
                          defaultValue={loggedInWorker.hourlyRate || 350}
                          className="w-full bg-[#FAFAFA] border border-slate-200 px-3 py-2 rounded-xl text-xs font-bold text-slate-800 font-mono"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-600 mb-1">Assigned Service Hub Address</label>
                        <input
                          type="text"
                          name="worker_addr"
                          required
                          defaultValue={loggedInWorker.address || 'Capital Center'}
                          className="w-full bg-[#FAFAFA] border border-slate-200 px-3 py-2 rounded-xl text-xs font-bold text-slate-800"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-600 mb-1">Usual Working Hours</label>
                        <input
                          type="text"
                          name="worker_hours"
                          required
                          defaultValue={loggedInWorker.workingHours || '09:00 AM - 08:00 PM'}
                          className="w-full bg-[#FAFAFA] border border-slate-200 px-3 py-2 rounded-xl text-xs font-bold text-slate-800"
                        />
                      </div>

                      {/* --- PRIVACY & LOCATION EXPOSURE LOGS --- */}
                      <div className="border-t border-slate-100 pt-3.5 space-y-3.5">
                        <span className="block text-[10px] font-black uppercase text-indigo-800 tracking-wider">Privacy & Shield Options</span>

                        <label className="flex items-start gap-3 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            name="worker_is_paused"
                            defaultChecked={loggedInWorker.isPaused || false}
                            className="rounded text-indigo-600 w-4.5 h-4.5 mt-0.5"
                          />
                          <div>
                            <span className="font-extrabold text-slate-800 text-xs">Freeze / Pause Public Listing</span>
                            <p className="text-[10px] text-slate-400 mt-0.5">Hides your service card entirely from near-me maps and lists. Stop receiving bookings temporarily.</p>
                          </div>
                        </label>

                        <label className="flex items-start gap-3 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            name="worker_phone_masking"
                            defaultChecked={loggedInWorker.phoneMaskingEnabled !== false}
                            className="rounded text-indigo-600 w-4.5 h-4.5 mt-0.5"
                          />
                          <div>
                            <span className="font-extrabold text-slate-800 text-xs">Mask Contact Mobile Shield</span>
                            <p className="text-[10px] text-slate-400 mt-0.5">Enforces masked number format <code className="font-mono text-[9px] bg-slate-100 px-1 py-0.5 rounded text-indigo-700 font-bold">+91 XXXXX Last4</code> unless you explicitly allow contact handshake.</p>
                          </div>
                        </label>

                        <div>
                          <label className="block font-bold text-slate-600 mb-1">GPS Broadcast Node Resolution</label>
                          <select
                            name="worker_gps_visibility"
                            defaultValue={loggedInWorker.gpsVisibility || 'precise'}
                            className="w-full bg-[#FAFAFA] border border-slate-200 px-3 py-2 rounded-xl text-xs font-bold text-slate-800"
                          >
                            <option value="precise">Precise Coordinates (Show near-me meters)</option>
                            <option value="hybrid">General Circle Mode (District/Area Node only)</option>
                            <option value="hidden">Spatial Hidden Mode (No physical pin on citizen map)</option>
                          </select>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-slate-900 hover:bg-slate-950 text-white font-black py-2.5 rounded-xl uppercase tracking-wider text-[11px] transition-all cursor-pointer shadow-sm"
                      >
                        Save Catalog Profile Settings
                      </button>
                    </form>
                  </div>

                  {/* FINANCIAL METRICS (FUTURE READY COMPONENT) */}
                  <div className="bg-linear-to-br from-indigo-900 to-indigo-950 text-white rounded-2xl p-5 space-y-4 border border-indigo-950/50 shadow-md">
                    <div className="flex items-center justify-between border-b border-indigo-800/60 pb-3">
                      <span className="font-extrabold text-[10px] tracking-widest text-indigo-200 uppercase flex items-center gap-1.5ClassName">
                        <TrendingUp className="w-3.5 h-3.5" /> Earnings Analytics
                      </span>
                      <span className="text-[9px] bg-emerald-500/10 text-emerald-400 font-black px-2 py-0.5 rounded border border-emerald-400/40 uppercase">
                        Future Ready
                      </span>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <p className="text-[10px] text-indigo-300 font-semibold uppercase">Accrued Local Earnings (Est)</p>
                        <h4 className="text-2xl font-black font-mono mt-0.5">₹14,850.00</h4>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-center">
                        <div className="bg-indigo-950/60 p-2.5 rounded-xl border border-indigo-800/40">
                          <span className="text-[9px] text-indigo-300 block uppercase font-bold">This Month</span>
                          <span className="text-xs font-black font-mono text-indigo-100 block mt-0.5">14 Jobs Done</span>
                        </div>
                        <div className="bg-indigo-950/60 p-2.5 rounded-xl border border-indigo-800/40">
                          <span className="text-[9px] text-indigo-300 block uppercase font-bold">Rating Audit</span>
                          <span className="text-xs font-black text-amber-300 flex items-center justify-center gap-0.5 mt-0.5">
                            ⭐ {loggedInWorker.rating || 4.8}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

                {/* RIGHT COLUMN PENDING REQUESTS & JOB HISTORY */}
                <div className="md:col-span-2 space-y-6">

                  {/* PENDING JOB BOOKING REQUESTS TIMELINE */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
                    <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                      <span className="p-1.5 bg-indigo-50 text-indigo-700 rounded-lg shrink-0"><Activity className="w-4 h-4" /></span>
                      Incoming Citizen Requests ({bookings.filter(b => b.workerId === loggedInWorker.id && ['Requested', 'Accepted', 'In Progress'].includes(b.status)).length})
                    </h3>

                    {bookings.filter(b => b.workerId === loggedInWorker.id && ['Requested', 'Accepted', 'In Progress'].includes(b.status)).length === 0 ? (
                      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 text-center text-slate-500 text-xs italic">
                        No active requests currently pending client dispatch. Go live to broadcast your radar!
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {bookings.filter(b => b.workerId === loggedInWorker.id && ['Requested', 'Accepted', 'In Progress'].includes(b.status)).map(req => {
                          return (
                            <div key={req.id} className="border border-indigo-100 bg-[#FCFCFF] p-4 rounded-2xl space-y-3 relative hover:border-indigo-200 transition-all">
                              
                              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                                <div>
                                  <span className="font-extrabold text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded border border-indigo-100 uppercase tracking-wide inline-block mr-2">
                                    Service: {req.profession}
                                  </span>
                                  <span className="text-[10px] font-mono text-slate-400">Req ID: {req.id}</span>
                                </div>
                                <span className="text-[11px] font-black text-rose-500 uppercase bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-100 flex items-center gap-1.5">
                                  <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-ping"></span>
                                  {req.status}
                                </span>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
                                <div className="space-y-1">
                                  <p className="text-slate-500 uppercase text-[9px] font-bold">Client Identity:</p>
                                  <p className="font-extrabold text-slate-900">{req.customerName}</p>
                                </div>

                                <div className="space-y-1">
                                  <p className="text-slate-500 uppercase text-[9px] font-bold flex items-center gap-1">
                                    Customer Contact Privacy:
                                    {req.phoneShared ? (
                                      <span className="text-emerald-500 flex items-center gap-0.5 font-sans font-black text-[8px] bg-emerald-50 py-0.5 px-1 rounded">
                                        <Unlock className="w-2 h-2" /> GRANTED
                                      </span>
                                    ) : (
                                      <span className="text-rose-500 flex items-center gap-0.5 font-sans font-black text-[8px] bg-rose-50 py-0.5 px-1 rounded">
                                        <Lock className="w-2 h-2" /> MASKED
                                      </span>
                                    )}
                                  </p>
                                  
                                  <div className="flex items-center gap-1.5 font-mono font-bold text-slate-800">
                                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                    <span>{req.phoneShared ? req.customerPhone : maskPhone(req.customerPhone)}</span>
                                  </div>
                                </div>
                              </div>

                              <div className="pt-3 border-t border-slate-100 mt-2 flex flex-wrap items-center justify-between gap-3 text-xs">
                                <span className="font-semibold text-slate-500 font-mono">📅 Requested: {req.date} ({req.city})</span>
                                
                                <div className="flex gap-2">
                                  {req.status === 'Requested' && (
                                    <button
                                      onClick={() => handleUpdateBookingStatus(req.id, 'Accepted')}
                                      className="bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase tracking-wider px-3.5 py-1.5 rounded-xl transition-all cursor-pointer"
                                    >
                                      Accept Callback Request
                                    </button>
                                  )}
                                  {req.status === 'Accepted' && (
                                    <button
                                      onClick={() => handleUpdateBookingStatus(req.id, 'In Progress')}
                                      className="bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-black uppercase tracking-wider px-3.5 py-1.5 rounded-xl transition-all cursor-pointer"
                                    >
                                      Mark: In Progress
                                    </button>
                                  )}
                                  {req.status === 'In Progress' && (
                                    <button
                                      onClick={() => handleUpdateBookingStatus(req.id, 'Completed')}
                                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black uppercase tracking-wider px-3.5 py-1.5 rounded-xl transition-all cursor-pointer"
                                    >
                                      Mark: Completed & Clear
                                    </button>
                                  )}
                                  <button
                                    onClick={() => handleUpdateBookingStatus(req.id, 'Cancelled')}
                                    className="bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-red-700 text-[10px] font-black uppercase tracking-wider px-3 py-1.5 rounded-xl transition-all"
                                  >
                                    Decline
                                  </button>
                                </div>
                              </div>

                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* ACTIVE WORKER TIMELINE SYSTEM IN ACTION */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
                    <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                      <span className="p-1.5 bg-emerald-50 text-emerald-700 rounded-lg shrink-0"><CheckCircle className="w-4 h-4" /></span>
                      Historical Completed Service Logs ({bookings.filter(b => b.workerId === loggedInWorker.id && b.status === "Completed").length})
                    </h3>

                    <div className="space-y-3 font-sans text-xs">
                      {bookings.filter(b => b.workerId === loggedInWorker.id && b.status === "Completed").length === 0 ? (
                        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 text-center text-slate-400 italic">
                          No archived completed assignments yet. Get bookings to record history logs.
                        </div>
                      ) : (
                        bookings.filter(b => b.workerId === loggedInWorker.id && b.status === "Completed").map(log => (
                          <div key={log.id} className="bg-slate-50 border border-slate-200/60 p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-sans">
                            <div className="space-y-1.5">
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="font-extrabold text-slate-950">Customer: {log.customerName}</p>
                                <span className="bg-slate-100 text-slate-500 font-mono text-[9px] px-1.5 py-0.5 rounded border border-slate-200 font-bold uppercase">{log.profession}</span>
                              </div>
                              <p className="text-[#64748B] text-[11px] leading-relaxed">
                                Location: <span className="text-slate-800 font-bold">{log.city}</span> • Date: <span className="text-slate-800 font-bold">{log.date}</span>
                              </p>
                              {log.reviewText && (
                                <p className="text-[#475569] italic bg-white border border-slate-100 p-2.5 rounded-lg text-[11px]">
                                  "{log.reviewText}"
                                </p>
                              )}
                            </div>

                            <div className="text-right flex sm:flex-col items-center sm:items-end justify-between sm:justify-center w-full sm:w-auto mt-2 sm:mt-0 border-t sm:border-t-0 border-slate-200/60 pt-2 sm:pt-0">
                              <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 border border-emerald-100 py-0.5 px-2 rounded-md uppercase">Completed</span>
                              {log.rating > 0 ? (
                                <span className="text-amber-500 font-bold font-mono text-[11px] mt-1.5 flex items-center gap-0.5 justify-end">
                                  ⭐ {log.rating.toFixed(1)}
                                </span>
                              ) : (
                                <span className="text-slate-400 text-[10px] mt-1.5">No Client Rating Received</span>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                </div>

              </div>
            </div>
          )}
        </div>
      )}


      {/* --- 2. CUSTOMER SECTION GATEWAY --- */}
      {activeNavSection === 'customer-portal' && (
        <div className="max-w-5xl mx-auto">
          {!loggedInCustomer ? (
            /* CUSTOMER AADHAAR LOGIN BLOCK */
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-12 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50/20 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-50/20 rounded-full blur-3xl pointer-events-none" />
              
              <div className="space-y-6 self-start">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold rounded-lg uppercase">
                   <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Aadhaar Secure Registry Platform
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                  Verify Citizens & <span className="text-emerald-600">Secure Dispatch</span> Credentials
                </h2>
                <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                  In compliance with safety codes, all local providers and customers authenticate through the UIDAI Aadhaar Gateway with simulated OTP validation. This ensures clean records, deters advance-fee scammers, and grants instant dual-role access.
                </p>

                {/* DENSE HELPER INFORMATION LIST */}
                <div className="space-y-3.5 border-t border-slate-100 pt-5">
                  <div className="flex gap-3">
                    <div className="p-1.5 bg-emerald-50 text-emerald-700 rounded-lg shrink-0">
                      <Award className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 leading-none">Government-Grade Identity Badge</h4>
                      <p className="text-[10px] text-slate-500 mt-1">Authenticating with your Aadhaar automatically grants a "✅ Aadhaar Verified" rating badge on community feeds.</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="p-1.5 bg-indigo-50 text-indigo-700 rounded-lg shrink-0">
                      <Users className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 leading-none">Dual-Role Swapping Engine</h4>
                      <p className="text-[10px] text-slate-500 mt-1">Tick both roles below to receive your permanent "PUB-XXXXXX" identity card, letting you swap roles in one click from the homepage.</p>
                    </div>
                  </div>
                </div>

                {/* QUICK TEST DEMO ENTRANCE HELPER */}
                <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-4 text-xs space-y-3">
                  <span className="font-extrabold text-slate-600 uppercase text-[10px] tracking-wider block">🔑 Quick Demo Client Check:</span>
                  <p className="text-[11px] text-slate-600 leading-normal">
                    Proceed under our preconfigured local client profile Rahul Verma to test previous booking registries and custom privacy settings instantly.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const randSuffix = Math.floor(100000 + Math.random() * 900000).toString();
                      const finalUniqueCode = `PUB-${randSuffix}`;
                      const customerSession = {
                        id: finalUniqueCode,
                        name: "Rahul Verma",
                        phone: "+91 98765 43210",
                        email: "rahul.verma@gmail.com",
                        currentCity: "Hyderabad",
                        verificationStatus: 'Aadhaar Verified',
                        userCode: finalUniqueCode,
                        isPaused: false
                      };
                      localStorage.setItem('sf_logged_in_customer', JSON.stringify(customerSession));
                      setLoggedInCustomer(customerSession);

                      // Also populate worker profile for demo dual completeness
                      const dummyWorker = {
                        id: finalUniqueCode,
                        name: "Rahul Verma",
                        profession: "Professional Plumber",
                        category: "Plumbers",
                        city: userLocation.name,
                        phoneNumber: "+91 98765 43210",
                        verified: true,
                        rating: 4.8,
                        reviewsCount: 4,
                        experience: "5 Years",
                        address: "Phase 1 Madhapur, " + userLocation.name,
                        workingHours: "08:00 AM - 08:00 PM",
                        lastUpdated: "Just Now",
                        type: "worker" as const,
                        availability: "Available"
                      };
                      localStorage.setItem('sf_logged_in_worker', JSON.stringify(dummyWorker));
                      setLoggedInWorker(dummyWorker);
                      
                      alert("👥 Instantly logged into verified Dual-Role account for 'Rahul Verma'! Move using the homepage role toggler instantly.");
                    }}
                    className="bg-white hover:bg-emerald-50 text-emerald-800 text-[10px] font-black uppercase py-2 px-4 rounded-xl border border-emerald-200 transition-all shadow-2xs cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Smartphone className="w-3.5 h-3.5 text-emerald-600" /> Initialize Verified Rahul Verma Dual Session
                  </button>
                </div>
              </div>

              {/* UNIFIED AADHAAR AUTHENTICATION GATE */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-8 space-y-4 shadow-2xs self-start">
                <span className="text-xs font-black text-slate-700 uppercase tracking-widest block mb-1">Aadhaar Unified Verification Gateway</span>
                
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Citizen Full Name</label>
                    <input
                      type="text"
                      disabled={isAuthOtpSent}
                      value={authNameInput}
                      onChange={(e) => setAuthNameInput(e.target.value)}
                      placeholder="e.g. Rahul Verma"
                      className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl font-bold text-slate-800 focus:outline-none focus:border-indigo-400"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Aadhaar Card Number (12-Digit)</label>
                    <input
                      type="text"
                      maxLength={12}
                      disabled={isAuthOtpSent}
                      value={aadhaarInput}
                      onChange={(e) => setAadhaarInput(e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder="e.g. 5289 1045 9812"
                      className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl font-bold font-mono tracking-wider text-slate-800 focus:outline-none focus:border-indigo-400"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Mobile Contact Number (Linked to Aadhaar)</label>
                    <input
                      type="tel"
                      disabled={isAuthOtpSent}
                      value={authPhoneInput}
                      onChange={(e) => setAuthPhoneInput(e.target.value)}
                      placeholder="e.g. 98765 43210"
                      className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl font-bold font-mono text-slate-800 focus:outline-none focus:border-indigo-400"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Email Coordinates (Optional)</label>
                    <input
                      type="email"
                      disabled={isAuthOtpSent}
                      value={authEmailInput}
                      onChange={(e) => setAuthEmailInput(e.target.value)}
                      placeholder="e.g. rahul.verma@gmail.com"
                      className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl font-semibold text-slate-800 focus:outline-none focus:border-indigo-400"
                    />
                  </div>

                  {/* ACCOUNT CAPABILITY DECREES */}
                  <div className="border-t border-b border-slate-200/80 py-3 my-3 space-y-2">
                    <span className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Configure Registered Profiles</span>
                    
                    <label className="flex items-center gap-2 cursor-pointer select-none py-1">
                      <input
                        type="checkbox"
                        checked={authRoleCustomer}
                        onChange={(e) => setAuthRoleCustomer(e.target.checked)}
                        className="rounded text-emerald-600 w-4.5 h-4.5 focus:ring-0"
                      />
                      <div>
                        <span className="font-extrabold text-slate-800">Assign Customer Profile</span>
                        <p className="text-[9px] text-slate-400 shrink-0">Access booking panels, bookmark workers, & manage search histories</p>
                      </div>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer select-none py-1">
                      <input
                        type="checkbox"
                        checked={authRoleWorker}
                        onChange={(e) => setAuthRoleWorker(e.target.checked)}
                        className="rounded text-indigo-600 w-4.5 h-4.5 focus:ring-0"
                      />
                      <div>
                        <span className="font-extrabold text-[#4F46E5]">Assign Worker/Provider Profile</span>
                        <p className="text-[9px] text-[#6366F1] shrink-0">Display on near-me directory feed, coordinate spatial availability, etc.</p>
                      </div>
                    </label>
                  </div>

                  {/* DYNAMIC WORKER CATEGORY CHOOSER IF ACTIVE */}
                  {authRoleWorker && (
                    <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl space-y-2 animate-fade-in">
                      <span className="text-[9px] font-black text-[#4F46E5] uppercase tracking-wider block">Configure Professional Listing Card</span>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Profession</label>
                          <input
                            type="text"
                            value={authWorkerProfession}
                            onChange={(e) => setAuthWorkerProfession(e.target.value)}
                            placeholder="e.g. Professional Plumber"
                            className="w-full bg-white border border-slate-200 p-2 text-xs font-bold rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Category Router</label>
                          <select
                            value={authWorkerCategory}
                            onChange={(e) => setAuthWorkerCategory(e.target.value)}
                            className="w-full bg-white border border-slate-200 p-2 text-xs font-bold rounded-lg"
                          >
                            <option value="Electricians">Electricians</option>
                            <option value="Plumbers">Plumbers</option>
                            <option value="Drivers">Drivers</option>
                            <option value="Mechanics">Mechanics</option>
                            <option value="Tutors">Tutors</option>
                            <option value="Other Skill">Other Skill</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* OTP DISPATCH LOGIC */}
                  {isAuthOtpSent && (
                    <div className="space-y-2 animate-fade-in border-t border-slate-200/60 pt-3">
                      <div className="flex items-center justify-between">
                        <label className="block font-bold text-slate-600">Simulated National Auth OTP</label>
                        {authOtpGenerated && (
                          <button
                            type="button"
                            onClick={() => setAuthOtpInput(authOtpGenerated)}
                            className="bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[10px] font-black rounded-md py-0.5 px-2 border border-emerald-200 animate-bounce cursor-pointer"
                          >
                            Autofill Key: {authOtpGenerated}
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        maxLength={4}
                        value={authOtpInput}
                        onChange={(e) => setAuthOtpInput(e.target.value)}
                        placeholder="Enter 4 digit OTP"
                        className="w-full bg-white border border-slate-200 px-4 py-2.5 rounded-xl font-bold font-mono text-center tracking-widest text-slate-900 focus:outline-none"
                      />
                    </div>
                  )}

                  {!isAuthOtpSent ? (
                    <button
                      type="button"
                      onClick={generateUnifiedOTP}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-black uppercase tracking-wider text-xs transition-all cursor-pointer shadow-md shadow-emerald-100"
                    >
                      Authenticate with Aadhaar Secure SMS OTP
                    </button>
                  ) : (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={verifyAndInitializeDualRoleSession}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-black uppercase text-xs transition-all cursor-pointer shadow-md"
                      >
                        Confirm Identity Handshake
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsAuthOtpSent(false)}
                        className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-3 py-3 rounded-xl text-xs font-black cursor-pointer"
                      >
                        Reset
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* CUSTOMER DASHBOARD VIEW PANEL */
            <div className="space-y-6">

              {/* DYNAMIC WELCOME USER BAR */}
              <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 border-b-4 border-blue-500 shadow-md">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-slate-800 border-2 border-blue-400 flex items-center justify-center p-1 shrink-0 overflow-hidden">
                    <Smartphone className="w-7 h-7 text-blue-400" />
                  </div>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-black tracking-tight">{loggedInCustomer.name}</h3>
                    <p className="text-xs text-slate-400 font-mono flex items-center gap-1.5 mt-0.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                      Client Registry ID Approved • Active Spatial Protection Node
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      setLoggedInCustomer(null);
                      alert("Logged out from customer portal.");
                    }}
                    className="bg-red-950/40 hover:bg-red-900/60 text-red-400 hover:text-red-300 font-bold text-xs p-3 rounded-xl border border-red-900/60 flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" /> Exit Portal
                  </button>
                </div>
              </div>

              {/* THREE COLUMN GRID STRUCTURE */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs">

                {/* COLUMN 1: PRIVACY CONTROLS & COMPLAINTS HISTORY */}
                <div className="space-y-6 col-span-1">
                  
                  {/* REAL-TIME PHONE NUMBER PRIVACY PREFERENCES */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <span className="font-extrabold text-[11px] text-slate-800 uppercase tracking-widest flex items-center gap-1.5ClassName">
                        <Lock className="w-4 h-4 text-rose-500" /> Privacy Shielding
                      </span>
                      <span className="text-[9px] bg-emerald-50 text-emerald-600 border border-emerald-200 px-2.5 py-0.5 rounded-full font-black">
                        Active
                      </span>
                    </div>

                    <p className="text-slate-500 leading-normal text-[11px]">
                      Your true cell number is <span className="font-bold text-[#F00]">strictly gated</span>. Gigs will witness masked parameters unless verified permissions are toggled.
                    </p>

                    <div className="space-y-3 pt-1">
                      <label className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-150 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={customerPrivacy.sharePhoneByDefault}
                          onChange={(e) => setCustomerPrivacy(prev => ({ ...prev, sharePhoneByDefault: e.target.checked }))}
                          className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 mt-0.5"
                        />
                        <div>
                          <p className="font-extrabold text-slate-800">Auto-Share Permanent Details</p>
                          <p className="text-[10px] text-slate-500 mt-0.5 leading-normal">Allows selected gigs to view your real contact numbers instantly on matching.</p>
                        </div>
                      </label>

                      <label className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-150 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={customerPrivacy.activeBookingOnly}
                          onChange={(e) => setCustomerPrivacy(prev => ({ ...prev, activeBookingOnly: e.target.checked }))}
                          className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 mt-0.5"
                        />
                        <div>
                          <p className="font-extrabold text-slate-800">Booking-Only Visibility</p>
                          <p className="text-[10px] text-slate-500 mt-0.5 leading-normal">Quarantines cell number access. Automatically hides contacts upon completed status lock.</p>
                        </div>
                      </label>

                      <label className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-150 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={customerPrivacy.maskedFormat}
                          onChange={(e) => setCustomerPrivacy(prev => ({ ...prev, maskedFormat: e.target.checked }))}
                          className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 mt-0.5"
                        />
                        <div>
                          <p className="font-extrabold text-slate-800">Enforce Safe Masking Pattern</p>
                          <p className="text-[10px] text-slate-500 mt-0.5 leading-normal">Forces phone parameters to render in +91 XXXXX 4821 block setups.</p>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* FAVORITES CHECKLIST */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs">
                    <span className="font-extrabold text-slate-800 uppercase tracking-widest block border-b border-slate-100 pb-2">
                      ⭐ Favorite Registries ({favoriteWorkers.length})
                    </span>

                    {favoriteWorkers.length === 0 ? (
                      <p className="text-slate-400 italic text-center py-4">No bookmarked talent profiles yet.</p>
                    ) : (
                      <div className="space-y-2">
                        {favoriteWorkers.map(id => {
                          const w = listings.find(l => l.id === id);
                          if (!w) return null;
                          return (
                            <div key={id} className="bg-slate-50 p-2.5 rounded-xl border border-slate-150 flex items-center justify-between gap-2">
                              <div>
                                <p className="font-extrabold text-slate-800">{w.name}</p>
                                <p className="text-[9px] text-[#64748B] uppercase">{w.profession} • {w.city}</p>
                              </div>
                              <div className="flex gap-1.5">
                                <button
                                  onClick={() => {
                                    alert(`Direct callback request triggered for ${w.name}!`);
                                    const newBooking: Booking = {
                                      id: `book-${Date.now()}`,
                                      workerId: w.id,
                                      workerName: w.name,
                                      profession: w.profession,
                                      category: w.category,
                                      city: w.city,
                                      customerName: loggedInCustomer.name,
                                      customerPhone: loggedInCustomer.phone,
                                      phoneShared: customerPrivacy.sharePhoneByDefault,
                                      date: "26 May 2026",
                                      status: "Requested",
                                      rating: 0,
                                      reviewText: "",
                                      privacyPreference: customerPrivacy.activeBookingOnly ? "ActiveOnly" : "Always",
                                      timestamp: Date.now(),
                                      paymentStatus: "Pending"
                                    };
                                    setBookings(prev => [newBooking, ...prev]);
                                  }}
                                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-[9px] py-1 px-2.5 rounded-md"
                                >
                                  Book
                                </button>
                                <button
                                  onClick={() => toggleFavorite(id)}
                                  className="text-rose-500 hover:text-rose-700"
                                >
                                  <Trash className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* FAULT COMPLAINT HISTORY TIMELINE */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs">
                    <span className="font-extrabold text-[#0D172A] uppercase tracking-widest block border-b border-slate-100 pb-2">
                      ⚠️ Active Grievance Board ({complaintHistory.length})
                    </span>

                    {complaintHistory.map(comp => (
                      <div key={comp.id} className="bg-red-50/50 border border-red-100 rounded-xl p-3 space-y-1.5 align-middle">
                        <div className="flex items-center justify-between">
                          <p className="font-extrabold text-red-800">{comp.workerName}</p>
                          <span className="text-[9px] font-black uppercase text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded font-mono">
                            {comp.status}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 leading-normal italic">"{comp.reason}"</p>
                        <p className="text-[9px] text-[#A0A0A0] text-right">{comp.date}</p>
                      </div>
                    ))}
                  </div>

                  {/* SECURE CITIZEN ERASURE CONTROLLER */}
                  <div className="bg-[#FFF8F8] border border-red-100 rounded-2xl p-5 space-y-3.5 shadow-xs">
                    <div className="flex items-center gap-2 border-b border-red-100 pb-2.5">
                      <div className="p-1 px-1.5 bg-red-100 text-red-700 rounded-lg shrink-0">
                        <UserX className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-extrabold text-[11px] text-red-900 uppercase tracking-widest block">
                          Right to be Forgotten
                        </span>
                        <p className="text-[9px] text-red-500 mt-0.5 font-semibold">Immediate Registry Erasure Compliance</p>
                      </div>
                    </div>

                    <p className="text-red-700 text-[10px] leading-normal font-medium">
                      Under statutory citizen privacy laws, you can wipe your digital footprint immediately. Proceeding will scrub your records, booking trackcodes, grievance histories, and block lists permanently.
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        const verifiedErasure = window.confirm(
                          "⚠️ HIGHLY CRITICAL: Are you absolutely certain you wish to request full permanent citizen data erasure? This action is immediate, irrevocable, and complies fully with general Indian privacy protections."
                        );
                        if (verifiedErasure) {
                          // Scrub all storage
                          const currentID = loggedInCustomer.id;
                          
                          // Scrub customer
                          localStorage.removeItem("sf_logged_in_customer");
                          setLoggedInCustomer(null);
                          
                          // Scrub worker if logged under same code
                          localStorage.removeItem("sf_logged_in_worker");
                          setLoggedInWorker(null);

                          // Reset history states if requested
                          setSearchHistory([]);
                          setFavoriteWorkers([]);
                          setBookings(prev => prev.filter(b => b.workerId !== currentID));
                          setComplaintHistory(prev => prev.filter(c => c.id !== currentID));
                          
                          // Wipe selected listings created by this user
                          setListings(prev => prev.filter(l => l.id !== currentID));

                          alert("🛡️ All active citizen keys, booking matrices, and identity records have been permanently shredded according to UIDAI erasure laws!");
                        }
                      }}
                      className="w-full bg-red-600 hover:bg-red-700 text-white font-extrabold p-2.5 rounded-xl text-[10px] uppercase tracking-wider transition-all duration-200 cursor-pointer shadow-sm shadow-red-100 flex items-center justify-center gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Erase Profile & History Permanently
                    </button>
                  </div>

                </div>

                {/* COLUMN 2: ACTIVE DISPATCH BOOKINGS TRACKING */}
                <div className="col-span-2 space-y-6">

                  {/* ACTIVE BOOKINGS & WORK HISTORY TRACKER */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
                    <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                      <span className="p-1.5 bg-blue-50 text-blue-700 rounded-lg shrink-0"><Activity className="w-4 h-4 animate-spin" /></span>
                      Live Service Dispatch trackers ({bookings.filter(b => ['Requested', 'Accepted', 'In Progress'].includes(b.status)).length})
                    </h3>

                    {bookings.filter(b => ['Requested', 'Accepted', 'In Progress'].includes(b.status)).length === 0 ? (
                      <div className="bg-[#FAF9FF] border border-indigo-50 border-dashed rounded-2xl p-6 text-center text-slate-500 italic">
                        No active dispatch routes currently trackable. Head to the discovery directory tab to contact and book workers safely!
                      </div>
                    ) : (
                      <div className="space-y-4 font-sans">
                        {bookings.filter(b => ['Requested', 'Accepted', 'In Progress'].includes(b.status)).map(booking => (
                          <div key={booking.id} className="bg-slate-50 border-2 border-indigo-100 p-4 rounded-2xl space-y-3 hover:border-indigo-200 transition-all">
                            
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
                              <div>
                                <h4 className="font-extrabold text-slate-900 text-sm">{booking.workerName}</h4>
                                <p className="text-[#64748B] text-[10px] uppercase font-bold tracking-wider mt-0.5">{booking.profession} • {booking.city}</p>
                              </div>
                              <span className="py-0.5 px-2.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-black border border-blue-200 animate-pulse uppercase tracking-wide">
                                Status: {booking.status}
                              </span>
                            </div>

                            {/* PRIVACY SELECTION TRIGGER BADGES */}
                            <div className="bg-white border border-slate-150 p-3 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                              <div className="space-y-1">
                                <span className="font-bold text-slate-500 uppercase text-[9px] block">Sharing Mobile Contact Identity:</span>
                                <div className="flex items-center gap-1.5">
                                  {booking.phoneShared ? (
                                    <span className="text-emerald-700 font-extrabold uppercase bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded flex items-center gap-1">
                                      <Unlock className="w-3.5 h-3.5 text-emerald-600" /> Granted Cell Access ({booking.customerPhone})
                                    </span>
                                  ) : (
                                    <span className="text-rose-700 font-extrabold uppercase bg-rose-50 border border-rose-200 px-2 py-0.5 rounded flex items-center gap-1">
                                      <Lock className="w-3.5 h-3.5 text-rose-600" /> Masked ({maskPhone(booking.customerPhone)})
                                    </span>
                                  )}
                                </div>
                              </div>

                              <button
                                onClick={() => {
                                  const updatedShared = !booking.phoneShared;
                                  setBookings(prev => prev.map(b => b.id === booking.id ? { ...b, phoneShared: updatedShared } : b));
                                  alert(updatedShared ? "🔑 Contact parameter fully granted to the assigned worker!" : "🔒 Unshared customer details safely. Contact masked instantly!");
                                }}
                                className="bg-slate-900 hover:bg-slate-950 text-white font-extrabold uppercase text-[10px] px-3.5 py-2 rounded-xl transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
                              >
                                {booking.phoneShared ? "Revoke Phone Permission" : "Share My Number"}
                              </button>
                            </div>

                            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                              <span className="text-[10px] text-[#A0A0A0] font-mono">📅 Requested Date: {booking.date}</span>
                              
                              <div className="flex gap-1.5 font-bold italic uppercase tracking-wider">
                                <button
                                  onClick={() => {
                                    if (window.confirm("Do you want to terminate this active inquiry route safely?")) {
                                      handleUpdateBookingStatus(booking.id, 'Cancelled');
                                    }
                                  }}
                                  className="bg-white hover:bg-red-50 text-slate-600 hover:text-red-600 border border-slate-200 py-1 px-3 rounded-lg text-[10px] transition-all"
                                >
                                  Cancel Request
                                </button>
                                <button
                                  onClick={() => {
                                    // Submit manual clear
                                    setActiveRatingBookingId(booking.id);
                                  }}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white py-1 px-3 rounded-lg text-[10px] transition-all cursor-pointer"
                                >
                                  Complete & Rate Gig
                                </button>
                              </div>
                            </div>

                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* ACTIVE BOOKING HISTORIES RECORD */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs animate-fade-in">
                    <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                      <span className="p-1.5 bg-emerald-50 text-emerald-700 rounded-lg shrink-0"><CheckCircle className="w-4 h-4" /></span>
                      Customer Booking & Transaction History ({bookings.filter(b => b.status === "Completed" || b.status === "Cancelled").length})
                    </h3>

                    {bookings.filter(b => b.status === "Completed" || b.status === "Cancelled").length === 0 ? (
                      <p className="text-slate-400 italic text-center py-6">No historical records in the archive index.</p>
                    ) : (
                      <div className="space-y-3">
                        {bookings.filter(b => b.status === "Completed" || b.status === "Cancelled").map(hist => (
                          <div key={hist.id} className="bg-slate-50 border border-slate-200/55 p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="font-extrabold text-slate-950">{hist.workerName}</p>
                                <span className="bg-slate-100 text-slate-600 font-mono text-[9px] px-1.5 py-0.5 rounded border border-slate-250 font-bold uppercase">{hist.profession}</span>
                              </div>
                              <p className="text-slate-500 text-[11px]">
                                Location: <span className="text-slate-800 font-bold">{hist.city}</span> • Date: <span className="text-slate-800 font-bold">{hist.date}</span>
                              </p>
                              {hist.reviewText && (
                                <p className="text-[#555] italic bg-white border border-slate-100 p-2 rounded-lg text-[10px] mt-1">
                                  Rating feedback: "{hist.reviewText}"
                                </p>
                              )}
                            </div>

                            <div className="text-right flex sm:flex-col items-center sm:items-end justify-between sm:justify-center w-full sm:w-auto mt-2 sm:mt-0 border-t sm:border-t-0 border-slate-200 pt-2 sm:pt-0">
                              <span className={`text-[9px] font-black py-0.5 px-2 rounded-md uppercase border ${hist.status === 'Completed' ? 'text-emerald-700 bg-emerald-50 border-emerald-100' : 'text-slate-500 bg-slate-100 border-slate-200'}`}>
                                {hist.status}
                              </span>
                              
                              {hist.status === 'Completed' && (
                                <div className="mt-1.5 flex items-center gap-1.5 justify-end">
                                  {hist.rating > 0 ? (
                                    <span className="text-amber-500 font-black text-[11px] flex items-center gap-0.5">
                                      ⭐ {hist.rating.toFixed(1)}
                                    </span>
                                  ) : (
                                    <button
                                      onClick={() => setActiveRatingBookingId(hist.id)}
                                      className="text-[10px] font-black text-indigo-700 hover:underline uppercase tracking-wide"
                                    >
                                      Rate Job
                                    </button>
                                  )}
                                  <button
                                    onClick={() => setActiveComplaintWorkerId(hist.workerId)}
                                    className="text-[9px] font-black text-rose-600 hover:bg-rose-50 px-2 py-1 rounded border border-rose-100 uppercase"
                                  >
                                    Report Scammer
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* RECENT SEARCH HISTORY LOGS TABLE */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
                    <span className="font-extrabold text-slate-800 uppercase tracking-widest block border-b border-slate-100 pb-2 flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-slate-500" /> Recent Search Queries Directory ({searchHistory.length})
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {searchHistory.map(sh => (
                        <div key={sh.id} className="bg-slate-50 hover:bg-[#FAF9FF] border border-slate-200/60 p-3 rounded-xl flex items-center justify-between gap-2.5 transition-all">
                          <div className="space-y-0.5">
                            <p className="font-extrabold text-slate-800 text-xs flex items-center gap-1.5">
                              <Search className="w-3.5 h-3.5 text-blue-500 inline shrink-0" />
                              {sh.query}
                            </p>
                            <p className="text-[9px] text-[#A0A0A0] font-mono">{sh.timestamp} • {sh.city}</p>
                          </div>

                          <div className="flex gap-1">
                            <button
                              onClick={() => handleReSearch(sh.query)}
                              className="bg-white hover:bg-blue-50 text-blue-700 hover:text-blue-900 text-[10px] font-black font-sans uppercase px-2.5 py-1 rounded-lg border border-slate-200 transition-all cursor-pointer"
                              title="Re-run matching search criteria"
                            >
                              Scan
                            </button>
                            <button
                              onClick={() => handleDeleteSearch(sh.id)}
                              className="text-[#94A3B8] hover:text-[#EF4444] p-1 rounded hover:bg-slate-100"
                            >
                              <Trash className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* PEOPLE CONTACTED INDEX */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
                    <span className="font-extrabold text-slate-800 uppercase tracking-widest block border-b border-slate-100 pb-2 flex items-center gap-1.5">
                      <PhoneCall className="w-4 h-4 text-emerald-500" /> People You Contacted ({contactHistory.length})
                    </span>

                    <div className="space-y-3 font-sans text-xs">
                      {contactHistory.map(con => (
                        <div key={con.id} className="bg-slate-50 border border-slate-150 p-3 rounded-xl flex items-center justify-between gap-3">
                          <div className="space-y-1">
                            <p className="font-extrabold text-slate-800">{con.workerName}</p>
                            <p className="text-[10px] text-slate-500 uppercase">{con.profession} • {con.city}</p>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-1 text-[10px] font-semibold text-[#64748B]">
                              {con.channel === 'call' ? <Phone className="w-3.5 h-3.5 text-slate-500" /> : <MessageSquare className="w-3.5 h-3.5 text-emerald-500" />}
                              <span>Via {con.channel} • {con.date}</span>
                            </div>
                            <button
                              onClick={() => {
                                const w = listings.find(li => li.id === con.workerId);
                                if (w) {
                                  alert(`Prompting secure phone callback to +91 ${w.phoneNumber}`);
                                } else {
                                  alert("Worker is no longer registered under listing tables.");
                                }
                              }}
                              className="bg-white hover:bg-slate-100 text-slate-800 border-2 border-slate-200 py-1 px-2.5 rounded-lg text-[10px] font-bold"
                            >
                              Dial Again
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
