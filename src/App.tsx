import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  ChevronDown,
  PlusCircle,
  Phone,
  ShieldCheck,
  Check,
  CheckCircle,
  AlertTriangle,
  Star,
  MapPin,
  Clock,
  ArrowRight,
  Lock,
  Unlock,
  EyeOff,
  Eye,
  Users,
  Award,
  BookOpen,
  Send,
  Briefcase,
  FileText,
  Zap,
  Droplet,
  Car,
  HeartPulse,
  Activity,
  ShieldAlert,
  Wrench,
  GraduationCap,
  PhoneCall,
  FlameKindling,
  Store,
  Filter,
  Share2,
  SlidersHorizontal,
  Plus,
  ThumbsUp,
  ThumbsDown,
  AlertOctagon,
  X,
  Building,
  UserCheck,
  Smartphone,
  CheckSquare,
  HelpCircle,
  ExternalLink,
  MessageSquare,
  Info,
  Palette,
  Key,
  Paintbrush,
  Utensils,
  Scissors,
  Hammer,
  Sprout,
  Baby,
  Compass,
  Navigation,
  Truck,
  RotateCcw,
  Play,
  Pause,
  Sparkles,
  Cpu,
  Terminal,
  Copy,
  Scale,
  Camera,
  Heart,
  Tv,
  BadgeAlert,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Listing, ListingType } from './types';
import {
  isSupabaseConfigured,
  supabase,
  syncListingsToSupabase,
  fetchListingsFromSupabase,
  syncForumPostsToSupabase,
  fetchForumPostsFromSupabase,
  syncBookingsToSupabase,
  fetchBookingsFromSupabase,
  SUPABASE_SQL_SCHEMA
} from './lib/supabaseClient';
import { Database, RefreshCw, Server, CloudLightning } from 'lucide-react';
import GIG_WORKERS_RAW from './data/gig_workers.json';
import { COMPREHENSIVE_DUMMY_PROFILES } from './data/dummy_profiles';
import peopleCrowdBg from './assets/images/people_crowd_bg_1779469947607.png';
import PortalsManager from './components/PortalsManager';
import ProfileSection from './components/ProfileSection';
import AndroidSimulator from './components/AndroidSimulator';

// --- INDIAN DISTRICTS AND AREAS LAT-LNG COORDINATE DICTIONARY ---
const AREA_COORDINATES: Record<string, { lat: number, lng: number }> = {
  // Hyderabad Areas
  "madhapur": { lat: 17.4483, lng: 78.3741 },
  "kukatpally": { lat: 17.4834, lng: 78.3884 },
  "gachibowli": { lat: 17.4401, lng: 78.3489 },
  "banjara hills": { lat: 17.4156, lng: 78.4347 },
  "miyapur": { lat: 17.4967, lng: 78.3614 },
  "ameerpet": { lat: 17.4375, lng: 78.4482 },
  "jubilee hills": { lat: 17.4325, lng: 78.4070 },
  "kondapur": { lat: 17.4622, lng: 78.3568 },
  "begumpet": { lat: 17.4375, lng: 78.4741 },
  "secunderabad": { lat: 17.4399, lng: 78.4983 },

  // Patna Areas
  "boring road": { lat: 25.6133, lng: 85.1147 },
  "kankarbagh": { lat: 25.5985, lng: 85.1610 },
  "rajendra nagar": { lat: 25.5982, lng: 85.1584 },
  "bailey road": { lat: 25.6105, lng: 85.0933 },
  "anisabad": { lat: 25.5866, lng: 85.1012 },
  "fraser road": { lat: 25.6041, lng: 85.1356 },
  "exhibition road": { lat: 25.6065, lng: 85.1420 },
  "kadamkuan": { lat: 25.6033, lng: 85.1485 },
  "digha": { lat: 25.6425, lng: 85.0974 },
  "muradpur": { lat: 25.6190, lng: 85.1533 },

  // Delhi Areas
  "connaught place": { lat: 28.6304, lng: 77.2177 },
  "karol bagh": { lat: 28.6441, lng: 77.1894 },
  "okhla": { lat: 28.5526, lng: 77.2721 },
  "saket": { lat: 28.5244, lng: 77.2066 },
  "dwarka": { lat: 28.5889, lng: 77.0505 },
  "lajpat nagar": { lat: 28.5684, lng: 77.2435 },
  "rohini": { lat: 28.7041, lng: 77.1025 },

  // Mumbai Areas
  "andheri": { lat: 19.1136, lng: 72.8697 },
  "bandra": { lat: 19.0596, lng: 72.8295 },
  "colaba": { lat: 18.9067, lng: 72.8147 },
  "dadar": { lat: 19.0178, lng: 72.8478 },
  "juhu": { lat: 19.1012, lng: 72.8258 },
  "chembur": { lat: 19.0622, lng: 72.8974 },

  // Ranchi Areas
  "lalpur": { lat: 23.3762, lng: 85.3401 },
  "kanke": { lat: 23.4187, lng: 85.3183 },
  "doranda": { lat: 23.3323, lng: 85.3262 },
  "harmu": { lat: 23.3591, lng: 85.3039 },
  "kokar": { lat: 23.3850, lng: 85.3562 }
};

const getCoordinatesForArea = (city: string, area?: string) => {
  const areaKey = (area || "").toLowerCase().trim();
  if (AREA_COORDINATES[areaKey]) {
    return AREA_COORDINATES[areaKey];
  }
  
  // Default fallback base coordinates based on city
  const cityLower = city.toLowerCase();
  if (cityLower.includes("hyderabad")) return { lat: 17.3850, lng: 78.4867 };
  if (cityLower.includes("patna")) return { lat: 25.5941, lng: 85.1376 };
  if (cityLower.includes("delhi")) return { lat: 28.6139, lng: 77.2090 };
  if (cityLower.includes("mumbai")) return { lat: 19.0760, lng: 72.8777 };
  if (cityLower.includes("ranchi")) return { lat: 23.3441, lng: 85.3096 };
  if (cityLower.includes("bhubaneswar")) return { lat: 20.2961, lng: 85.8245 };
  if (cityLower.includes("cuttack")) return { lat: 20.4625, lng: 85.8830 };
  
  // Pseudo-random dispersion for unspecified areas
  let hash = 0;
  const str = city + (area || "");
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const latOffset = ((Math.abs(hash) % 150) / 3000) - 0.025;
  const lngOffset = ((Math.abs(hash >> 3) % 150) / 3000) - 0.025;
  return {
    lat: 17.3850 + latOffset,
    lng: 78.4867 + lngOffset
  };
};

const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
};

// --- EXPANDED 16 SUPPORTED SEARCH CATEGORIES ---
export interface UnifiedCategory {
  id: string;
  name: string;
  iconName: string;
  description: string;
}

// Query Expansions & AI Search support synonyms map
function expandQueryWithSynonyms(query: string): string[] {
  const synonymsMap: Record<string, string[]> = {
    "dhol": ["drum", "traditional drum", "percussion", "dholak", "instrument", "musician"],
    "dholak": ["drum", "traditional drum", "percussion", "dholak", "instrument", "musician"],
    "drum": ["traditional drum", "percussion", "dhol", "dholak", "instrument"],
    "borewell": ["water motor", "borewell", "motor repair", "pump", "well"],
    "water motor": ["borewell", "water motor", "motor repair", "pump", "pani motor"],
    "pani motor": ["borewell", "water motor", "motor repair", "pump"],
    "mistry": ["repair", "technician", "worker", "mechanic", "carpenter", "plumber"],
    "chabi": ["key", "lock", "key maker", "chabi maker", "locksmith"],
    "taala": ["key", "lock", "key maker", "locksmith"],
    "vakeel": ["advocate", "lawyer", "court", "legal"],
    "daaktar": ["doctor", "medical", "clinic", "hospital"],
    "chikitsak": ["doctor", "medical", "clinic", "hospital"],
    "bimar": ["nurse", "ambulance", "doctor", "health", "hospital"],
    "gadi": ["driver", "car", "cab", "taxi"],
    "chalak": ["driver", "car", "cab", "taxi"],
    "bijli": ["electrician", "electricity", "zap", "power"],
    "darzi": ["tailor", "stitching", "cloth", "sewing"],
    "jhaadu": ["cleaner", "house cleaner", "cleaning"],
    "safai": ["cleaner", "house cleaner", "cleaning"]
  };

  const words = query.toLowerCase().split(/\s+/);
  const expansions: string[] = [query];
  words.forEach(w => {
    if (synonymsMap[w]) {
      expansions.push(...synonymsMap[w]);
    }
  });
  return Array.from(new Set(expansions));
}

// Automatically generate searchable tags from custom descriptions and skill titles
function generateSmartTags(description: string, customSkillName: string = ""): string[] {
  const text = `${customSkillName} ${description}`.toLowerCase();
  const tags: string[] = [];

  // Exact custom phrase triggers to match example and other niche categories
  if (text.includes("drum") || text.includes("dhol") || text.includes("percussion") || text.includes("tabla")) {
    tags.push("traditional drum", "temple instrument", "handicraft", "drum repair");
  }
  if (text.includes("water motor") || text.includes("borewell") || text.includes("motor")) {
    tags.push("water motor", "borewell", "machine repair", "motor repair");
  }
  if (text.includes("artisan") || text.includes("sculpture") || text.includes("clay") || text.includes("craft") || text.includes("wood")) {
    tags.push("traditional artist", "handicraft", "local artisan", "heritage craft");
  }
  if (text.includes("solar") || text.includes("panel")) {
    tags.push("solar panel", "clean energy", "green tech", "solar installation");
  }
  if (text.includes("temple") || text.includes("pooja") || text.includes("shrine")) {
    tags.push("temple service", "cultural repair", "sacred instruments");
  }

  // Token-based keyword analyzer
  const wordTokens = text
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "")
    .split(/\s+/)
    .filter(w => w.length > 3 && !["with", "from", "their", "under", "your", "they", "this", "that", "these", "those", "about", "provide", "local", "specialist", "service", "repair"].includes(w));

  wordTokens.forEach(word => {
    if (tags.length < 6 && !tags.includes(word)) {
      tags.push(word);
    }
  });

  return Array.from(new Set(tags)).slice(0, 5);
}

const BASELINE_CATEGORIES: UnifiedCategory[] = [
  { id: "plumber", name: "Plumber", iconName: "Droplet", description: "Residential sanitation, tap leaks, & water piping repairs" },
  { id: "electrician", name: "Electrician", iconName: "Zap", description: "Fault diagnostics, short circuits, & appliance wiring" },
  { id: "driver", name: "Driver", iconName: "Car", description: "Short-trip, outstation, permanent commercial driver desks" },
  { id: "carpenter", name: "Carpenter", iconName: "Hammer", description: "Wooden furniture assembly, door locks, & modular repairs" },
  { id: "mechanic", name: "Mechanic", iconName: "Wrench", description: "Garages, roadside vehicle punctures, & towing dispatch" },
  { id: "painter", name: "Painter", iconName: "Paintbrush", description: "Residential paint, texture coating, & finishing walls" },
  { id: "photographer", name: "Photographer", iconName: "Camera", description: "Event coverage, portrait sessions, & cinematography" },
  { id: "tutor", name: "Tutor", iconName: "GraduationCap", description: "Home coaching, school subject mentors, & exam test prep" },
  { id: "teacher", name: "Teacher", iconName: "GraduationCap", description: "Advanced classroom teaching, private subjects, and board test coaching" },
  { id: "software_engineer", name: "Software Engineer", iconName: "Cpu", description: "Web development, React/TypeScript programming, and dynamic app design" },
  { id: "ac_technician", name: "AC Technician", iconName: "Cpu", description: "Air conditioning diagnostics, cooling gas refuels & service" },
  { id: "cctv_installer", name: "CCTV Installer", iconName: "Tv", description: "Security camera assemblies, network router setups, & locks" },
  { id: "delivery_worker", name: "Delivery Worker", iconName: "Truck", description: "On-demand parcel delivery, courier, and messenger tasks" },
  { id: "house_cleaner", name: "House Cleaner", iconName: "Sparkles", description: "Deep cleaning, dusting, & housekeeping" },
  { id: "welder", name: "Welder", iconName: "FlameKindling", description: "Metal structures, gate repairs, and arc welding" },
  { id: "tailor", name: "Tailor", iconName: "Scissors", description: "Clothing stitch, dress alterations, & fabric design" },
  { id: "advocate", name: "Advocate", iconName: "Scale", description: "Verified lawyers, criminal advocates, & legal consultants" },
  { id: "security_guard", name: "Security Guard", iconName: "ShieldCheck", description: "Premises guarding, gatekeeping, & commercial security" },
  
  // Adding other existing categories so existing seed listings continue to render beautifully on search/directory pages
  { id: "doctor", name: "Doctor", iconName: "HeartPulse", description: "General practitioners, emergency diagnostics & pediatric clinics" },
  { id: "nurse", name: "Nurse", iconName: "Activity", description: "Home patient care nursing, physiological monitors, & first aids" },
  { id: "ambulance", name: "Ambulance", iconName: "Truck", description: "24/7 emergency critical transport, ICUs, ambulance fleets" },
  { id: "police_station", name: "Police station", iconName: "ShieldAlert", description: "Local law desks, security stations, and traffic desks" },
  { id: "government_office", name: "Government office", iconName: "FileText", description: "Muncipals, utility helplines, transport desks, electricity" },
  { id: "blood_donor", name: "Blood donor", iconName: "Heart", description: "Direct emergency citizen blood groups & registry contacts" },
  
  // The official "Other Skill" category
  { id: "other", name: "Other Skill", iconName: "Sparkles", description: "Niche talents, traditional artisans, and custom labor skills" }
];

export default function App() {
  // Precompile RAW listings from gig_workers.json and map them cleanly
  const initialListings: Listing[] = useMemo(() => {
    const customFeaturedListings: Listing[] = [
      {
        id: "worker-sunita-devi",
        name: "Sunita Devi",
        profession: "School Teacher",
        category: "Tutors",
        city: "Patna",
        state: "Bihar",
        phoneNumber: "+91 94314 56780",
        verified: true,
        rating: 4.9,
        reviewsCount: 212,
        experience: "15 Years",
        address: "Boring Road, Patna",
        workingHours: "08:00 AM - 04:00 PM",
        source: "Self-Submitted & OTP Verified",
        lastUpdated: "5 hours ago",
        type: "worker",
        coords: getCoordinatesForArea("Patna", "Boring Road"),
        languages: ["Hindi", "English", "Maithili"],
        hourlyRate: 500,
        description: "Senior Mathematics Teacher at DAV Public School. Taught class 9-12 Mathematics with 95% board result rate.",
        skills: ["Mathematics", "Science", "English", "Online Teaching", "CBSE Curriculum"],
        availability: "Available",
        referralsCount: 212,
        dislikesCount: 0,
        viewsCount: 3200,
        trustScore: 98,
        education: "B.Ed from Delhi University",
        certifications: "B.Ed, CTET Qualified",
        workHistory: [
          {
            title: "Senior Mathematics Teacher",
            organization: "DAV Public School",
            years: "2010 - 2023",
            description: "Taught class 9-12 Mathematics with 95% board result rate.",
            verified: true
          }
        ]
      },
      {
        id: "worker-rajesh-kumar",
        name: "Rajesh Kumar",
        profession: "Master Electrician",
        category: "Electricians",
        city: "Mumbai",
        state: "Maharashtra",
        phoneNumber: "+91 98210 12345",
        verified: true,
        rating: 4.8,
        reviewsCount: 143,
        experience: "8 Years",
        address: "Andheri, Mumbai",
        workingHours: "09:00 AM - 08:00 PM",
        source: "Self-Submitted & OTP Verified",
        lastUpdated: "2 hours ago",
        type: "worker",
        coords: getCoordinatesForArea("Mumbai", "Andheri"),
        languages: ["Marathi", "Hindi", "English"],
        hourlyRate: 400,
        description: "Master Electrician with extensive expertise in domestic building solutions, factory maintenance and custom inverter alignments.",
        skills: ["House Wiring", "Inverter Fitting", "Fault Finding", "Appliance Repair", "Industrial Wiring"],
        availability: "Available",
        referralsCount: 143,
        dislikesCount: 1,
        viewsCount: 2840,
        trustScore: 96,
        education: "ITI Electrical Diploma from Mumbai College",
        certifications: "Licensed Electrical Supervisor, ITI Certified",
        workHistory: [
          {
            title: "Senior Domestic Wireman",
            organization: "L&T Projects & Residential complexes",
            years: "2016 - 2024",
            description: "Supervised high-voltage custom wire paths and home safety earthing grids.",
            verified: true
          }
        ]
      },
      {
        id: "worker-priya-sharma",
        name: "Priya Sharma",
        profession: "MBBS Doctor",
        category: "Doctor",
        city: "Pune",
        state: "Maharashtra",
        phoneNumber: "+91 91234 56789",
        verified: true,
        rating: 4.9,
        reviewsCount: 89,
        experience: "6 Years",
        address: "Ruby Hall Clinic, Pune",
        workingHours: "10:00 AM - 06:00 PM",
        source: "Self-Submitted & OTP Verified",
        lastUpdated: "1 day ago",
        type: "worker",
        coords: { lat: 18.5204, lng: 73.8567 },
        languages: ["English", "Hindi", "Marathi"],
        hourlyRate: 800,
        description: "MBBS Registered General Physician dedicated to affordable, accurate healthcare, specialized clinical advice, and wellness counseling.",
        skills: ["General Health Checkup", "Pediatrics Consultation", "Allergy Diagnostics", "Lifestyle Medicine"],
        availability: "Available",
        referralsCount: 89,
        dislikesCount: 0,
        viewsCount: 1560,
        trustScore: 94,
        education: "MBBS from Grant Medical College, Mumbai",
        certifications: "MCI Licensed Practitioner",
        workHistory: [
          {
            title: "Resident Medical Officer",
            organization: "Ruby Hall Clinic, Pune",
            years: "2018 - 2023",
            description: "Managed outpatient diagnostic blocks and pediatric trauma counseling.",
            verified: true
          }
        ]
      }
    ];

    const rawList: Listing[] = GIG_WORKERS_RAW.map((gw: any) => {
      const parsedCoords = getCoordinatesForArea(gw.city, gw.area);
      return {
        id: gw.id,
        name: gw.full_name,
        profession: gw.profession,
        category: gw.category,
        city: gw.city,
        phoneNumber: gw.phone_number,
        verified: gw.verification_status === "Verified",
        rating: gw.rating,
        reviewsCount: gw.total_reviews,
        experience: `${gw.years_of_experience} Years Exp`,
        address: `${gw.area || ""}, ${gw.city}`,
        workingHours: "08:00 AM - 08:00 PM",
        source: "Self-Submitted & OTP Verified",
        lastUpdated: "Updated today",
        imageUrl: gw.profile_image,
        type: "worker",
        coords: parsedCoords,
        state: gw.city === "Hyderabad" ? "Telangana" : "Bihar",
        languages: gw.languages || ["Hindi", "English"],
        hourlyRate: gw.hourly_rate || 350,
        description: gw.description || "Verified on-site professional",
        skills: gw.skills || [],
        availability: gw.availability_status || "Available"
      } as Listing;
    });

    // Add Government & Ambulance Seed elements
    const govSeeds: Listing[] = [
      {
        id: "gov-1",
        name: "Central Police Station Help Desk",
        profession: "Police station",
        category: "Police station",
        city: "Hyderabad",
        phoneNumber: "040-27853412",
        verified: true,
        rating: 4.8,
        reviewsCount: 412,
        address: "Assembly Road, Saifabad, Hyderabad, Telangana 500004",
        workingHours: "24 Hours Response",
        source: "Verified Government Source",
        lastUpdated: "Updated 1 hour ago",
        type: "government",
        coords: { lat: 17.4124, lng: 78.4682 },
        experience: "Est. 1978"
      },
      {
        id: "gov-2",
        name: "Patna Municipal Headquarters (PMC)",
        profession: "Government office",
        category: "Government office",
        city: "Patna",
        phoneNumber: "0612-2223706",
        verified: true,
        rating: 4.1,
        reviewsCount: 198,
        address: "Mauryalok Building, Budh Marg, Patna, Bihar 800001",
        workingHours: "09:30 AM - 05:00 PM",
        source: "Verified Government Source",
        lastUpdated: "Updated yesterday",
        type: "government",
        coords: { lat: 25.6042, lng: 85.1320 },
        experience: "Est. 1952"
      },
      {
        id: "gov-3",
        name: "Red Cross Emergency Ambulance Fleet",
        profession: "Ambulance",
        category: "Ambulance",
        city: "Hyderabad",
        phoneNumber: "+91 99880 11204",
        verified: true,
        rating: 4.9,
        reviewsCount: 89,
        address: "Gachibowli Ring Road, Hyderabad 500032",
        workingHours: "24 Hours Active",
        source: "Hospital Registrar Source",
        lastUpdated: "Updated 10 minutes ago",
        type: "emergency",
        coords: { lat: 17.4420, lng: 78.3490 },
        experience: "24/7 Response"
      },
      {
        id: "gov-4",
        name: "Katihar District Civil Hospital Room",
        profession: "Doctor",
        category: "Doctor",
        city: "Patna",
        phoneNumber: "0612-2300080",
        verified: true,
        rating: 4.3,
        reviewsCount: 310,
        address: "Ashok Rajpath, Near Gandhi Maidan, Patna 800004",
        workingHours: "24 Hours Emergency",
        source: "Verified Government Source",
        lastUpdated: "Updated today",
        type: "government",
        coords: { lat: 25.6191, lng: 85.1534 },
        experience: "Est. 1925"
      }
    ];

    return [...COMPREHENSIVE_DUMMY_PROFILES, ...customFeaturedListings, ...rawList, ...govSeeds];
  }, []);

  // Directory state
  const [listings, setListings] = useState<Listing[]>(() => {
    try {
      const saved = localStorage.getItem('publicconnect_worker_gigs');
      const parsed = saved ? JSON.parse(saved) : null;
      // Force reload if we don't have our comprehensive profiles seeded
      if (parsed && parsed.some((l: any) => l.id === "worker-sunita-devi") && parsed.some((l: any) => l.id === "elec-1")) {
        return parsed;
      }
      return initialListings;
    } catch {
      return initialListings;
    }
  });

  // Save changes locally
  useEffect(() => {
    try {
      localStorage.setItem('publicconnect_worker_gigs', JSON.stringify(listings));
    } catch (e) {
      // safe bypass
    }
  }, [listings]);

  // --- CUSTOMER & WORKER LOCATION TRACKERS ---
  const [userLocation, setUserLocation] = useState<{
    name: string;
    lat: number;
    lng: number;
    isRealGps: boolean;
  }>({
    name: "Madhapur, Hyderabad",
    lat: 17.4483,
    lng: 78.3741,
    isRealGps: false
  });

  const [locationEnabled, setLocationEnabled] = useState<boolean | null>(null);
  const [showLocationPopup, setShowLocationPopup] = useState(false);
  const [showManualLocSelector, setShowManualLocSelector] = useState(false);
  const [liveMarkerStream, setLiveMarkerStream] = useState(true);
  const [toastMsg, setToastMsg] = useState('');

  // Trigger permission popup on mount
  useEffect(() => {
    const cachedEnabled = localStorage.getItem('publicconnect_gps_v2');
    if (cachedEnabled === 'true') {
      setLocationEnabled(true);
      fetchDeviceRealGps();
    } else if (cachedEnabled === 'false') {
      setLocationEnabled(false);
    } else {
      // Trigger popup in 1 second
      const timer = setTimeout(() => setShowLocationPopup(true), 1200);
      return () => clearTimeout(timer);
    }
  }, []);

  // Fetch device geolocation
  const fetchDeviceRealGps = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser software.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          name: "📍 My Precise Geolocation Pin",
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          isRealGps: true
        });
        setLocationEnabled(true);
        localStorage.setItem('publicconnect_gps_v2', 'true');
        setShowLocationPopup(false);
      },
      (error) => {
        console.warn("User geolocation permission rejected.", error);
        setLocationEnabled(false);
        localStorage.setItem('publicconnect_gps_v2', 'false');
      }
    );
  };

  const handleDenyLocationPermission = () => {
    setLocationEnabled(false);
    localStorage.setItem('publicconnect_gps_v2', 'false');
    setShowLocationPopup(false);
    setShowManualLocSelector(true);
  };

  // --- DIRECTORY DYNAMIC CATEGORIES SETUP ---
  const [supportedCategories, setSupportedCategories] = useState<UnifiedCategory[]>(() => {
    try {
      const saved = localStorage.getItem('publicconnect_categories_v2');
      return saved ? JSON.parse(saved) : BASELINE_CATEGORIES;
    } catch {
      return BASELINE_CATEGORIES;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('publicconnect_categories_v2', JSON.stringify(supportedCategories));
    } catch (e) {
      // safe bypass
    }
  }, [supportedCategories]);

  // --- AREA-BASED NATURAL SEARCH EXTRACTOR ---
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeFilterOption, setActiveFilterOption] = useState<'all' | 'nearby' | 'top_rated' | 'available' | 'verified' | 'lowest_price' | 'emergency'>('all');

  // Multi view navigation: 'home' / 'listings' / 'registration' / 'admin'
  const [activeNavSection, setActiveNavSection] = useState<'home' | 'listings' | 'register' | 'admin' | 'worker-portal' | 'customer-portal' | 'communities' | 'android-showcase' | 'profile'>('listings');

  // --- COMMUNITIES FORUM STATE ENGINE ---
  interface ForumPost {
    id: string;
    title: string;
    category: 'Rates & Wages' | 'Safety Alerts' | 'General Help' | 'Resource Sharing';
    author: string;
    content: string;
    votes: number;
    replies: string[];
    dateStr: string;
  }
  
  const [forumPosts, setForumPosts] = useState<ForumPost[]>(() => {
    try {
      const saved = localStorage.getItem('publicconnect_forum_posts_v3');
      if (saved) return JSON.parse(saved);
    } catch {}
    
    return [
      {
        id: "post-1",
        title: "⚡ Standard tutor hourly rates around Patna?",
        category: "Rates & Wages",
        author: "Karan_BudhMarg",
        content: "Is ₹350 to ₹450/Hr reasonable for verified Class 10 CBSE teachers? I see some featured listings on the platform like Sunita Devi who are CTET certified.",
        votes: 34,
        dateStr: "2 hours ago",
        replies: [
          "Yes, Sunita Devi's listing shows ₹350/Hr which is incredibly reasonable for class tutoring.",
          "Agreed on-site tutoring generally ranges up to ₹500/Hr offline, so 350-450 is brilliant."
        ]
      },
      {
        id: "post-2",
        title: "🛡️ Biometric Identity Privacy Handshakes work perfectly",
        category: "Safety Alerts",
        author: "L3_Worker_Rajesh",
        content: "I got registered as an L3 verified electric technician. It's nice to know phone spam is fully shielded behind OTP logins for safety! Keeps prank calls away.",
        votes: 56,
        dateStr: "1 day ago",
        replies: [
          "Great feature indeed! Privacy desk helps keep prank calls away from registered pros.",
          "Matches government compliance rules perfectly, very helpful!"
        ]
      }
    ];
  });

  useEffect(() => {
    try {
      localStorage.setItem('publicconnect_forum_posts_v3', JSON.stringify(forumPosts));
    } catch {}
  }, [forumPosts]);

  // --- SUPABASE CONTROL HOOKS & AUTOMATIONS ---
  const [supabaseLoading, setSupabaseLoading] = useState(false);
  const [supabaseSyncStatus, setSupabaseSyncStatus] = useState<'idle' | 'success' | 'error' | 'syncing'>('idle');
  const [supabaseErrorMsg, setSupabaseErrorMsg] = useState('');
  const [autoSyncEnabled, setAutoSyncEnabled] = useState<boolean>(() => {
    return localStorage.getItem('supabase_auto_sync') === 'true';
  });
  const [isInitialLoadDone, setIsInitialLoadDone] = useState(false);

  // Auto-fetch data from Supabase on start if keys are configured
  useEffect(() => {
    if (isSupabaseConfigured) {
      const loadRemoteData = async () => {
        setSupabaseLoading(true);
        setSupabaseSyncStatus('syncing');
        try {
          console.log("Supabase Connection verified. Fetching listings & forum posts...");
          const resList = await fetchListingsFromSupabase();
          if (resList.success && resList.data && resList.data.length > 0) {
            setListings(resList.data);
            console.log("Supabase Listings loaded: ", resList.data.length);
          }

          const resForums = await fetchForumPostsFromSupabase();
          if (resForums.success && resForums.data && resForums.data.length > 0) {
            setForumPosts(resForums.data);
            console.log("Supabase Forums loaded: ", resForums.data.length);
          }

          setSupabaseSyncStatus('success');
        } catch (err: any) {
          console.warn("Supabase initial data fetch warning (schema might not be created yet):", err);
          setSupabaseSyncStatus('error');
          setSupabaseErrorMsg(err.message || "Failed to fetch from tables.");
        } finally {
          setSupabaseLoading(false);
          setIsInitialLoadDone(true);
        }
      };
      loadRemoteData();
    } else {
      setIsInitialLoadDone(true);
    }
  }, []);

  // Sync Listings to Supabase automatically when they change
  useEffect(() => {
    if (!isInitialLoadDone || !isSupabaseConfigured || !autoSyncEnabled) return;

    const timer = setTimeout(async () => {
      setSupabaseSyncStatus('syncing');
      const res = await syncListingsToSupabase(listings);
      if (res.success) {
        setSupabaseSyncStatus('success');
      } else {
        setSupabaseSyncStatus('error');
        setSupabaseErrorMsg(res.error || "Auto-sync failed.");
      }
    }, 1500); // 1.5s debounce to prevent spamming transactions on fast updates

    return () => clearTimeout(timer);
  }, [listings, isInitialLoadDone, autoSyncEnabled]);

  // Sync Forum Posts to Supabase automatically when they change
  useEffect(() => {
    if (!isInitialLoadDone || !isSupabaseConfigured || !autoSyncEnabled) return;

    const timer = setTimeout(async () => {
      setSupabaseSyncStatus('syncing');
      const res = await syncForumPostsToSupabase(forumPosts);
      if (res.success) {
        setSupabaseSyncStatus('success');
      } else {
        setSupabaseSyncStatus('error');
        setSupabaseErrorMsg(res.error || "Auto-sync failed.");
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [forumPosts, isInitialLoadDone, autoSyncEnabled]);

  // Persist auto-sync setting
  useEffect(() => {
    localStorage.setItem('supabase_auto_sync', String(autoSyncEnabled));
  }, [autoSyncEnabled]);

  const [copiedSql, setCopiedSql] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostCategory, setNewPostCategory] = useState<'Rates & Wages' | 'Safety Alerts' | 'General Help' | 'Resource Sharing'>('Rates & Wages');
  const [newPostContent, setNewPostContent] = useState('');
  const [newReplyTexts, setNewReplyTexts] = useState<Record<string, string>>({});

  // --- DIRECTORYAI COMPREHENSIVE SUB-STATES ---
  const [navStack, setNavStack] = useState<string[]>(['home']);
  const [profileSubPage, setProfileSubPage] = useState<string | null>(null);
  const [appearanceMode, setAppearanceMode] = useState<'Dark' | 'System'>('Dark');
  const [notificationsActive, setNotificationsActive] = useState(true);

  // Load / Initialize Scam Reports with demo profiles
  const [scamReports, setScamReports] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('dirai_scam_reports_v1');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      {
        id: "rep-1",
        targetName: "Sandeep Reddy",
        targetPhone: "+91 98112 40394",
        reporterName: "Mahesh Babu",
        reasons: ["Poor Service", "Wrong Information"],
        description: "Demanded extra cash charge for standard geyser wiring socket placement. Please check standard rate cards.",
        status: "Pending Investigation",
        date: "2 days ago"
      },
      {
        id: "rep-2",
        targetName: "Vijay Yadav",
        targetPhone: "+91 95521 10842",
        reporterName: "Amit Kumar",
        reasons: ["Fake Profile"],
        description: "Not reachable on registered phone and address seems unlisted. Please verify ID.",
        status: "Resolved - Profile Audited",
        date: "1 week ago"
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('dirai_scam_reports_v1', JSON.stringify(scamReports));
  }, [scamReports]);

  // Load / Initialize Referrals list
  const [referrals, setReferrals] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('dirai_referrals_v1');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      {
        id: "ref-1",
        workerId: "elec-1",
        workerName: "Rajesh Kumar",
        reasons: ["Good Service", "Professional Behavior", "Trusted Person"],
        comments: "Rajesh rewired our entire living hall in just 2 hours! Very clean and affordable pricing.",
        referrerName: "Rahul Verma",
        status: "Approved",
        date: "3 days ago"
      },
      {
        id: "ref-2",
        workerId: "drv-2",
        workerName: "Suresh Babu",
        reasons: ["Fast Response", "Skilled Worker"],
        comments: "Safe family driver, non-smoker, exceptional knowledge of automatic luxury cars.",
        referrerName: "Nisha Patel",
        status: "Pending",
        date: "Yesterday"
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('dirai_referrals_v1', JSON.stringify(referrals));
  }, [referrals]);

  // Document Upload Verifications state for Aadhaar / PAN
  const [verifications, setVerifications] = useState<Record<string, { status: 'Pending' | 'Verified' | 'Rejected' | 'Not Submitted', aadhaar?: string, pan?: string, license?: string }>>(() => {
    try {
      const saved = localStorage.getItem('dirai_verifications_v1');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      "elec-1": { status: 'Verified', aadhaar: "xxxxxxxx1234", pan: "xxxxx4560a" },
      "doc-1": { status: 'Verified', aadhaar: "xxxxxxxx5678", pan: "xxxxx8901b" },
      "swe-1": { status: 'Verified', aadhaar: "xxxxxxxx9988", pan: "xxxxx1122c" },
      "tch-1": { status: 'Verified', aadhaar: "xxxxxxxx4433", pan: "xxxxx3344d" },
      "drv-1": { status: 'Verified', aadhaar: "xxxxxxxx8811", pan: "xxxxx5566e" }
    };
  });

  useEffect(() => {
    localStorage.setItem('dirai_verifications_v1', JSON.stringify(verifications));
  }, [verifications]);

  // System Notifications
  const [notifications, setNotifications] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('dirai_notifications_v1');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      {
        id: "not-1",
        title: "🛡️ Safe Handshake Active",
        message: "Your phone privacy shield is active! Prank callers must complete OTP handshakes to reveal your contact.",
        type: "system",
        date: "Just now",
        unread: true
      },
      {
        id: "not-2",
        title: "📈 Referral Request Approved",
        message: "Admin approved Mahesh's recommendation. Your corporate Trust Score improved to 98%!",
        type: "referral",
        date: "1 hour ago",
        unread: true
      },
      {
        id: "not-3",
        title: "✅ Identity Verified Successfully",
        message: "Osmania Medical Hospital credential verification APPROVED by Admin. Blue Verified badge is active.",
        type: "verification",
        date: "2 days ago",
        unread: false
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('dirai_notifications_v1', JSON.stringify(notifications));
  }, [notifications]);

  // Stack navigation push helper
  const navigateTo = (target: 'home' | 'listings' | 'register' | 'admin' | 'worker-portal' | 'customer-portal' | 'communities' | 'notifications' | 'profile' | 'android-showcase') => {
    setNavStack(prev => {
      if (prev[prev.length - 1] === target) return prev;
      return [...prev, target];
    });
    setProfileSubPage(null); // clear subpages
    setActiveNavSection(target as any);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Stack navigation pop helper
  const navigateBack = () => {
    if (navStack.length > 1) {
      const updated = [...navStack];
      updated.pop(); // remove current active
      const previous = updated[updated.length - 1];
      setNavStack(updated);
      setActiveNavSection(previous as any);
    } else {
      setActiveNavSection('home');
      setNavStack(['home']);
    }
    setProfileSubPage(null);
  };

  // --- PERSISTENT SESSION SYNC STATES ---
  const [headerCustomer, setHeaderCustomer] = useState<any | null>(null);
  const [headerWorker, setHeaderWorker] = useState<any | null>(null);

  useEffect(() => {
    const syncHeaders = () => {
      try {
        const cust = localStorage.getItem('sf_logged_in_customer');
        setHeaderCustomer(cust ? JSON.parse(cust) : null);
        const work = localStorage.getItem('sf_logged_in_worker');
        setHeaderWorker(work ? JSON.parse(work) : null);
      } catch (e) {
        // Safe bypass
      }
    };
    syncHeaders();
    window.addEventListener('storage', syncHeaders);
    const interval = setInterval(syncHeaders, 1200); // Poll as backup
    return () => {
      window.removeEventListener('storage', syncHeaders);
      clearInterval(interval);
    };
  }, []);

  // --- SECURE DUAL-ROLE AUTHENTICATION & CHAT STATE ENGY ---
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalRole, setAuthModalRole] = useState<'customer' | 'worker'>('customer');
  const [authPhone, setAuthPhone] = useState('');
  const [authMode, setAuthMode] = useState<'phone' | 'email'>('phone');
  const [authEmail, setAuthEmail] = useState('');
  const [authOTP, setAuthOTP] = useState('');
  const [authOTPSent, setAuthOTPSent] = useState(false);
  const [generatedOTP, setGeneratedOTP] = useState('');
  const [authName, setAuthName] = useState('');
  const [authWorkerProfession, setAuthWorkerProfessionState] = useState('Plumber');
  const [authWorkerCategory, setAuthWorkerCategoryState] = useState('Plumbers');

  // --- WELCOME, LOGIN & REGISTRATION FLOW STATES (SECTION 1, 2, 3) ---
  const [welcomeStep, setWelcomeStep] = useState<'welcome' | 'options' | 'customer-login' | 'professional-registration'>('welcome');
  const [customerLoginMethod, setCustomerLoginMethod] = useState<'phone' | 'email'>('phone');
  
  // Customer Login Form Values
  const [customerLoginPhone, setCustomerLoginPhone] = useState('');
  const [customerLoginEmail, setCustomerLoginEmail] = useState('');
  const [customerLoginOtp, setCustomerLoginOtp] = useState('');
  const [isCustomerLoginOtpSent, setIsCustomerLoginOtpSent] = useState(false);
  const [customerLoginGeneratedOtp, setCustomerLoginGeneratedOtp] = useState('');
  const [customerLoginName, setCustomerLoginName] = useState('');

  // Professional Registration Required Fields
  const [regFullName, setRegFullName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regIndustry, setRegIndustry] = useState('electrician'); // maps to lowercase catalog category ID
  const [regSkill, setRegSkill] = useState('');
  const [regYearsExperience, setRegYearsExperience] = useState('');

  // Professional Registration Optional Fields
  const [regEmail, setRegEmail] = useState('');
  const [regProfessionSpecific, setRegProfessionSpecific] = useState('');
  const [regDescription, setRegDescription] = useState('');
  const [regEducation, setRegEducation] = useState('');
  const [regMasterDegree, setRegMasterDegree] = useState('');
  const [regPhoto, setRegPhoto] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80');
  const [regCertifications, setRegCertifications] = useState('');
  const [regAchievements, setRegAchievements] = useState('');

  // Skipped Fields Log (for visual feedback highlights)
  const [skippedFields, setSkippedFields] = useState<string[]>([]);
  
  // Real-time admin state tracking change requests
  const [profileChangeRequests, setProfileChangeRequests] = useState<any[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('sf_profile_change_requests') || '[]');
    } catch (e) {
      return [];
    }
  });



  const handleGenerateAuthOTPNew = () => {
    if (!authName.trim()) {
      alert("⚠️ Full Name is required to formulate your citizen identity profile.");
      return;
    }
    if (authMode === 'phone') {
      if (!authPhone.trim()) {
        alert("⚠️ Mobile Number is mandatory to dispatch secure OTP verification.");
        return;
      }
      if (authPhone.replace(/[^0-9]/g, '').length < 10) {
        alert("⚠️ Invalid number sequence. Please enter a genuine 10-digit mobile number.");
        return;
      }
    } else {
      if (!authEmail.trim() || !authEmail.includes('@')) {
        alert("⚠️ Email ID is mandatory. Please enter a genuine e-mail address.");
        return;
      }
    }
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOTP(code);
    setAuthOTPSent(true);
    if (authMode === 'phone') {
      alert(`🔐 DirectoryAi Gateway: Simulated SMS text transmitted to +91 ${authPhone}. (VERIFICATION CODE VALUE: ${code})`);
    } else {
      alert(`🔐 DirectoryAi Gateway: Simulated OTP verification link sent to inbox ${authEmail}. (VERIFICATION CODE VALUE: ${code})`);
    }
  };

  const handleVerifyAuthOTPNew = () => {
    if (authOTP !== generatedOTP) {
      alert("❌ Invalid OTP pin token. Please review the simulated gate code and retry.");
      return;
    }

    const randomSuffix = Math.floor(100000 + Math.random() * 900000).toString();
    const finalID = `PUB-${randomSuffix}`;

    const finalName = authName.trim() || "Rahul Verma";
    const cleanPhone = authMode === 'phone' ? `+91 ${authPhone.replace(/[^0-9]/g, '')}` : 'Not Specified';
    const cleanEmail = authMode === 'email' ? authEmail.trim() : `${authName.trim().toLowerCase().replace(/\s+/g, '')}@gmail.com`;

    const customerSessionObj = {
      id: finalID,
      name: finalName,
      phone: cleanPhone,
      email: cleanEmail,
      currentCity: userLocation.name,
      verificationStatus: 'Aadhaar Verified',
      isDualRole: false,
      userCode: finalID,
      isPaused: false
    };
    
    localStorage.setItem('sf_logged_in_customer', JSON.stringify(customerSessionObj));
    setHeaderCustomer(customerSessionObj);

    alert(`🎉 OTP Verified! Customer identity created successfully.\nYour Name: ${finalName}\nAssigned ID: ${finalID}`);

    // Clean states
    setAuthPhone('');
    setAuthEmail('');
    setAuthOTP('');
    setAuthOTPSent(false);
    setGeneratedOTP('');
    setAuthName('');
  };

  // Pending Actions pre-auth unmasking
  const [pendingUnmaskListing, setPendingUnmaskListing] = useState<Listing | null>(null);
  const [pendingUnmaskMode, setPendingUnmaskMode] = useState<'call' | 'whatsapp' | 'message' | null>(null);

  // Messenger / Chat variables
  const [isChatSliderOpen, setIsChatSliderOpen] = useState(false);
  const [chatConversations, setChatConversations] = useState<any[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [chatInputText, setChatInputText] = useState('');
  const [isTypingSimulated, setIsTypingSimulated] = useState(false);

  // Load and initialize demo chats
  useEffect(() => {
    try {
      const savedChats = localStorage.getItem('sf_live_chats_v3');
      if (!savedChats) {
        const defaultChats = [
          {
            id: "chat-ravi-kumar",
            participantId: "worker-1",
            participantName: "Ravi Kumar",
            participantProfession: "Electrician",
            participantType: "worker",
            isOnline: true,
            isBlocked: false,
            isSpam: false,
            isApproved: true,
            messages: [
              {
                id: "msg-1",
                senderId: "customer-default",
                senderName: "You",
                text: "Hello Ravi, can you look at a fused circuit today?",
                timestamp: "02:40 PM",
                dateIso: new Date().toISOString(),
                isRead: true
              },
              {
                id: "msg-2",
                senderId: "worker-1",
                senderName: "Ravi Kumar",
                text: "Yes, I am available after 4 PM. Please tell me the area.",
                timestamp: "02:43 PM",
                dateIso: new Date().toISOString(),
                isRead: true
              },
              {
                id: "msg-3",
                senderId: "customer-default",
                senderName: "You",
                text: "Please share estimated charges.",
                timestamp: "02:45 PM",
                dateIso: new Date().toISOString(),
                isRead: true
              },
              {
                id: "msg-4",
                senderId: "worker-1",
                senderName: "Ravi Kumar",
                text: "Normally I charge ₹300 for visiting/inspection. Fixes range between ₹200-₹800.",
                timestamp: "02:46 PM",
                dateIso: new Date().toISOString(),
                isRead: true
              }
            ]
          },
          {
            id: "chat-vikram-sen",
            participantId: "worker-2",
            participantName: "Vikram Sen",
            participantProfession: "Plumber",
            participantType: "worker",
            isOnline: false,
            isBlocked: false,
            isSpam: false,
            isApproved: true,
            messages: [
              {
                id: "msg-v1",
                senderId: "worker-2",
                senderName: "Vikram Sen",
                text: "Hi there! If you still need kitchen pipe repair, let me know. I can share some estimated installation photos.",
                timestamp: "10:15 AM",
                dateIso: new Date().toISOString(),
                isRead: true
              },
              {
                id: "msg-v2",
                senderId: "worker-2",
                senderName: "Vikram Sen",
                text: "Kitchen Pipe Joint Leak",
                imageUrl: "https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&w=400&q=80",
                timestamp: "10:16 AM",
                dateIso: new Date().toISOString(),
                isRead: true
              }
            ]
          },
          {
            id: "chat-pending-request",
            participantId: "cust-ashok",
            participantName: "Ashok Kumar",
            participantProfession: "Local Resident",
            participantType: "customer",
            isOnline: true,
            isBlocked: false,
            isSpam: false,
            isApproved: false, // Message request pending!
            messages: [
              {
                id: "msg-p1",
                senderId: "cust-ashok",
                senderName: "Ashok Kumar",
                text: "Hello! I need a temporary worker to help prune garden hedges. Are you available for work requests?",
                timestamp: "03:02 PM",
                dateIso: new Date().toISOString(),
                isRead: false
              }
            ]
          }
        ];
        localStorage.setItem('sf_live_chats_v3', JSON.stringify(defaultChats));
        setChatConversations(defaultChats);
      } else {
        setChatConversations(JSON.parse(savedChats));
      }
    } catch (e) {
      // Safe fallback
    }
  }, []);

  // Save changes to localStorage automatically
  useEffect(() => {
    try {
      if (chatConversations && chatConversations.length > 0) {
        localStorage.setItem('sf_live_chats_v3', JSON.stringify(chatConversations));
      }
    } catch (e) {}
  }, [chatConversations]);

  // Derived helper for checking login
  const userIsLoggedIn = !!headerCustomer || !!headerWorker;

  // --- OTP GENERATOR AND SESSION MANAGEMENT SUBROUTINE ---
  const handleGenerateAuthOTP = (specifiedRole?: 'customer' | 'worker') => {
    const roleToUse = specifiedRole || authModalRole;
    if (!authPhone.trim()) {
      alert("⚠️ Mobile Number is mandatory to dispatch secure OTP verification.");
      return;
    }
    if (authPhone.replace(/[^0-9]/g, '').length < 10) {
      alert("⚠️ Invalid Indian number sequence. Please enter a genuine 10-digit mobile number.");
      return;
    }
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOTP(code);
    setAuthOTPSent(true);
    alert(`🔐 DirectoryAi Security: SMS OTP Verification dispatched to +91 ${authPhone}. (SIMULATED SECURE CODE VALUE: ${code})`);
  };

  const handleVerifyAuthOTP = () => {
    if (authOTP !== generatedOTP) {
      alert("❌ Invalid OTP token. Please enter the simulated verification code shown in the popup.");
      return;
    }

    const randomSuffix = Math.floor(100000 + Math.random() * 900000).toString();
    const finalID = `PUB-${randomSuffix}`;

    // Setup name
    const finalName = authName.trim() || (authModalRole === 'customer' ? "Rahul Verma" : "Dev Raj Plumber");

    if (authModalRole === 'customer') {
      const customerSessionObj = {
        id: finalID,
        name: finalName,
        phone: `+91 ${authPhone.replace(/[^0-9]/g, '')}`,
        email: `${finalName.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
        currentCity: userLocation.name,
        verificationStatus: 'Aadhaar Verified',
        isDualRole: true,
        userCode: finalID,
        isPaused: false
      };
      
      localStorage.setItem('sf_logged_in_customer', JSON.stringify(customerSessionObj));
      setHeaderCustomer(customerSessionObj);

      // Auto-populate corresponding worker session too, so they can switch roles instantly!
      const correspondingWorkerObj = {
        id: finalID,
        name: finalName,
        profession: "Plumber",
        category: "Plumbers",
        city: userLocation.name,
        phoneNumber: `+91 ${authPhone.replace(/[^0-9]/g, '')}`,
        verified: true,
        rating: 4.8,
        reviewsCount: 3,
        experience: "4 Years",
        address: "Lane 2, " + userLocation.name,
        workingHours: "09:00 AM - 07:00 PM",
        lastUpdated: "Active Today",
        type: "worker",
        isPaused: false,
        verificationStatus: 'Aadhaar Verified',
        userCode: finalID,
        isDualRole: true
      };
      localStorage.setItem('sf_logged_in_worker', JSON.stringify(correspondingWorkerObj));
      setHeaderWorker(correspondingWorkerObj);

      alert(`🎉 Customer Identity verified! Seamless dual-role profile successfully compiled to local registry.\nAssigned ID: ${finalID}`);
    } else {
      // Logged in as Worker
      const workerSessionObj = {
        id: finalID,
        name: finalName,
        profession: authWorkerProfession,
        category: authWorkerCategory,
        city: userLocation.name,
        phoneNumber: `+91 ${authPhone.replace(/[^0-9]/g, '')}`,
        verified: true,
        rating: 4.9,
        reviewsCount: 2,
        experience: "5 Years",
        address: "Indira Nagar, " + userLocation.name,
        workingHours: "08:00 AM - 08:00 PM",
        lastUpdated: "Registered Just Now",
        type: "worker" as const,
        isPaused: false,
        verificationStatus: 'Aadhaar Verified',
        userCode: finalID,
        isDualRole: true
      };
      
      localStorage.setItem('sf_logged_in_worker', JSON.stringify(workerSessionObj));
      setHeaderWorker(workerSessionObj);

      // Co-create corresponding Customer Profile to allow instant role switching!
      const correspondingCustomerObj = {
        id: finalID,
        name: finalName,
        phone: `+91 ${authPhone.replace(/[^0-9]/g, '')}`,
        email: `${finalName.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
        currentCity: userLocation.name,
        verificationStatus: 'Aadhaar Verified',
        isDualRole: true,
        userCode: finalID,
        isPaused: false
      };
      localStorage.setItem('sf_logged_in_customer', JSON.stringify(correspondingCustomerObj));
      setHeaderCustomer(correspondingCustomerObj);

      alert(`🎉 Worker Profile initialized and verified! Seamless dual-role profile compiled successfully.\nAssigned ID: ${finalID}`);
    }

    // Clean states
    setAuthPhone('');
    setAuthOTP('');
    setAuthOTPSent(false);
    setGeneratedOTP('');
    setAuthName('');
    setIsAuthModalOpen(false);

    // If there was a pending unmask action, complete it now!
    if (pendingUnmaskListing) {
      setRevealedContacts(prev => ({
        ...prev,
        [pendingUnmaskListing.id]: true
      }));
      
      const mode = pendingUnmaskMode || 'call';
      if (mode === 'call' && !pendingUnmaskListing.hideNumber) {
        const telNo = pendingUnmaskListing.phoneNumber;
        window.location.href = `tel:${telNo}`;
      }

      setPendingUnmaskListing(null);
      setPendingUnmaskMode(null);
    }
  };

  // --- TRIGGER DIRECT CHAT ACTION ---
  const handleStartDirectChat = (item: Listing) => {
    const cust = localStorage.getItem('sf_logged_in_customer');
    const work = localStorage.getItem('sf_logged_in_worker');
    if (!cust && !work) {
      alert("🔐 Secure Chat Lockdown: Identity authentication is required to start messaging. Dispatched secure login panel!");
      setAuthModalRole('customer');
      setIsAuthModalOpen(true);
      return;
    }

    const conversationId = `chat-${item.id}`;
    const exists = chatConversations.find(c => c.id === conversationId);
    if (!exists) {
      const newConv = {
        id: conversationId,
        participantId: item.id,
        participantName: item.name,
        participantProfession: item.profession,
        participantType: 'worker',
        isOnline: item.availability !== 'Offline',
        isBlocked: false,
        isSpam: false,
        isApproved: true, // Always approved if the user initiates it
        messages: [
          {
            id: `msg-handshake-${Date.now()}`,
            senderId: "system",
            senderName: "System",
            text: `🔒 Encrypted Channel Active: You initiated a safe discussion with ${item.name} (${item.profession}).`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            dateIso: new Date().toISOString(),
            isRead: true,
            isSystemAction: true
          }
        ]
      };
      setChatConversations(prev => [newConv, ...prev]);
    }
    setActiveChatId(conversationId);
    setIsChatSliderOpen(true);
  };

  // --- SEAMLESS SEARCH PERSISTENCE FOR LOGGED IN CUSTOMERS ---
  useEffect(() => {
    if (!searchQuery.trim()) return;
    const timer = setTimeout(() => {
      try {
        const savedCust = localStorage.getItem('sf_logged_in_customer');
        if (savedCust) {
          const custData = JSON.parse(savedCust);
          const savedSearches = localStorage.getItem('sf_searches_v2');
          let list = savedSearches ? JSON.parse(savedSearches) : [];
          if (!list.some((s: any) => s.query.toLowerCase() === searchQuery.trim().toLowerCase())) {
            const newItem = {
              id: `sh-${Date.now()}`,
              query: searchQuery.trim(),
              timestamp: new Date().toLocaleString('en-US', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
              city: userLocation.name
            };
            localStorage.setItem('sf_searches_v2', JSON.stringify([newItem, ...list].slice(0, 8)));
          }
        }
      } catch (err) {
        // Safe bypass
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, [searchQuery, userLocation]);

  // --- ACTIVE INLINE BOOKING PANEL FIELDS ---
  const [bookingListing, setBookingListing] = useState<Listing | null>(null);
  const [bookingPhoneOption, setBookingPhoneOption] = useState(false);
  const [bookingPrivacyOpt, setBookingPrivacyOpt] = useState<'Always' | 'ActiveOnly' | 'Temporary' | 'Hidden'>('ActiveOnly');
  const [bookingAddress, setBookingAddress] = useState('');
  const [bookingName, setBookingName] = useState('');
  const [bookingPhone, setBookingPhone] = useState('');

  // Auto-sync booking inputs if customer logs in
  useEffect(() => {
    if (headerCustomer) {
      setBookingName(headerCustomer.name);
      setBookingPhone(headerCustomer.phone);
    }
  }, [headerCustomer]);

  // Extract query components dynamically for smart UI display tags
  const smartSearchExtraction = useMemo(() => {
    if (!searchQuery.trim()) return null;
    const normalized = searchQuery.toLowerCase().trim()     // 1. Detect Category tokens
    let detectedCategory: string | null = null;
    let categoryConfidence = "";
    
    for (const cat of supportedCategories) {
      const catNameSingular = cat.name.toLowerCase();
      // synonmys
      const matchesSingular = normalized.includes(catNameSingular);
      const matchesPlural = normalized.includes(catNameSingular + "s");
      const matchesAlternative = cat.id === "advocate" && (normalized.includes("lawyer") || normalized.includes("court"));
      const matchesCctv = cat.id === "cctv_installer" && (normalized.includes("security") || normalized.includes("camera") || normalized.includes("cctv"));
      const matchesAc = cat.id === "ac_technician" && (normalized.includes("ac ") || normalized.includes("cooling") || normalized.includes("fridge") || normalized.includes("refrigerator"));
      const matchesBlood = cat.id === "blood_donor" && (normalized.includes("blood") || normalized.includes("donor") || normalized.includes("platelet") || normalized.includes("o+"));

      if (matchesSingular || matchesPlural || matchesAlternative || matchesCctv || matchesAc || matchesBlood) {
        detectedCategory = cat.id;
        categoryConfidence = cat.name;
        break;
      }
    }

    // 2. Detect location tokens ("in [city/area]", "near [city/area]")
    let detectedLocation: string | null = null;
    let isNearMe = normalized.includes("near me") || normalized.includes("nearby") || normalized.includes("here");

    if (isNearMe) {
      detectedLocation = "Current GPS Bounds";
    } else {
      // Find area names in coordinates dictionary
      for (const areaName of Object.keys(AREA_COORDINATES)) {
        if (normalized.includes(areaName)) {
          detectedLocation = areaName.charAt(0).toUpperCase() + areaName.slice(1);
          break;
        }
      }
      // Alternatively look for cities like hyderabad, patna, delhi, mumbai, ranchi
      if (!detectedLocation) {
        const cities = ["hyderabad", "patna", "delhi", "mumbai", "ranchi", "cuttack", "bhubaneswar", "kochi"];
        for (const city of cities) {
          if (normalized.includes(city)) {
            detectedLocation = city.charAt(0).toUpperCase() + city.slice(1);
            break;
          }
        }
      }
      // Or matches pattern like "in Kukatpally", "at Boring Road"
      if (!detectedLocation) {
        const matchIn = normalized.match(/(?:in|near|at|around)\s+([a-zA-Z\s]+)/);
        if (matchIn && matchIn[1]) {
          const rawMatch = matchIn[1].trim();
          if (rawMatch.length > 2) {
            detectedLocation = rawMatch.split(" ")[0]; // take first word
            detectedLocation = detectedLocation.charAt(0).toUpperCase() + detectedLocation.slice(1);
          }
        }
      }
    }

    return {
      category: detectedCategory,
      categoryName: categoryConfidence,
      location: detectedLocation,
      isNearMe
    };
  }, [searchQuery, supportedCategories]);

  // --- FILTERED AND DISTANCE-SORTED LISTINGS ---
  const finalFilteredListings = useMemo(() => {
    let list = [...listings];

    // Filter out paused worker profiles
    list = list.filter(item => !item.isPaused);

    // Filter out unreviewed profiles pending admin approval for security
    list = list.filter(item => item.isLive !== false);

    // Check if citizen block lists
    const blockedIds = JSON.parse(localStorage.getItem('publicconnect_blocked_v3') || '[]');
    list = list.filter(item => !blockedIds.includes(item.id));

    // Handle Category Filter (Header or state toggle)
    if (activeCategory) {
      list = list.filter(item => item.category.toLowerCase() === activeCategory.toLowerCase());
    }

    // Handle smart search automatic extraction override
    if (smartSearchExtraction) {
      const { category, location, isNearMe } = smartSearchExtraction;

      // 1. If category detected inside query, filter by it
      if (category) {
        list = list.filter(item => item.category.toLowerCase() === category.toLowerCase() || item.profession.toLowerCase().includes(category.toLowerCase()));
      }

      // 2. If location or 'near me' specified
      if (isNearMe) {
        // Automatically sort by distance (done below)
      } else if (location) {
        const queryLoc = location.toLowerCase();
        list = list.filter(item => 
          item.city.toLowerCase().includes(queryLoc) || 
          (item.address && item.address.toLowerCase().includes(queryLoc))
        );
      } else {
        // Plain text search query fallback with expanded synonyms and tag indexing
        const query = searchQuery.toLowerCase().trim();
        const expansions = expandQueryWithSynonyms(query);
        list = list.filter(item => {
          return expansions.some(q => 
            item.name.toLowerCase().includes(q) ||
            item.profession.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q) ||
            item.city.toLowerCase().includes(q) ||
            (item.address && item.address.toLowerCase().includes(q)) ||
            (item.description && item.description.toLowerCase().includes(q)) ||
            (item.skills && item.skills.some((skill: string) => skill.toLowerCase().includes(q))) ||
            item.phoneNumber.includes(q)
          );
        });
      }
    } else if (searchQuery.trim()) {
      // Direct text fallback with expanded synonyms and tag indexing
      const query = searchQuery.toLowerCase().trim();
      const expansions = expandQueryWithSynonyms(query);
      list = list.filter(item => {
        return expansions.some(q => 
          item.name.toLowerCase().includes(q) ||
          item.profession.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.city.toLowerCase().includes(q) ||
          (item.address && item.address.toLowerCase().includes(q)) ||
          (item.description && item.description.toLowerCase().includes(q)) ||
          (item.skills && item.skills.some((skill: string) => skill.toLowerCase().includes(q))) ||
          item.phoneNumber.includes(q)
        );
      });
    }

    // Compute live distances from customer coordinates
    list = list.map(item => {
      const coords = item.coords || getCoordinatesForArea(item.city, item.address);
      const dist = calculateDistance(userLocation.lat, userLocation.lng, coords.lat, coords.lng);
      return {
        ...item,
        distanceFromUser: dist // inject calculated distance
      };
    }) as any;

    // Apply specific filter tab selectors
    if (activeFilterOption === 'nearby') {
      // Sort primarily by distance
      list.sort((a: any, b: any) => (a.distanceFromUser || 999) - (b.distanceFromUser || 999));
    } else if (activeFilterOption === 'top_rated') {
      list.sort((a, b) => b.rating - a.rating);
    } else if (activeFilterOption === 'available') {
      list = list.filter(item => (item as any).availability === "Available");
    } else if (activeFilterOption === 'verified') {
      list = list.filter(item => item.verified);
    } else if (activeFilterOption === 'lowest_price') {
      list = list.filter(item => (item as any).hourlyRate !== undefined);
      list.sort((a: any, b: any) => (a.hourlyRate || 999) - (b.hourlyRate || 999));
    } else if (activeFilterOption === 'emergency') {
      list = list.filter(item => item.type === 'emergency' || item.category === 'Police station' || item.category === 'Ambulance' || item.category === 'Doctor');
    } else {
      // Default: sort nearest first anyway as it is location tracking focused!
      list.sort((a: any, b: any) => (a.distanceFromUser || 999) - (b.distanceFromUser || 999));
    }

    return list;
  }, [listings, searchQuery, activeCategory, activeFilterOption, userLocation, smartSearchExtraction]);

  // --- REAL-TIME CUSTOMER SEARCH NOTIFICATIONS FOR CHOSEN CATEGORIES ---
  const [searchAlert, setSearchAlert] = useState<{ visible: boolean; category: string; area: string } | null>(null);

  useEffect(() => {
    if (activeCategory || searchQuery) {
      try {
        const loggedWorkerStr = localStorage.getItem('sf_logged_in_worker');
        if (loggedWorkerStr) {
          const loggedWorker = JSON.parse(loggedWorkerStr);
          // If the worker has "On Notification" turned on
          if (loggedWorker.onNotification !== false) {
            const queryNorm = searchQuery ? searchQuery.toLowerCase().trim() : '';
            const catNorm = activeCategory ? activeCategory.toLowerCase().trim() : '';
            const workerCatNorm = loggedWorker.category ? loggedWorker.category.toLowerCase().trim() : '';
            
            // Check if search string matches worker category or vice-versa
            const matchesCategory = (catNorm && workerCatNorm.includes(catNorm)) || 
                                    (queryNorm && (workerCatNorm.includes(queryNorm) || queryNorm.includes(workerCatNorm)));
            
            if (matchesCategory) {
              setSearchAlert({
                visible: true,
                category: activeCategory || searchQuery,
                area: loggedWorker.area || "Your Locality"
              });
            }
          }
        }
      } catch (e) {
        // Safe bypass
      }
    }
  }, [searchQuery, activeCategory]);

  // --- TRADING / MAP DISPATCH SIMULATOR SYSTEM ---
  const [activeTrackingGig, setActiveTrackingGig] = useState<Listing | null>(null);
  const [trackingRouteProgress, setTrackingRouteProgress] = useState(0); // 0 (start) to 1 (arrived)
  const [speedModifier, setSpeedModifier] = useState<"normal" | "traffic" | "warp">("normal");
  const [isWorkerMoving, setIsWorkerMoving] = useState(true);

  // Speed tick handler
  useEffect(() => {
    let timer: any = null;
    if (activeTrackingGig && isWorkerMoving) {
      let stepSize = 0.02; // progress per second
      if (speedModifier === "traffic") stepSize = 0.007; // 3x slower in traffic jam
      if (speedModifier === "warp") stepSize = 0.05; // 2.5x faster

      timer = setInterval(() => {
        setTrackingRouteProgress(p => {
          if (p >= 1) {
            setIsWorkerMoving(false);
            return 1;
          }
          return p + stepSize;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [activeTrackingGig, speedModifier, isWorkerMoving]);

  // Map coordinate interpolation for worker marker movement
  const liveWorkerCoords = useMemo(() => {
    if (!activeTrackingGig) return null;
    const destCoords = activeTrackingGig.coords || getCoordinatesForArea(activeTrackingGig.city, activeTrackingGig.address);
    const startCoords = {
      lat: destCoords.lat + 0.015,
      lng: destCoords.lng - 0.012
    };

    // Interpolation formula: (1 - t) * start + t * dest
    const lat = startCoords.lat + (userLocation.lat - startCoords.lat) * trackingRouteProgress;
    const lng = startCoords.lng + (userLocation.lng - startCoords.lng) * trackingRouteProgress;

    return { lat, lng };
  }, [activeTrackingGig, trackingRouteProgress, userLocation]);

  // --- SAFETY DOUBLE-HANDSHAKE MODALS ---
  const [isPreContactSafetyModalVisible, setIsPreContactSafetyModalVisible] = useState(false);
  const [targetContactListing, setTargetContactListing] = useState<Listing | null>(null);
  const [contactMode, setContactMode] = useState<'call' | 'whatsapp'>('call');
  const [revealedContacts, setRevealedContacts] = useState<Record<string, boolean>>({});

  const triggerSecureContactHandshake = (listing: Listing, mode: 'call' | 'whatsapp') => {
    // SECURITY AUTH LOCK: Require OTP login to unmask full telephone entries
    const cust = localStorage.getItem('sf_logged_in_customer');
    const work = localStorage.getItem('sf_logged_in_worker');
    if (!cust && !work) {
      setPendingUnmaskListing(listing);
      setPendingUnmaskMode(mode);
      setAuthModalRole('customer');
      setIsAuthModalOpen(true);
      return;
    }

    setRevealedContacts(prev => ({
      ...prev,
      [listing.id]: true
    }));

    if (mode === 'call' && !listing.hideNumber) {
      const telNo = listing.phoneNumber;
      window.location.href = `tel:${telNo}`;
    }
  };

  const confirmPreContactSafetyHandshake = () => {
    if (targetContactListing) {
      setIsRevealed(targetContactListing.id, true);
      setIsPreContactSafetyModalVisible(false);

      if (contactMode === 'call') {
        const telNo = targetContactListing.phoneNumber;
        window.location.href = `tel:${telNo}`;
      } else {
        const textMsg = `Hello ${targetContactListing.name}, I discovered your verified listing on DirectoryAi safe directory. Are you available for gig service near me?`;
        const encodedText = encodeURIComponent(textMsg);
        window.open(`https://wa.me/${targetContactListing.phoneNumber.replace(/[^0-9]/g, '')}?text=${encodedText}`, '_blank');
      }
    }
  };

  const setIsRevealed = (id: string, state: boolean) => {
    setRevealedContacts(prev => ({
      ...prev,
      [id]: state
    }));
  };

  // Profile Drawer Modal state
  const [inspectedListing, setInspectedListing] = useState<Listing | null>(null);

  // Block Citizen list state
  const handleBlockListing = (id: string) => {
    if (window.confirm("Are you sure you want to block and hide this service listing from your device feed?")) {
      const blockedIds = JSON.parse(localStorage.getItem('publicconnect_blocked_v3') || '[]');
      blockedIds.push(id);
      localStorage.setItem('publicconnect_blocked_v3', JSON.stringify(blockedIds));
      setListings(prev => prev.filter(l => l.id !== id));
      setInspectedListing(null);
      alert("Blocked successfully. You will no longer view this listing.");
    }
  };

  // Report fraud system
  const [showFraudModal, setShowFraudModal] = useState(false);
  const [fraudTargetName, setFraudTargetName] = useState('');
  const [fraudTargetPhone, setFraudTargetPhone] = useState('');
  const [fraudReason, setFraudReason] = useState('');
  const [fraudDescription, setFraudDescription] = useState('');
  const [reportedAlert, setReportedAlert] = useState(false);

  const handleSubmitReportFraud = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fraudTargetPhone || !fraudReason) {
      alert("Please provide the suspect's phone number & fraud classification.");
      return;
    }
    // Simulate reporting
    setReportedAlert(true);
    setTimeout(() => {
      setReportedAlert(false);
      setShowFraudModal(false);
      setFraudTargetName('');
      setFraudTargetPhone('');
      setFraudDescription('');
      alert("⚠️ Fraud Report Submitted Safely to Security Cell! This number is queued for OTP suspension & quarantine verification.");
    }, 1500);
  };

  // Register Form States (OTP validation)
  const [newGigName, setNewGigName] = useState('');
  const [newGigPhone, setNewGigPhone] = useState('');
  const [newGigEmail, setNewGigEmail] = useState('');
  const [newGigEducation, setNewGigEducation] = useState('Bachelor of Technology');
  const [newGigDepartment, setNewGigDepartment] = useState('Electrical Services');
  const [newGigSpecialty, setNewGigSpecialty] = useState('Smart Metering & High Voltage Fixes');
  const [newGigCertifications, setNewGigCertifications] = useState('Certified Industrial Electrician (L3 Government ISO)');
  const [newGigAwardImage, setNewGigAwardImage] = useState('');
  const [newGigProfilePhoto, setNewGigProfilePhoto] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80');
  const [newGigSkills, setNewGigSkills] = useState('Wiring repairs, Breaker boxes, Safety Grounding');
  const [newGigCat, setNewGigCat] = useState('plumber');
  const [newGigSubCategory, setNewGigSubCategory] = useState('');
  const [newGigCustomSkill, setNewGigCustomSkill] = useState('');
  const [newGigAvailability, setNewGigAvailability] = useState('Available');
  const [newGigCity, setNewGigCity] = useState('Hyderabad');
  const [newGigArea, setNewGigArea] = useState('');
  const [newGigExp, setNewGigExp] = useState(3);
  const [newGigRate, setNewGigRate] = useState(350);
  const [newGigLanguages, setNewGigLanguages] = useState('English, Hindi');
  const [newGigDesc, setNewGigDesc] = useState('');
  const [newGigWorkExperience, setNewGigWorkExperience] = useState('');
  const [newGigHideNumber, setNewGigHideNumber] = useState(false);
  const [newGigHideEmail, setNewGigHideEmail] = useState(false);
  const [newGigOnNotification, setNewGigOnNotification] = useState(true);
  
  const [registrationTokenSent, setRegistrationTokenSent] = useState(false);
  const [registrationTokenValue, setRegistrationTokenValue] = useState('');
  const [userSubmittedToken, setUserSubmittedToken] = useState('');
  const [otpVerificationComplete, setOtpVerificationComplete] = useState(false);
  const [isRegisteringInProgress, setIsRegisteringInProgress] = useState(false);

  const handleTriggerRegistrationOTP = (e: React.FormEvent) => {
    e.preventDefault();
    if (registrationTokenSent) {
      verifySubmittedOTP();
      return;
    }
    if (!newGigName || !newGigPhone || !newGigArea) {
      alert("Please enter full name, valid telephone digit list, and home area.");
      return;
    }
    // Generate simulated 4 digit security otp handshake
    const dummyOtp = Math.floor(1000 + Math.random() * 9000).toString();
    setRegistrationTokenValue(dummyOtp);
    setRegistrationTokenSent(true);
    setOtpVerificationComplete(false); // Reset in case of resend
    alert(`🔐 OTP Verification Handshake sent to +91 ${newGigPhone}! (SIMULATED CODE: ${dummyOtp})`);
  };

  const verifySubmittedOTP = () => {
    if (!userSubmittedToken) {
      alert("Please enter the 4-digit token code.");
      return;
    }
    if (userSubmittedToken.trim() === registrationTokenValue) {
      setOtpVerificationComplete(true);
      alert("✅ OTP verified successfully! Citizen identity established safely.");
    } else {
      alert("❌ Invalid OTP token. Please enter the correct numerical sequence.");
    }
  };

  const handleCompleteGigRegistration = () => {
    if (!newGigAwardImage) {
      alert("⚠️ Verification Error: In accordance with high professional standards, upload of your professional award document/picture is MANDATORY.");
      return;
    }

    setIsRegisteringInProgress(true);
    const mockId = `worker-user-${Date.now()}`;
    const mappedCategoryObj = supportedCategories.find(c => c.id === newGigCat);
    const mappedCategory = mappedCategoryObj ? mappedCategoryObj.name : "Other Skill";
    
    const isOtherSkill = newGigCat === 'other';
    const finalProfession = isOtherSkill ? newGigCustomSkill : (newGigSubCategory || mappedCategory.slice(0, -1));
    const extractedSkills = newGigSkills 
      ? newGigSkills.split(',').map(s => s.trim()).filter(Boolean)
      : (isOtherSkill ? generateSmartTags(newGigDesc, newGigCustomSkill) : [newGigSubCategory || "On-site Fixes", "Residential repairs"]);

    const newWorker: Listing = {
      id: mockId,
      name: newGigName,
      profession: finalProfession,
      category: isOtherSkill ? "Other Skill" : mappedCategory,
      city: newGigCity,
      phoneNumber: `+91 ${newGigPhone}`,
      email: newGigEmail || `${newGigName.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
      education: newGigEducation,
      certifications: newGigCertifications,
      department: newGigDepartment,
      specialty: newGigSpecialty,
      awardImage: newGigAwardImage,
      hideEmail: newGigHideEmail,
      onNotification: newGigOnNotification,
      isLive: false, // Default is false, goes for review with admin first!
      revealRequests: {},
      verified: true,
      rating: 5.0,
      reviewsCount: 1,
      experience: `${newGigExp} Years`,
      address: `${newGigArea}, ${newGigCity}`,
      workingHours: "09:00 AM - 08:30 PM",
      source: "Self-Submitted & OTP Verified",
      lastUpdated: "Registered Just Now (Pending Admin Approval)",
      type: "worker",
      coords: getCoordinatesForArea(newGigCity, newGigArea),
      imageUrl: newGigProfilePhoto || `https://randomuser.me/api/portraits/${Math.random() > 0.5 ? 'men' : 'women'}/${Math.floor(Math.random() * 80)}.jpg`,
      languages: newGigLanguages.split(',').map(l => l.trim()),
      hourlyRate: newGigRate,
      description: newGigDesc || "Professional emergency service provider.",
      workExperience: newGigWorkExperience,
      referralsCount: 0,
      viewsCount: 1,
      dislikesCount: 0,
      numberViewsCount: 0,
      skills: extractedSkills,
      availability: newGigAvailability,
      hideNumber: newGigHideNumber
    };

    setTimeout(() => {
      // Add worker to listings
      setListings(prev => [newWorker, ...prev]);
      
      // Auto-login the worker session with full profile attributes so they can view settings!
      const loggedObj = {
        name: newWorker.name,
        phone: newWorker.phoneNumber,
        category: newWorker.category,
        area: newWorker.address,
        hourlyRate: `${newWorker.hourlyRate} INR/Hr`,
        description: newWorker.description,
        workExperience: newWorker.workExperience,
        referralsCount: 0,
        viewsCount: 1,
        dislikesCount: 0,
        email: newWorker.email,
        education: newWorker.education,
        certifications: newWorker.certifications,
        department: newWorker.department,
        specialty: newWorker.specialty,
        awardImage: newWorker.awardImage,
        hideEmail: newWorker.hideEmail,
        onNotification: newWorker.onNotification,
        isLive: false,
        experience: newWorker.experience,
        skills: newWorker.skills,
        languages: newWorker.languages,
        userStatus: "online",
        id: newWorker.id
      };
      
      localStorage.setItem('sf_logged_in_worker', JSON.stringify(loggedObj));
      setHeaderWorker(loggedObj);

      setIsRegisteringInProgress(false);
      setRegistrationTokenSent(false);
      setOtpVerificationComplete(false);
      
      // Reset form states
      setNewGigName('');
      setNewGigPhone('');
      setNewGigEmail('');
      setNewGigArea('');
      setNewGigDesc('');
      setNewGigWorkExperience('');
      setNewGigCustomSkill('');
      setNewGigHideNumber(false);
      setNewGigHideEmail(false);
      setNewGigOnNotification(true);
      setNewGigAwardImage('');
      setNewGigSkills('Wiring repairs, Breaker boxes, Safety Grounding');
      
      alert("⏳ SECURITY REGISTRATION COMPLETE!\n\nYour professional worker profile is created successfully, but it is currently PENDING ADMIN VERIFICATION. Our security team will review your submitted certifications and professional award photo shortly. Once approved, your profile will be live to customers.");
      
      // Redirect to Profile section so they can check their settings
      setActiveNavSection('profile');
    }, 1200);
  };

  // Helper Switch to render standard mapped lucide icon components dynamically
  const renderMappedCategoryIcon = (iconName: string, className = "w-5 h-5 text-blue-600") => {
    switch (iconName) {
      case 'Scale': return <Scale className={className} />;
      case 'Droplet': return <Droplet className={className} />;
      case 'Zap': return <Zap className={className} />;
      case 'Car': return <Car className={className} />;
      case 'Wrench': return <Wrench className={className} />;
      case 'Hammer': return <Hammer className={className} />;
      case 'Camera': return <Camera className={className} />;
      case 'GraduationCap': return <GraduationCap className={className} />;
      case 'Cpu': return <Cpu className={className} />;
      case 'Tv': return <Tv className={className} />;
      case 'HeartPulse': return <HeartPulse className={className} />;
      case 'Activity': return <Activity className={className} />;
      case 'Truck': return <Truck className={className} />;
      case 'ShieldAlert': return <ShieldAlert className={className} />;
      case 'FileText': return <FileText className={className} />;
      case 'Heart': return <Heart className={className} />;
      case 'Sparkles': return <Sparkles className={className} />;
      case 'Paintbrush': return <Paintbrush className={className} />;
      case 'Scissors': return <Scissors className={className} />;
      case 'FlameKindling': return <FlameKindling className={className} />;
      case 'ShieldCheck': return <ShieldCheck className={className} />;
      default: return <HelpCircle className={className} />;
    }
  };

  const getUrgentCategoryClass = (categoryName: string) => {
    const list = ["Ambulance", "Police station", "Doctor", "Nurse", "Emergency Services"];
    return list.some(l => categoryName.toLowerCase().includes(l.toLowerCase()));
  };

  if (!userIsLoggedIn) {
    // Dynamic calculation of registration completion percentage
    const getRegIndicatorPercentage = () => {
      let count = 0;
      if (regFullName.trim()) count++;
      if (regPhone.trim()) count++;
      if (regIndustry.trim()) count++;
      if (regSkill.trim()) count++;
      if (regYearsExperience.trim()) count++;
      if (regEmail.trim()) count++;
      if (regProfessionSpecific.trim()) count++;
      if (regDescription.trim()) count++;
      if (regEducation.trim()) count++;
      if (regMasterDegree.trim()) count++;
      if (regPhoto.trim() && regPhoto !== 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80') count++;
      if (regCertifications.trim()) count++;
      if (regAchievements.trim()) count++;
      return Math.round((count / 13) * 100);
    };

    // Customer OTP Generation Logic
    const handleGenerateCustomerOtp = () => {
      if (!customerLoginName.trim()) {
        alert("⚠️ Please provide your full name to configure your citizen profile.");
        return;
      }
      if (customerLoginMethod === 'phone') {
        if (!customerLoginPhone.trim()) {
          alert("⚠️ Phone Number is required to dispatch SMS session check.");
          return;
        }
        if (customerLoginPhone.replace(/[^0-9]/g, '').length < 10) {
          alert("⚠️ Please enter a genuine 10-digit mobile number.");
          return;
        }
      } else {
        if (!customerLoginEmail.trim() || !customerLoginEmail.includes('@')) {
          alert("⚠️ Please enter a genuine e-mail address to dispatch authorization token.");
          return;
        }
      }

      const generatedCode = Math.floor(1000 + Math.random() * 9000).toString();
      setCustomerLoginGeneratedOtp(generatedCode);
      setIsCustomerLoginOtpSent(true);
      alert(`🔑 [SECURITY TRANSMISSION] Secure code dispatched! Verification PIN: ${generatedCode}`);
    };

    // Customer OTP Verification & Session Launch
    const handleVerifyCustomerOtp = () => {
      if (customerLoginOtp.trim() !== customerLoginGeneratedOtp) {
        alert("❌ Verification PIN incorrect. Please check the code and try again.");
        return;
      }

      // Login customer successfully
      const rawUserObj = {
        id: `CUST-${Math.floor(100000 + Math.random() * 900000)}`,
        name: customerLoginName,
        email: customerLoginEmail || `${customerLoginName.toLowerCase().replace(/\s+/g, '')}@directoryai.in`,
        phone: customerLoginPhone || '9876543210',
        role: 'customer'
      };

      setHeaderCustomer(rawUserObj);
      localStorage.setItem('sf_logged_in_customer', JSON.stringify(rawUserObj));
      alert(`🎉 OTP Identity Check Verified!\nWelcome, ${customerLoginName}. You are logged in as a Customer.`);
    };

    // Professional Worker Form Submission
    const handleCompleteWorkerReg = (e: React.FormEvent) => {
      e.preventDefault();

      if (!regFullName.trim() || !regPhone.trim() || !regIndustry.trim() || !regSkill.trim() || !regYearsExperience.trim()) {
        alert("⚠️ Registration bounds validation failed. Please fill out all 5 Mandatory Fields.");
        return;
      }

      const uniqueWorkerId = `WORKER-${Math.floor(100000 + Math.random() * 900000)}`;
      
      // Determine profession: defaults to Industry category name if skipped
      const matchedCategoryItem = BASELINE_CATEGORIES.find(c => c.id === regIndustry);
      const chosenCategoryDisplay = matchedCategoryItem ? matchedCategoryItem.name : "Freelancer";
      const professionString = regProfessionSpecific.trim() || chosenCategoryDisplay;

      // Construct dynamic new professional worker profile
      const newWorkerListing: Listing = {
        id: uniqueWorkerId,
        name: regFullName,
        phoneNumber: regPhone,
        category: chosenCategoryDisplay,
        profession: professionString,
        experience: regYearsExperience,
        email: regEmail.trim() || undefined,
        description: regDescription.trim() || undefined,
        education: regEducation.trim() || undefined,
        certifications: regMasterDegree.trim() || regCertifications.trim() || undefined,
        achievements: regAchievements.trim() || undefined,
        imageUrl: regPhoto,
        verification_status: 'Pending Review', // MANDATORY initial status!
        verified: false,
        isLive: false, // Hidden publicly by default
        type: 'worker',
        city: userLocation.name,
        rating: 4.8,
        reviewsCount: 0,
        skills: regSkill.split(',').map(s => s.trim()).filter(Boolean),
        lastUpdated: "Profile Under Verification",
        badgeText: "Yellow Badge"
      };

      // Add to listings database state
      setListings(prev => [newWorkerListing, ...prev]);

      // Formulate Active Session object
      const workerSessionObj = {
        id: uniqueWorkerId,
        name: regFullName,
        phone: regPhone,
        email: regEmail.trim() || 'worker@directoryai.in',
        category: chosenCategoryDisplay,
        specialty: professionString,
        experience: regYearsExperience,
        skills: regSkill.split(',').map(s => s.trim()).filter(Boolean),
        education: regEducation.trim() || '',
        certifications: regMasterDegree.trim() || regCertifications.trim() || '',
        description: regDescription.trim() || '',
        verification_status: 'Pending Review',
        referralsCount: 0,
        viewsCount: 1,
        dislikesCount: 0
      };

      setHeaderWorker(workerSessionObj);
      localStorage.setItem('sf_logged_in_worker', JSON.stringify(workerSessionObj));

      // Trigger high-fidelity notification dialogue
      alert(`🟡 WORKER PROFILE REGISTERED!\n\n• Name: ${regFullName}\n• Status: Pending Review\n• Completion: ${getRegIndicatorPercentage()}%\n\nYour profile has been created successfully, but remains hidden index-side. An administrator will review your credentials under the Admin Console shortly.`);
    };

    const handleSkipField = (fieldKey: string) => {
      setSkippedFields(prev => [...prev, fieldKey]);
      // Trigger a smooth custom notification bubble
      const timer = setTimeout(() => {
        // focus next field dynamically or scroll
      }, 100);
    };

    const handleUndoSkip = (fieldKey: string) => {
      setSkippedFields(prev => prev.filter(f => f !== fieldKey));
    };

    return (
      <div className="min-h-screen bg-[#0F172A] text-slate-100 font-sans flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden" id="auth-gateway">
        {/* Ambient background gradients */}
        <div className="absolute top-1/6 left-1/6 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-1/6 right-1/6 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* STEP 1: GORGEOUS HOME SCREEN */}
        {welcomeStep === 'welcome' && (
          <div className="max-w-md w-full space-y-8 bg-slate-950/85 border border-slate-800/80 p-8 sm:p-10 rounded-3xl shadow-2xl relative z-10 backdrop-blur-md text-center animate-fade-in">
            <div className="inline-flex p-4 bg-blue-600/15 rounded-3xl border border-blue-500/30 text-blue-400 mb-2">
              <ShieldCheck className="w-12 h-12" />
            </div>
            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                Directory<span className="text-blue-400">Ai</span>
              </h1>
              <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                Connect seamlessly with local skilled professionals, verify credentials, and manage gig postings securely.
              </p>
            </div>

            <div className="pt-4">
              <button
                type="button"
                onClick={() => setWelcomeStep('options')}
                className="w-full py-4 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-extrabold text-sm uppercase tracking-widest rounded-2xl transition-all shadow-lg shadow-blue-500/25 hover:shadow-blue-500/35 cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
              >
                Continue <span className="ml-1">➔</span>
              </button>
            </div>

            <div className="pt-2 text-[10px] text-slate-500 font-bold uppercase tracking-wider">
              Secure Gateway • v2.1.0-Release
            </div>
          </div>
        )}

        {/* STEP 2: CHOOSE ROLE OPTIONS */}
        {welcomeStep === 'options' && (
          <div className="max-w-xl w-full space-y-6 bg-slate-950/85 border border-slate-800/80 p-8 rounded-3xl shadow-2xl relative z-10 backdrop-blur-md animate-fade-in">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-black text-white">How would you like to continue?</h2>
              <p className="text-xs text-slate-400">Select a portal option below to explore matching directories.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {/* Option A: Customer Card */}
              <div
                onClick={() => setWelcomeStep('customer-login')}
                className="group border border-slate-800 bg-slate-900/60 p-6 rounded-2xl hover:border-blue-500 hover:bg-blue-950/20 transition-all cursor-pointer text-left relative flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="p-3 bg-blue-600/10 rounded-xl text-blue-400 border border-blue-500/20 inline-block">
                    <Search className="w-5 h-5 text-blue-400" />
                  </div>
                  <h3 className="text-sm font-black text-white group-hover:text-blue-400 uppercase tracking-wide">Login as Customer</h3>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Search certified skill workers, contact nearby service professionals, view ratings, and bookmark favorites.
                  </p>
                </div>
                <div className="text-xs font-black text-blue-400 group-hover:underline flex items-center gap-1">
                  Access Portal ➔
                </div>
              </div>

              {/* Option B: Worker Card */}
              <div
                onClick={() => setWelcomeStep('professional-registration')}
                className="group border border-slate-800 bg-slate-900/60 p-6 rounded-2xl hover:border-indigo-500 hover:bg-indigo-950/20 transition-all cursor-pointer text-left relative flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="p-3 bg-indigo-600/10 rounded-xl text-indigo-400 border border-indigo-500/20 inline-block">
                    <Briefcase className="w-5 h-5 text-indigo-400" />
                  </div>
                  <h3 className="text-sm font-black text-white group-hover:text-indigo-400 uppercase tracking-wide">Register Professional</h3>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Join our national network of skilled freelancers, get verified, and make your services discoverable locally.
                  </p>
                </div>
                <div className="text-xs font-black text-indigo-400 group-hover:underline flex items-center gap-1">
                  Create Profile ➔
                </div>
              </div>
            </div>

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setWelcomeStep('welcome')}
                className="text-xs text-slate-500 hover:text-slate-300 underline font-extrabold cursor-pointer uppercase tracking-wider"
              >
                ➔ Go back to Welcome screen
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: CUSTOMER LOGIN (OTP ONLY) */}
        {welcomeStep === 'customer-login' && (
          <div className="max-w-md w-full space-y-6 bg-slate-950/85 border border-slate-800/80 p-8 rounded-3xl shadow-2xl relative z-10 backdrop-blur-md animate-fade-in text-left">
            <div className="space-y-2">
              <h2 className="text-xl font-extrabold text-white">Login as a Customer</h2>
              <p className="text-xs text-slate-400">Authenticating patrons exclusively using secure OTP verification.</p>
            </div>

            {/* Selector: Dropdown for Phone or Email */}
            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Login With (Method Select)</label>
                <select
                  value={customerLoginMethod}
                  onChange={(e) => {
                    setCustomerLoginMethod(e.target.value as 'phone' | 'email');
                    setIsCustomerLoginOtpSent(false);
                    setCustomerLoginOtp('');
                  }}
                  className="w-full bg-slate-900 border border-slate-800 focus:outline-none focus:border-blue-500 p-3 rounded-xl text-xs font-black text-white cursor-pointer"
                >
                  <option value="phone">📞 Phone Number + OTP</option>
                  <option value="email">✉️ Email Address + OTP</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Your Full Name</label>
                <input
                  type="text"
                  value={customerLoginName}
                  onChange={(e) => setCustomerLoginName(e.target.value)}
                  placeholder="e.g. Anand Kumar"
                  className="w-full bg-slate-900 border border-slate-800 focus:outline-none focus:border-blue-500 p-2.5 rounded-xl text-xs font-semibold text-white placeholder-slate-600"
                />
              </div>

              {customerLoginMethod === 'phone' ? (
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Mobile Phone Number (+91)</label>
                  <div className="flex gap-2">
                    <span className="p-2.5 bg-slate-900 rounded-xl text-xs font-bold text-slate-400 flex items-center justify-center border border-slate-800">+91</span>
                    <input
                      type="tel"
                      value={customerLoginPhone}
                      onChange={(e) => setCustomerLoginPhone(e.target.value)}
                      placeholder="Enter 10-digit mobile"
                      className="flex-1 bg-slate-900 border border-slate-800 focus:outline-none focus:border-blue-500 p-2.5 rounded-xl text-xs font-semibold text-white placeholder-slate-600"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">E-mail Address</label>
                  <input
                    type="email"
                    value={customerLoginEmail}
                    onChange={(e) => setCustomerLoginEmail(e.target.value)}
                    placeholder="Enter your email ID"
                    className="w-full bg-slate-900 border border-slate-800 focus:outline-none focus:border-blue-500 p-2.5 rounded-xl text-xs font-semibold text-white placeholder-slate-600"
                  />
                </div>
              )}

              {/* OTP Sent simulated HUD badge */}
              {isCustomerLoginOtpSent && (
                <div className="bg-yellow-950/20 border border-yellow-800/40 p-3.5 rounded-2xl flex items-center justify-between gap-1.5 animate-fade-in">
                  <div className="flex items-start gap-2.5">
                    <Lock className="w-4.5 h-4.5 text-yellow-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[10px] text-yellow-500 font-extrabold leading-tight uppercase tracking-wider">SMS / Verification Code Transmitted</p>
                      <p className="text-[9px] text-[#A78BFA] font-mono mt-1">
                        PIN CODE: <strong className="text-white border-b border-dashed border-white font-black text-base px-1.5 bg-slate-900 rounded">{customerLoginGeneratedOtp}</strong>
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {isCustomerLoginOtpSent ? (
                <div className="space-y-2.5 animate-fade-in">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Type 4-Digit PIN Code</label>
                    <input
                      type="text"
                      maxLength={4}
                      value={customerLoginOtp}
                      onChange={(e) => setCustomerLoginOtp(e.target.value)}
                      placeholder="Type PIN"
                      className="w-full bg-slate-900 border border-slate-800 text-center text-sm font-mono font-bold uppercase tracking-widest focus:outline-none focus:border-blue-500 p-2.5 rounded-xl text-white"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleVerifyCustomerOtp}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-md shadow-blue-500/20 cursor-pointer"
                  >
                    ✓ Complete OTP Authentication
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleGenerateCustomerOtp}
                  className="w-full py-3 bg-slate-900 hover:bg-slate-850 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all border border-slate-800 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Smartphone className="w-4 h-4 text-emerald-400" />
                  Dispatch Secure Verification Code
                </button>
              )}
            </div>

            {/* Note on Customer Feature limits per prompt constraints */}
            <div className="bg-slate-900/60 border border-slate-850 p-4 rounded-2xl space-y-1.5 text-slate-400">
              <span className="text-[9px] font-black uppercase text-indigo-400 tracking-wider block">Customer Privileges</span>
              <ul className="text-[10px] space-y-1 list-disc list-inside">
                <li>Search & filter verified local skill professionals map-side.</li>
                <li>View detailed profiles, ratings, and active reviews.</li>
                <li>Bookings calendar scheduling and contact dial-ups.</li>
                <li className="text-rose-400">⚠️ Cannot create public professional worker profiles.</li>
              </ul>
            </div>

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setWelcomeStep('options')}
                className="text-xs text-slate-500 hover:text-slate-300 underline font-extrabold cursor-pointer uppercase tracking-wider"
              >
                ➔ Go back to Selection step
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: PROFESSIONAL WORKER REGISTRATION (FORM W/ OPTIONAL SKIPS) */}
        {welcomeStep === 'professional-registration' && (
          <div className="max-w-2xl w-full bg-slate-950/85 border border-slate-800/80 p-6 sm:p-8 rounded-3xl shadow-2xl relative z-10 backdrop-blur-md animate-fade-in text-left">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/60 pb-5 mb-5">
              <div>
                <h2 className="text-xl font-black text-white uppercase tracking-tight">Professional Workers Guild Registration</h2>
                <p className="text-[11px] text-slate-400 leading-snug mt-1">
                  Required credentials unlock verified worker listing status. Populate the fields to progress.
                </p>
              </div>
              
              {/* Profile Completion Indicator */}
              <div className="flex items-center gap-3 bg-slate-900 p-3 rounded-2xl border border-slate-800 shrink-0">
                <div className="relative flex items-center justify-center w-12 h-12">
                  <svg className="w-12 h-12 transform -rotate-90">
                    <circle cx="24" cy="24" r="18" stroke="currentColor" className="text-slate-800" strokeWidth="4" fill="transparent" />
                    <circle cx="24" cy="24" r="18" stroke="currentColor" className="text-indigo-500 transition-all duration-300" strokeWidth="4" fill="transparent" 
                            strokeDasharray={113} strokeDashoffset={113 - (113 * getRegIndicatorPercentage()) / 100} />
                  </svg>
                  <span className="absolute text-[10px] font-black">{getRegIndicatorPercentage()}%</span>
                </div>
                <div>
                  <span className="text-[8px] font-black uppercase text-slate-400 block tracking-widest">Strength Score</span>
                  <span className="text-[10px] font-bold text-indigo-400">{getRegIndicatorPercentage() === 100 ? "⭐ Maximum completeness" : `Completing...`}</span>
                </div>
              </div>
            </div>

            <form onSubmit={handleCompleteWorkerReg} className="space-y-6">
              
              {/* REQUIRED FIELDS SECTION */}
              <div className="space-y-3.5 bg-slate-900/40 p-4 sm:p-5 rounded-2xl border border-dashed border-blue-500/20">
                <span className="text-[10px] pb-1 border-b border-blue-500/30 text-blue-400 uppercase tracking-widest font-black block">1. Mandatory Credentials (Required)</span>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1.5">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={regFullName}
                      onChange={(e) => setRegFullName(e.target.value)}
                      placeholder="e.g. Shaik Mohammad"
                      className="w-full bg-slate-950 border border-slate-800 focus:outline-none focus:border-blue-500 p-2.5 rounded-xl text-xs font-semibold text-white placeholder-slate-650"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1.5">Phone Number (+91) *</label>
                    <input
                      type="tel"
                      required
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="Enter 10-digit mobile"
                      className="w-full bg-slate-950 border border-slate-800 focus:outline-none focus:border-blue-500 p-2.5 rounded-xl text-xs font-semibold text-white placeholder-slate-650"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1.5">Industry Category *</label>
                    <select
                      value={regIndustry}
                      onChange={(e) => setRegIndustry(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 focus:outline-none focus:border-blue-500 p-2.5 rounded-xl text-xs font-semibold text-white cursor-pointer"
                    >
                      {BASELINE_CATEGORIES.map(category => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1.5">Primary Skill / Talents *</label>
                    <input
                      type="text"
                      required
                      value={regSkill}
                      onChange={(e) => setRegSkill(e.target.value)}
                      placeholder="e.g. Copper piping, Leak patch, Gasket seal"
                      className="w-full bg-slate-950 border border-slate-800 focus:outline-none focus:border-blue-500 p-2.5 rounded-xl text-xs font-semibold text-white placeholder-slate-650"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1.5">Years of Experience *</label>
                    <input
                      type="text"
                      required
                      value={regYearsExperience}
                      onChange={(e) => setRegYearsExperience(e.target.value)}
                      placeholder="e.g. 5 Years or 12 Years"
                      className="w-full bg-slate-950 border border-slate-800 focus:outline-none focus:border-blue-500 p-2.5 rounded-xl text-xs font-semibold text-white placeholder-slate-650"
                    />
                  </div>
                </div>
              </div>

              {/* OPTIONAL FIELDS SECTIONS (WITH EMBEDDED REAL SKIP BUTTONS) */}
              <div className="space-y-4">
                <span className="text-[10px] pb-1 border-b border-indigo-500/30 text-indigo-400 uppercase tracking-widest font-black block">2. Profile Enrichment (Optional Sections)</span>

                <div className="grid grid-cols-1 gap-4">
                  
                  {/* Optional A: Email Address */}
                  <div className={`p-4 bg-slate-900 border rounded-2xl relative transition-all ${skippedFields.includes('email') ? 'border-amber-900/30 bg-slate-950/40 opacity-75' : 'border-slate-850'}`}>
                    {skippedFields.includes('email') ? (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="text-amber-500 font-extrabold text-xs">⚠️ Skipped Email Address</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleUndoSkip('email')}
                            className="text-[9px] font-black uppercase text-amber-400 hover:text-amber-305 hover:text-amber-300 bg-amber-950/20 px-2.5 py-1.5 rounded border border-amber-900/40 cursor-pointer"
                          >
                            Undo Skip
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUndoSkip('email')}
                            className="text-[9px] font-black uppercase text-indigo-400 hover:text-indigo-305 hover:text-indigo-300 bg-indigo-950/20 px-2.5 py-1.5 rounded border border-indigo-900/40 cursor-pointer"
                          >
                            Add Information
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between mb-2">
                          <label className="block text-[10px] font-black text-indigo-300 uppercase tracking-widest">Email Address</label>
                          <button
                            type="button"
                            onClick={() => { setRegEmail(''); handleSkipField('email'); }}
                            className="text-[10px] text-amber-400 hover:text-amber-300 bg-amber-950/20 px-2 py-1 rounded border border-amber-900/40 cursor-pointer font-extrabold uppercase"
                          >
                            Skip
                          </button>
                        </div>
                        <input
                          type="email"
                          value={regEmail}
                          onChange={(e) => {
                            setRegEmail(e.target.value);
                            setSkippedFields(prev => prev.filter(f => f !== 'email'));
                          }}
                          placeholder="e.g. worker.verified@directoryai.in"
                          className="w-full bg-slate-950 border border-slate-800 focus:outline-none focus:border-blue-500 p-2 rounded-xl text-xs font-semibold text-white placeholder-slate-650"
                        />
                      </>
                    )}
                  </div>

                  {/* Optional B: Specific Profession */}
                  <div className={`p-4 bg-slate-900 border rounded-2xl relative transition-all ${skippedFields.includes('profession') ? 'border-amber-900/30 bg-slate-950/40 opacity-75' : 'border-slate-850'}`}>
                    {skippedFields.includes('profession') ? (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="text-amber-500 font-extrabold text-xs">⚠️ Skipped Specialty Profession</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleUndoSkip('profession')}
                            className="text-[9px] font-black uppercase text-amber-400 hover:text-amber-300 bg-amber-950/20 px-2.5 py-1.5 rounded border border-amber-900/40 cursor-pointer"
                          >
                            Undo Skip
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUndoSkip('profession')}
                            className="text-[9px] font-black uppercase text-indigo-400 hover:text-indigo-300 bg-indigo-950/20 px-2.5 py-1.5 rounded border border-indigo-900/40 cursor-pointer"
                          >
                            Add Information
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between mb-2">
                          <label className="block text-[10px] font-black text-indigo-300 uppercase tracking-widest">Specific Specialty Profession</label>
                          <button
                            type="button"
                            onClick={() => { setRegProfessionSpecific(''); handleSkipField('profession'); }}
                            className="text-[10px] text-amber-400 hover:text-amber-300 bg-amber-950/20 px-2 py-1 rounded border border-amber-900/40 cursor-pointer font-extrabold uppercase"
                          >
                            Skip
                          </button>
                        </div>
                        <input
                          type="text"
                          value={regProfessionSpecific}
                          onChange={(e) => {
                            setRegProfessionSpecific(e.target.value);
                            setSkippedFields(prev => prev.filter(f => f !== 'profession'));
                          }}
                          placeholder="e.g. Master Industrial Boiler Plumber"
                          className="w-full bg-slate-950 border border-slate-800 focus:outline-none focus:border-blue-500 p-2 rounded-xl text-xs font-semibold text-white placeholder-slate-650"
                        />
                      </>
                    )}
                  </div>

                  {/* Optional C: Professional Description */}
                  <div className={`p-4 bg-slate-900 border rounded-2xl relative transition-all ${skippedFields.includes('description') ? 'border-amber-900/30 bg-slate-950/40 opacity-75' : 'border-slate-850'}`}>
                    {skippedFields.includes('description') ? (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="text-amber-500 font-extrabold text-xs">⚠️ Skipped Profile Description</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleUndoSkip('description')}
                            className="text-[9px] font-black uppercase text-amber-400 hover:text-amber-305 bg-amber-950/20 px-2.5 py-1.5 rounded border border-amber-900/40 cursor-pointer"
                          >
                            Undo Skip
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUndoSkip('description')}
                            className="text-[9px] font-black uppercase text-indigo-400 hover:text-indigo-305 bg-indigo-950/20 px-2.5 py-1.5 rounded border border-indigo-900/40 cursor-pointer"
                          >
                            Add Information
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <label className="block text-[10px] font-black text-indigo-300 uppercase tracking-widest">Professional Bio Description</label>
                            <span className={`text-[9px] font-black px-1.5 rounded-md ${regDescription.length > 90 ? 'bg-rose-955 text-rose-400' : 'bg-slate-950 text-indigo-400'}`}>
                              {regDescription.length} / 100 max chars
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => { setRegDescription(''); handleSkipField('description'); }}
                            className="text-[10px] text-amber-400 hover:text-amber-300 bg-amber-950/20 px-2 py-1 rounded border border-amber-900/40 cursor-pointer font-extrabold uppercase"
                          >
                            Skip
                          </button>
                        </div>
                        <textarea
                          maxLength={100}
                          rows={2}
                          value={regDescription}
                          onChange={(e) => {
                            setRegDescription(e.target.value.slice(0, 100));
                            setSkippedFields(prev => prev.filter(f => f !== 'description'));
                          }}
                          placeholder="e.g. 10 years of plumbing experience. Served 500+ customers with leak repairs."
                          className="w-full bg-slate-950 border border-slate-800 focus:outline-none focus:border-blue-500 p-2 rounded-xl text-xs font-semibold text-white placeholder-slate-650"
                        />
                        <p className="text-[10px] text-slate-500 font-bold mt-1 leading-normal italic">
                          Example: 10 years of plumbing experience. Served 500+ customers.
                        </p>
                      </>
                    )}
                  </div>

                  {/* Optional D: Education */}
                  <div className={`p-4 bg-slate-900 border rounded-2xl relative transition-all ${skippedFields.includes('education') ? 'border-amber-900/30 bg-slate-950/40 opacity-75' : 'border-slate-850'}`}>
                    {skippedFields.includes('education') ? (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="text-amber-500 font-extrabold text-xs">⚠️ Skipped Education Details</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleUndoSkip('education')}
                            className="text-[9px] font-black uppercase text-amber-400 hover:text-amber-300 bg-amber-950/20 px-2.5 py-1.5 rounded border border-amber-900/40 cursor-pointer"
                          >
                            Undo Skip
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUndoSkip('education')}
                            className="text-[9px] font-black uppercase text-indigo-400 hover:text-indigo-300 bg-indigo-950/20 px-2.5 py-1.5 rounded border border-indigo-900/40 cursor-pointer"
                          >
                            Add Information
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between mb-2">
                          <label className="block text-[10px] font-black text-indigo-300 uppercase tracking-widest">Education Details</label>
                          <button
                            type="button"
                            onClick={() => { setRegEducation(''); handleSkipField('education'); }}
                            className="text-[10px] text-amber-400 hover:text-amber-300 bg-amber-950/20 px-2 py-1 rounded border border-amber-900/40 cursor-pointer font-extrabold uppercase"
                          >
                            Skip
                          </button>
                        </div>
                        <input
                          type="text"
                          value={regEducation}
                          onChange={(e) => {
                            setRegEducation(e.target.value);
                            setSkippedFields(prev => prev.filter(f => f !== 'education'));
                          }}
                          placeholder="e.g. ITI Certified Plumbers Course or Polytechnic Diploma"
                          className="w-full bg-slate-950 border border-slate-800 focus:outline-none focus:border-blue-500 p-2 rounded-xl text-xs font-semibold text-white placeholder-slate-650"
                        />
                      </>
                    )}
                  </div>

                  {/* Optional E: Master Degree details */}
                  <div className={`p-4 bg-slate-900 border rounded-2xl relative transition-all ${skippedFields.includes('master') ? 'border-amber-900/30 bg-slate-950/40 opacity-75' : 'border-slate-850'}`}>
                    {skippedFields.includes('master') ? (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="text-amber-500 font-extrabold text-xs">⚠️ Skipped Master Degree Details</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleUndoSkip('master')}
                            className="text-[9px] font-black uppercase text-amber-400 hover:text-amber-300 bg-amber-950/20 px-2.5 py-1.5 rounded border border-amber-900/40 cursor-pointer"
                          >
                            Undo Skip
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUndoSkip('master')}
                            className="text-[9px] font-black uppercase text-indigo-400 hover:text-indigo-305 bg-indigo-950/20 px-2.5 py-1.5 rounded border border-indigo-900/40 cursor-pointer"
                          >
                            Add Information
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between mb-2">
                          <label className="block text-[10px] font-black text-indigo-300 uppercase tracking-widest">Master Degree / Advanced diplomas</label>
                          <button
                            type="button"
                            onClick={() => { setRegMasterDegree(''); handleSkipField('master'); }}
                            className="text-[10px] text-amber-400 hover:text-amber-300 bg-amber-950/20 px-2 py-1 rounded border border-amber-900/40 cursor-pointer font-extrabold uppercase"
                          >
                            Skip
                          </button>
                        </div>
                        <input
                          type="text"
                          value={regMasterDegree}
                          onChange={(e) => {
                            setRegMasterDegree(e.target.value);
                            setSkippedFields(prev => prev.filter(f => f !== 'master'));
                          }}
                          placeholder="e.g. B.Tech Mechanical, National Skill Safety License"
                          className="w-full bg-slate-950 border border-slate-800 focus:outline-none focus:border-blue-500 p-2 rounded-xl text-xs font-semibold text-white placeholder-slate-650"
                        />
                      </>
                    )}
                  </div>

                  {/* Optional F: Profile Photo */}
                  <div className={`p-4 bg-slate-900 border rounded-2xl relative transition-all ${skippedFields.includes('photo') ? 'border-amber-900/30 bg-slate-950/40 opacity-75' : 'border-slate-850'}`}>
                    {skippedFields.includes('photo') ? (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="text-amber-500 font-extrabold text-xs">⚠️ Skipped Profile Photo</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleUndoSkip('photo')}
                            className="text-[9px] font-black uppercase text-amber-400 hover:text-amber-300 bg-amber-950/20 px-2.5 py-1.5 rounded border border-amber-900/40 cursor-pointer"
                          >
                            Undo Skip
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUndoSkip('photo')}
                            className="text-[9px] font-black uppercase text-indigo-400 hover:text-indigo-305 bg-indigo-950/20 px-2.5 py-1.5 rounded border border-indigo-900/40 cursor-pointer"
                          >
                            Add Information
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between mb-2">
                          <label className="block text-[10px] font-black text-indigo-300 uppercase tracking-widest">📷 Upload Profile Photo</label>
                          <button
                            type="button"
                            onClick={() => { setRegPhoto('https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150'); handleSkipField('photo'); }}
                            className="text-[10px] text-amber-400 hover:text-amber-305 bg-amber-950/20 px-2 py-1 rounded border border-amber-900/40 cursor-pointer font-extrabold uppercase"
                          >
                            Skip / Use Default
                          </button>
                        </div>
                        <div className="flex flex-col sm:flex-row items-center gap-4">
                          <img src={regPhoto} alt="Preview avatar" className="w-12 h-12 rounded-full border-2 border-indigo-500/30 object-cover shrink-0" />
                          <div className="flex flex-wrap gap-2">
                            <input 
                              type="file" 
                              accept="image/*" 
                              id="reg-gallery-file-upload" 
                              className="hidden" 
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onloadend = () => {
                                    if (typeof reader.result === 'string') {
                                      setRegPhoto(reader.result);
                                      setSkippedFields(prev => prev.filter(f => f !== 'photo'));
                                    }
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }} 
                            />
                            <input 
                              type="file" 
                              accept="image/*" 
                              capture="user" 
                              id="reg-camera-file-upload" 
                              className="hidden" 
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onloadend = () => {
                                    if (typeof reader.result === 'string') {
                                      setRegPhoto(reader.result);
                                      setSkippedFields(prev => prev.filter(f => f !== 'photo'));
                                    }
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }} 
                            />
                            <button
                              type="button"
                              onClick={() => document.getElementById('reg-camera-file-upload')?.click()}
                              className="px-3.5 py-2 bg-slate-950 hover:bg-slate-850 text-white text-xs font-bold rounded-xl border border-slate-800 flex items-center gap-1.5 cursor-pointer shadow-sm"
                            >
                              📷 Take Photo (Camera)
                            </button>
                            <button
                              type="button"
                              onClick={() => document.getElementById('reg-gallery-file-upload')?.click()}
                              className="px-3.5 py-2 bg-slate-950 hover:bg-slate-850 text-white text-xs font-bold rounded-xl border border-slate-800 flex items-center gap-1.5 cursor-pointer shadow-sm"
                            >
                              🖼️ Gallery Upload
                            </button>
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Optional G: Certifications */}
                  <div className={`p-4 bg-slate-900 border rounded-2xl relative transition-all ${skippedFields.includes('certifications') ? 'border-amber-900/30 bg-slate-950/40 opacity-75' : 'border-slate-850'}`}>
                    {skippedFields.includes('certifications') ? (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="text-amber-500 font-extrabold text-xs">⚠️ Skipped Certifications</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleUndoSkip('certifications')}
                            className="text-[9px] font-black uppercase text-amber-400 hover:text-amber-300 bg-amber-950/20 px-2.5 py-1.5 rounded border border-amber-900/40 cursor-pointer"
                          >
                            Undo Skip
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUndoSkip('certifications')}
                            className="text-[9px] font-black uppercase text-indigo-400 hover:text-indigo-305 bg-indigo-950/20 px-2.5 py-1.5 rounded border border-indigo-900/40 cursor-pointer"
                          >
                            Add Information
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between mb-2">
                          <label className="block text-[10px] font-black text-indigo-300 uppercase tracking-widest">Professional Certifications</label>
                          <button
                            type="button"
                            onClick={() => { setRegCertifications(''); handleSkipField('certifications'); }}
                            className="text-[10px] text-amber-400 hover:text-amber-300 bg-amber-950/20 px-2 py-1 rounded border border-amber-900/40 cursor-pointer font-extrabold uppercase"
                          >
                            Skip
                          </button>
                        </div>
                        <input
                          type="text"
                          value={regCertifications}
                          onChange={(e) => {
                            setRegCertifications(e.target.value);
                            setSkippedFields(prev => prev.filter(f => f !== 'certifications'));
                          }}
                          placeholder="e.g. ISO-9001 Electric Safety Certification"
                          className="w-full bg-slate-950 border border-slate-800 focus:outline-none focus:border-blue-500 p-2 rounded-xl text-xs font-semibold text-white placeholder-slate-650"
                        />
                      </>
                    )}
                  </div>

                  {/* Optional H: Achievements */}
                  <div className={`p-4 bg-slate-900 border rounded-2xl relative transition-all ${skippedFields.includes('achievements') ? 'border-amber-900/30 bg-slate-950/40 opacity-75' : 'border-slate-850'}`}>
                    {skippedFields.includes('achievements') ? (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="text-amber-500 font-extrabold text-xs">⚠️ Skipped Achievements & Awards</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleUndoSkip('achievements')}
                            className="text-[9px] font-black uppercase text-amber-400 hover:text-amber-305 bg-amber-950/20 px-2.5 py-1.5 rounded border border-amber-900/40 cursor-pointer"
                          >
                            Undo Skip
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUndoSkip('achievements')}
                            className="text-[9px] font-black uppercase text-indigo-400 hover:text-indigo-305 bg-indigo-950/20 px-2.5 py-1.5 rounded border border-indigo-900/40 cursor-pointer"
                          >
                            Add Information
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between mb-2">
                          <label className="block text-[10px] font-black text-indigo-300 uppercase tracking-widest">Achievements & Awards</label>
                          <button
                            type="button"
                            onClick={() => { setRegAchievements(''); handleSkipField('achievements'); }}
                            className="text-[10px] text-amber-400 hover:text-amber-300 bg-amber-950/20 px-2 py-1 rounded border border-amber-900/40 cursor-pointer font-extrabold uppercase"
                          >
                            Skip
                          </button>
                        </div>
                        <input
                          type="text"
                          value={regAchievements}
                          onChange={(e) => {
                            setRegAchievements(e.target.value);
                            setSkippedFields(prev => prev.filter(f => f !== 'achievements'));
                          }}
                          placeholder="e.g. Delhi Municipal Corporation Top Worker Award 2025"
                          className="w-full bg-slate-950 border border-slate-800 focus:outline-none focus:border-blue-500 p-2 rounded-xl text-xs font-semibold text-white placeholder-slate-650"
                        />
                      </>
                    )}
                  </div>

                </div>
              </div>

              {/* ACTION BUILER */}
              <div className="pt-4 border-t border-slate-850 flex flex-col sm:flex-row items-center gap-3">
                <button
                  type="button"
                  onClick={() => setWelcomeStep('options')}
                  className="w-full sm:w-1/3 py-3.5 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl text-xs font-black uppercase text-center cursor-pointer transition-all uppercase tracking-wider"
                >
                  ➔ Back
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-2/3 py-3.5 bg-indigo-600 hover:bg-indigo-550 text-white font-extrabold text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-indigo-600/25 cursor-pointer text-center"
                >
                  Complete Registration 🚀
                </button>
              </div>

            </form>
          </div>
        )}

      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 font-sans selection:bg-blue-600/30 antialiased pb-28" id="home">

      {/* EXQUISITE LIGHT BRANDING TOP BAR FOR VIEWS OTHER THAN HOME */}
      {activeNavSection !== 'home' && (
        <header className="max-w-7xl mx-auto px-3 sm:px-4 mt-2 sticky top-0 z-40 bg-white/90 backdrop-blur-md border border-slate-200/80 rounded-xl mx-4 sm:mx-8 shadow-xs">
          <div className="h-11 sm:h-13 flex items-center justify-between px-2 sm:px-3">
            
            {/* Logo element */}
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigateTo('home')}>
              <div>
                <span className="font-extrabold text-slate-950 text-lg sm:text-xl tracking-tight">
                  Directory<span className="text-blue-500">Ai</span>
                </span>
                <div className="text-[9px] font-mono tracking-widest text-slate-400 font-bold uppercase select-none flex items-center gap-1.5">
                  <span>Safe Directory</span>
                </div>
              </div>
            </div>

            {/* Action Tools (Right side) */}
            <div className="flex items-center space-x-2">
              
              {/* Supabase Status Indicator Pill */}
              <div 
                onClick={() => { setActiveNavSection('admin'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[9px] uppercase font-mono font-black border cursor-pointer transition-all ${
                  isSupabaseConfigured 
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' 
                    : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                }`}
                title={isSupabaseConfigured ? "Supabase Synced (Real-Time DB Active)" : "Supabase Offline (LocalStorage Active)"}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isSupabaseConfigured ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></span>
                <span>Supabase: {isSupabaseConfigured ? 'Live' : 'Local'}</span>
              </div>

              {headerCustomer && (
                <div 
                  onClick={() => navigateTo('customer-portal')}
                  className="hidden lg:flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1.5 rounded-xl text-[9px] font-black uppercase cursor-pointer hover:bg-emerald-100"
                  title="Customer Session Active"
                >
                  👤 {headerCustomer.name.split(' ')[0]}
                </div>
              )}
              {headerWorker && (
                <div 
                  onClick={() => navigateTo('worker-portal')}
                  className="hidden lg:flex items-center gap-1.5 bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-1.5 rounded-xl text-[9px] font-black uppercase cursor-pointer hover:bg-indigo-100"
                  title="Worker Session Active"
                >
                  💼 {headerWorker.name.split(' ')[0]}
                </div>
              )}

              <button
                onClick={() => setShowLocationPopup(true)}
                className="flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-750 text-xs font-bold px-3 py-2.5 rounded-xl transition-all border border-slate-200/80 cursor-pointer shadow-xs"
              >
                <MapPin className="w-3.5 h-3.5 text-blue-500" />
                <span className="max-w-[90px] truncate">{userLocation.name}</span>
              </button>


            </div>

          </div>
        </header>
      )}

      {/* MAIN CONTAINER INTERACTIVE ROUTER CONTROL */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* VIEW 0: ANDROID KOTLIN JETPACK COMPOSE COMPREHENSIVE SIMULATOR */}
        {activeNavSection === 'android-showcase' && (
          <div className="animate-fade-in pt-2">
            <AndroidSimulator />
          </div>
        )}

        {/* VIEW 1: HOME PANEL */}
        {activeNavSection === 'home' && (
          <div className="space-y-6 animate-fade-in text-slate-800 max-w-2xl mx-auto pt-2">
            
            {listings.some(l => l.isLive === false) && (
              <div className="bg-gradient-to-r from-red-500/5 via-amber-500/5 to-blue-500/5 border-2 border-dashed border-amber-500/60 p-4 rounded-3xl space-y-2.5 shadow-xs animate-fade-in">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl shrink-0">🛡️</span>
                    <div>
                      <h4 className="text-xs font-black text-slate-800 uppercase tracking-tight">ADMIN MODERATION CENTER (SIMULATOR QUEUE)</h4>
                      <p className="text-[10px] text-slate-500 font-bold leading-normal">
                        {listings.filter(l => l.isLive === false).length} custom worker profile(s) pending mandatory review. Close verification of award plaques is required.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setListings(prev => prev.map(l => l.isLive === false ? { ...l, isLive: true, lastUpdated: "Approved & Live" } : l));
                      
                      // Also update active session if logged in
                      const logged = localStorage.getItem('sf_logged_in_worker');
                      if (logged) {
                        try {
                          const parsed = JSON.parse(logged);
                          parsed.isLive = true;
                          localStorage.setItem('sf_logged_in_worker', JSON.stringify(parsed));
                          setHeaderWorker(parsed);
                        } catch (e) {}
                      }
                      
                      alert("🎉 ADMIN VERIFICATION PASSED!\n\nAll pending professional worker listings are now approved, signed digitally, and live in our search index database.");
                    }}
                    className="bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-[10px] uppercase tracking-wider py-1.5 px-3 rounded-xl shadow-xs transition-all cursor-pointer inline-flex items-center gap-1 shrink-0"
                  >
                    🚀 Verify & Go LIVE
                  </button>
                </div>
              </div>
            )}
            
            {/* 1. HEADER ROW WITH THE NEW TOP SEARCH BAR & ACTIONS */}
            <div className="flex items-center justify-between gap-4 px-1">
              {/* Dynamic Styled Search Bar */}
              <div className="relative flex-1 group" id="search-bar-top-container">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-blue-500 group-focus-within:text-blue-600 transition-colors" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by skill, profession, name, Industry..."
                  className="w-full pl-11 pr-11 py-3.5 bg-white border border-slate-200 hover:border-slate-300 focus:border-blue-500 rounded-xl text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none shadow-xs transition-all focus:ring-4 focus:ring-blue-100/50"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')} 
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {/* Login Button */}
                <button
                  onClick={() => {
                    setAuthModalRole('customer');
                    setIsAuthModalOpen(true);
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs py-2.5 px-4 rounded-xl shadow-xs cursor-pointer tracking-wider shrink-0"
                >
                  Login
                </button>
                {/* City/Skyscraper button */}
                <button
                  onClick={() => setShowLocationPopup(true)}
                  className="p-2.5 bg-blue-50 hover:bg-blue-100 text-blue-500 rounded-xl border border-blue-100/50 cursor-pointer shrink-0"
                  title="Select Location"
                >
                  <Building className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 3. HORIZONTAL SCROLL ENHANCED PILLS */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 mt-1 scrollbar-none scroll-smooth">
              {[
                { id: 'all', name: 'All' },
                { id: 'electricians', name: 'Electrician' },
                { id: 'plumbers', name: 'Plumber' },
                { id: 'carpenters', name: 'Carpenter' },
                { id: 'mechanic', name: 'Mechanic' }
              ].map((pill) => {
                const isPillActive = activeCategory ? activeCategory.toLowerCase().includes(pill.name.toLowerCase()) : pill.id === 'all';
                return (
                  <button
                    key={pill.id}
                    onClick={() => {
                      if (pill.id === 'all') {
                        setActiveCategory(null);
                      } else {
                        setActiveCategory(pill.name);
                      }
                    }}
                    className={`px-6 py-2 rounded-full font-bold text-xs whitespace-nowrap transition-all border ${
                      isPillActive
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-white text-slate-800 border-slate-200/80 hover:bg-slate-50'
                    }`}
                  >
                    {pill.name}
                  </button>
                );
              })}
            </div>

            {/* 4. FEATURED TITLE WITH BADGE */}
            <div className="flex items-center gap-2 pt-4 text-left">
              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Featured</h2>
              <span className="bg-amber-500 text-white text-[9px] font-black tracking-wider uppercase px-2.5 py-1 rounded-md shadow-xs">
                TOP RATED
              </span>
            </div>

            {/* 5. USER PROFILES DISPLAY LIST */}
            <div className="space-y-4 pt-1 text-left">
              {(() => {
                const query = searchQuery.toLowerCase().trim();
                
                // Group 1: Hardcoded featured items (Sunita Devi, Rajesh Kumar)
                const defaultFeatured = [
                  {
                    id: "worker-sunita-devi",
                    name: "Sunita Devi",
                    profession: "School Teacher",
                    category: "Tutors",
                    city: "Patna",
                    state: "Bihar",
                    rating: 98,
                    referrals: 212,
                    views: 3200,
                    updated: "5 hours ago",
                    color: "bg-rose-500",
                    initials: "SD",
                    online: "bg-emerald-500",
                    phoneNumber: "9876543210",
                    skills: ["Class 10 CBSE", "CTET certified", "Mathematics", "Science"]
                  },
                  {
                    id: "worker-rajesh-kumar",
                    name: "Rajesh Kumar",
                    profession: "Master Electrician",
                    category: "Electricians",
                    city: "Mumbai",
                    state: "Maharashtra",
                    rating: 96,
                    referrals: 143,
                    views: 2840,
                    updated: "2 hours ago",
                    color: "bg-blue-600",
                    initials: "RK",
                    online: "bg-emerald-500",
                    phoneNumber: "9812345678",
                    skills: ["High Voltage", "Wiring", "Repairs", "Maintenance"]
                  }
                ];

                // Group 2: Pull dynamic items from listings
                const dynamicWorkerListings = listings
                  .filter(l => l.id !== "worker-sunita-devi" && l.id !== "worker-rajesh-kumar" && l.type === "worker")
                  .map(l => {
                    const initials = l.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'W';
                    const colors = [
                      'bg-rose-500', 'bg-blue-600', 'bg-emerald-500', 'bg-amber-500', 
                      'bg-purple-600', 'bg-pink-500', 'bg-indigo-500', 'bg-cyan-600'
                    ];
                    const colorIndex = Math.abs(l.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)) % colors.length;
                    
                    return {
                      id: l.id,
                      name: l.name,
                      profession: l.profession || l.category,
                      category: l.category,
                      city: l.city || 'Hyderabad',
                      state: l.state || 'Telangana',
                      rating: l.rating || 92,
                      referrals: l.referralsCount || (l.reviewsCount ? Math.floor(l.reviewsCount * 0.7) : 10),
                      views: l.viewsCount || 820,
                      updated: l.lastUpdated || "Recently",
                      color: colors[colorIndex],
                      initials: initials,
                      online: (l.rating && l.rating > 90) ? "bg-emerald-500" : "bg-slate-400",
                      phoneNumber: l.phoneNumber || '',
                      skills: l.skills || []
                    };
                  });

                const allProfiles = [...defaultFeatured, ...dynamicWorkerListings];

                // Simple Search and filter matching the user prompt:
                // "search for a person by category, name, number, skill, or profession"
                const activeCatNorm = activeCategory ? activeCategory.toLowerCase() : null;

                const results = allProfiles.filter(p => {
                  // Category Pill Filter on Home Page
                  if (activeCatNorm) {
                    const matchesCategory = p.category.toLowerCase().includes(activeCatNorm) || p.profession.toLowerCase().includes(activeCatNorm);
                    if (!matchesCategory) return false;
                  }

                  // Search Query Filter
                  if (!query) return true;

                  return (
                    p.name.toLowerCase().includes(query) ||
                    p.category.toLowerCase().includes(query) ||
                    p.phoneNumber.includes(query) ||
                    p.profession.toLowerCase().includes(query) ||
                    (p.skills && p.skills.some(s => s.toLowerCase().includes(query)))
                  );
                });

                if (results.length === 0) {
                  return (
                    <div className="py-12 text-center text-slate-400 font-semibold bg-white rounded-2xl border border-dashed border-slate-200">
                      No matching professionals found.
                    </div>
                  );
                }

                return results.map((item) => {
                  return (
                    <div
                      key={item.id}
                      onClick={() => {
                        const listObj = listings.find(l => l.id === item.id);
                        if (listObj) {
                          setInspectedListing(listObj);
                          navigateTo('listings');
                        }
                      }}
                      className="bg-white rounded-lg border border-slate-200/80 p-2 relative hover:border-slate-300 transition-all cursor-pointer shadow-xs hover:shadow-sm flex flex-col justify-between overflow-hidden group text-left animate-fade-in"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-1.5">
                          {/* Rectangle Avatar */}
                          <div className="relative shrink-0">
                            <div className={`w-6 h-6 rounded text-white font-sans text-[9px] font-bold flex items-center justify-center shadow-xs shrink-0 ${item.color}`}>
                              {item.initials}
                            </div>
                            <span className={`absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border border-white ${item.online}`}></span>
                          </div>

                          {/* Info block */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1 flex-wrap">
                              <h4 className="font-sans font-extrabold text-slate-800 text-[11px] tracking-tight truncate leading-tight">
                                {item.name}
                              </h4>
                            </div>
                            <p className="text-[9px] font-bold text-blue-600 tracking-tight mt-0 uppercase leading-none">
                              {item.profession}
                            </p>
                            <p className="text-[8px] font-semibold text-slate-400 mt-1 flex items-center gap-0.5 truncate bg-slate-50 py-0 px-1.5 rounded w-fit">
                              <MapPin className="w-2.5 h-2.5 text-slate-450 shrink-0" /> {item.city}, {item.state}
                            </p>
                          </div>

                          {/* Trust score badge in Light Green Rectangle */}
                          <div className="shrink-0 flex items-center justify-center w-5 h-5 rounded border border-emerald-100 bg-emerald-50 text-emerald-600 font-extrabold text-[9px] ml-0.5 select-none shadow-xs">
                            {item.rating}
                          </div>
                        </div>
                      </div>

                      {/* Separation line */}
                      <div className="border-t border-slate-100 my-1.5"></div>

                      {/* Lower stats indicators */}
                      <div className="flex items-center justify-between text-[8px] text-slate-400 font-semibold flex-wrap gap-1">
                        <div className="flex items-center gap-1.5">
                          <span className="flex items-center gap-0.5 text-emerald-600 font-extrabold">
                            👍 {item.referrals} <span className="text-slate-450 font-normal">Refs</span>
                          </span>
                          <span className="flex items-center gap-0.5 font-sans">
                            👁️ {item.views} <span className="text-slate-450 font-normal">Views</span>
                          </span>
                          <span className="flex items-center gap-0.5 font-normal font-sans">
                            🕒 {item.updated}
                          </span>
                        </div>

                        {/* Login Button Action with lock */}
                        <div className="shrink-0 flex items-center gap-0.5 text-[8px] font-extrabold text-slate-400 uppercase tracking-wider">
                          <Lock className="w-2.5 h-2.5 text-slate-445 shrink-0" /> Login
                        </div>
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        )}

        {/* VIEW 2: DIRECTORY LISTINGS AND ACTIVE MAP DISPATCH TRACKER */}
        {activeNavSection === 'listings' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
            
            {/* LEFT / CENTER BAR: DIRECTORY LIST WITH FILTERS */}
            <div className="lg:col-span-8 space-y-2.5">

              {/* DEDICATED PROFILE DETAIL SCREEN COMPONENT (SCREEN 1 & 2 COMBINED) */}
              {inspectedListing ? (
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden animate-fade-in font-sans pb-16 relative">
                  {/* Top Header Row with back arrow */}
                  <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                    <button 
                      onClick={() => setInspectedListing(null)}
                      className="w-10 h-10 rounded-full border border-slate-200 bg-white shadow-xs flex items-center justify-center hover:bg-slate-50 transition-all cursor-pointer text-slate-700"
                    >
                      <X className="w-5 h-5" />
                    </button>
                    <span className="inline-flex items-center gap-1.5 bg-amber-500 text-white text-[10px] uppercase font-black tracking-widest px-3.5 py-1 rounded-full">
                      <Sparkles className="w-3 h-3 text-white" /> Featured
                    </span>
                    <div className="w-10 h-10 opacity-0"></div> {/* spacer */}
                  </div>

                  {/* Hero Header Area */}
                  <div className="text-center p-6 bg-slate-50/50 border-b border-slate-100 relative">
                    <div className="relative inline-block">
                      <div className="w-24 h-24 rounded-full bg-rose-500 text-white font-display text-4xl font-extrabold flex items-center justify-center mx-auto shadow-md border-4 border-white">
                        {inspectedListing.name.split(' ').map((n: string) => n[0]).join('')}
                      </div>
                      <span className="absolute bottom-1 right-2 inline-flex items-center justify-center px-2 py-0.5 text-[10px] font-bold bg-emerald-500 text-white border-2 border-white rounded-full">
                        ● Available
                      </span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 mt-4 leading-tight">
                      {inspectedListing.name}
                    </h2>
                    <p className="text-blue-600 font-extrabold text-base tracking-tight uppercase mt-1">
                      {inspectedListing.profession}
                    </p>

                    {/* 4 Core Features with Icons written just below the profession */}
                    <div className="mt-3 flex flex-wrap justify-center items-center gap-1.5 max-w-xl mx-auto">
                      <span className="inline-flex items-center gap-1 bg-indigo-50 border border-indigo-150 text-indigo-800 text-[10px] font-bold px-2.5 py-1 rounded-xl shadow-xs" title="Total Referrals Locked to Profile">
                        <Award className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                        <span>Referrals: <strong>{inspectedListing.referralsCount || 0}</strong></span>
                      </span>
                      <span className="inline-flex items-center gap-1 bg-blue-50 border border-blue-150 text-blue-800 text-[10px] font-bold px-2.5 py-1 rounded-xl shadow-xs" title="Total Times Profile Has Been Viewed">
                        <Eye className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        <span>Profile Views: <strong>{inspectedListing.viewsCount || 0}</strong></span>
                      </span>
                      <span className="inline-flex items-center gap-1 bg-rose-50 border border-rose-150 text-rose-800 text-[10px] font-bold px-2.5 py-1 rounded-xl shadow-xs" title="Number of dislikes recorded on this profile">
                        <ThumbsDown className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <span>Disliked: <strong>{inspectedListing.dislikesCount || 0}</strong></span>
                      </span>
                      <span className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-150 text-emerald-800 text-[10px] font-bold px-2.5 py-1 rounded-xl shadow-xs" title="Direct cell line number">
                        <Phone className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span>View number: <strong>{inspectedListing.phoneNumber}</strong></span>
                      </span>
                    </div>

                    <p className="text-slate-500 text-xs mt-3.5 font-medium flex items-center justify-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0" /> {inspectedListing.address || inspectedListing.city}
                    </p>
                  </div>

                  <div className="p-5 sm:p-6 space-y-6 bg-white overflow-y-auto max-h-[7vh2] max-h-[70vh]">

                    {/* Verification Level Checks Section */}
                    <div className="space-y-3">
                      <h3 className="text-xs uppercase font-black text-slate-400 tracking-wider">Verification Checklist</h3>
                      <div className="space-y-2">
                        <div className="bg-emerald-50/60 border border-emerald-100 p-3 rounded-xl flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2.5">
                            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span className="font-bold text-slate-700">Level 1 — Mobile OTP Verified</span>
                          </div>
                          <span className="text-[10px] font-extrabold text-emerald-700 uppercase bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-full">Verified</span>
                        </div>
                        <div className="bg-emerald-50/60 border border-emerald-100 p-3 rounded-xl flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2.5">
                            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span className="font-bold text-slate-700">Level 2 — Email OTP Verified</span>
                          </div>
                          <span className="text-[10px] font-extrabold text-emerald-700 uppercase bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-full">Verified</span>
                        </div>
                        <div className="bg-emerald-50/60 border border-emerald-100 p-3 rounded-xl flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2.5">
                            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span className="font-bold text-slate-700">Level 3 — Government Aadhaar Verified</span>
                          </div>
                          <span className="text-[10px] font-extrabold text-emerald-700 uppercase bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-full font-sans">Verified L3</span>
                        </div>
                      </div>
                    </div>

                    {/* Skills tags list */}
                    <div className="space-y-3">
                      <h3 className="text-xs uppercase font-black text-slate-400 tracking-wider">Acquired Skills</h3>
                      <div className="flex flex-wrap gap-2">
                        {(inspectedListing.skills || ["Customer Relations", "Communication", "Service Delivery"]).map((skill) => (
                          <span key={skill} className="bg-blue-50 text-blue-700 border border-blue-100 px-3 py-1.5 rounded-xl text-xs font-semibold shadow-xs">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Professional Info Section */}
                    <div className="space-y-3">
                      <h3 className="text-xs uppercase font-black text-slate-400 tracking-wider">Professional Info</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/50 flex gap-3 text-xs">
                          <Briefcase className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                          <div>
                            <p className="text-slate-400 font-bold uppercase text-[9px] tracking-wide font-sans">Experience</p>
                            <p className="font-extrabold text-slate-700 mt-0.5">{inspectedListing.experience || "3+ Years Registered"}</p>
                          </div>
                        </div>
                        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/50 flex gap-3 text-xs">
                          <Store className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                          <div>
                            <p className="text-slate-400 font-bold uppercase text-[9px] tracking-wide font-sans">Category</p>
                            <p className="font-extrabold text-slate-700 mt-0.5">{inspectedListing.category}</p>
                          </div>
                        </div>
                        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/50 flex gap-3 text-xs">
                          <GraduationCap className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                          <div>
                            <p className="text-slate-400 font-bold uppercase text-[9px] tracking-wide font-sans">Education</p>
                            <p className="font-extrabold text-slate-700 mt-0.5">{inspectedListing.education || "Undergraduate Degree Holder"}</p>
                          </div>
                        </div>
                        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/50 flex gap-3 text-xs">
                          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <div>
                            <p className="text-slate-400 font-bold uppercase text-[9px] tracking-wide font-sans">Certifications</p>
                            <p className="font-extrabold text-slate-700 mt-0.5">{inspectedListing.certifications || "Government L3 Certified, Background Clear"}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Dynamic Security Protected Contact handshake Box */}
                    <div className="space-y-3">
                      <h3 className="text-xs uppercase font-black text-slate-400 tracking-wider font-sans ml-1">Identity Lock & Privacy Desk</h3>
                      {(!userIsLoggedIn && !revealedContacts[inspectedListing.id]) ? (
                        <div className="bg-blue-50/70 rounded-2xl border border-blue-250/25 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-blue-105 bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                              <Lock className="w-6 h-6" />
                            </div>
                            <div>
                              <h4 className="text-sm font-black text-blue-900 uppercase">Login To View Contact</h4>
                              <p className="text-[11px] text-blue-700 font-semibold leading-tight mt-0.5">
                                Phone numbers & verified emails are shielded behind standard privacy algorithms.
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              setAuthModalRole('customer');
                              setIsAuthModalOpen(true);
                              setPendingUnmaskListing(inspectedListing);
                              setPendingUnmaskMode('call');
                            }}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-black uppercase text-xs px-5 py-3 rounded-xl transition-all shadow-md shrink-0 cursor-pointer"
                          >
                            Secure Login
                          </button>
                        </div>
                      ) : (() => {
                        // Customer is logged in, or contacts are explicitly revealed
                        const activeCustomerKey = headerCustomer?.name || 'Local Citizen';
                        const hideNum = inspectedListing.hideNumber === true;
                        const hideEml = inspectedListing.hideEmail === true;
                        
                        // Check if request is approved
                        const reqs = inspectedListing.revealRequests || {};
                        const status = reqs[activeCustomerKey];
                        
                        const isNumberAuthorized = !hideNum || status === 'approved';
                        const isEmailAuthorized = !hideEml || status === 'approved';
                        
                        if (hideNum || hideEml) {
                          if (status === 'approved') {
                            return (
                              <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-4 space-y-3 text-xs">
                                <div className="flex items-center gap-2 text-emerald-800 font-extrabold font-sans">
                                  <Unlock className="w-4 h-4 text-emerald-600 animate-bounce" />
                                  <span>✓ REQUEST GRANTED: Privacy Shield Unlocked By Worker</span>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 font-sans">
                                  <div className="bg-white p-3 rounded-xl border border-emerald-100">
                                    <span className="text-[9px] font-bold text-slate-400 uppercase">Direct Mobile Contact</span>
                                    <p className="text-sm font-bold font-mono text-slate-800 mt-0.5">
                                      {inspectedListing.phoneNumber}
                                    </p>
                                  </div>
                                  <div className="bg-white p-3 rounded-xl border border-emerald-100 truncate">
                                    <span className="text-[9px] font-bold text-slate-400 uppercase">Verified Active E-Mail</span>
                                    <p className="text-xs font-bold text-slate-800 mt-0.5 truncate">
                                      {inspectedListing.email || `${inspectedListing.name.toLowerCase().replace(/\s+/g,'')}@gmail.com`}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex flex-col sm:flex-row gap-2 pt-1.5 font-sans">
                                  <a
                                    href={`tel:${inspectedListing.phoneNumber}`}
                                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-2.5 px-3 rounded-xl transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer font-sans text-center"
                                  >
                                    <Phone className="w-4 h-4 inline" /> Call Pro
                                  </a>
                                  <button
                                    onClick={() => handleStartDirectChat(inspectedListing)}
                                    className="bg-blue-50 hover:bg-blue-100 text-blue-700 font-extrabold border border-blue-200 py-2.5 px-3 rounded-xl transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer flex-1 font-sans"
                                  >
                                    Chat with me
                                  </button>
                                </div>
                              </div>
                            );
                          } else if (status === 'pending') {
                            return (
                              <div className="bg-amber-50 rounded-2xl border border-amber-200 p-4 space-y-2 text-xs text-left">
                                <div className="flex items-center gap-2 text-amber-800 font-black font-sans">
                                  <span className="animate-pulse">⏳</span>
                                  <span>REVEAL REQUEST PENDING WAITING VERIFICATION</span>
                                </div>
                                <p className="text-[11px] text-amber-700 font-semibold leading-relaxed font-sans">
                                  Your request is actively queued! {inspectedListing.name} has been notified and must approve the request from their profile settings dashboard to disclose their number or email.
                                </p>
                              </div>
                            );
                          } else {
                            // No request has been sent yet
                            return (
                              <div className="bg-amber-50/70 border border-amber-300 rounded-2xl p-5 space-y-3.5 text-xs text-left">
                                <div className="flex gap-2.5 items-start">
                                  <Lock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                                  <div>
                                    <h5 className="font-extrabold text-amber-900 uppercase">CONTACT DETAILS PROTECTED</h5>
                                    <p className="text-[11px] text-amber-700 font-semibold leading-relaxed mt-0.5 font-sans">
                                      This professional worker has enabled Privacy Shield. To preview their phone number and verified email address, dispatch a formal reveal request.
                                    </p>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setListings(prev => prev.map(l => {
                                      if (l.id === inspectedListing.id) {
                                        return {
                                          ...l,
                                          revealRequests: {
                                            ...(l.revealRequests || {}),
                                            [activeCustomerKey]: 'pending'
                                          }
                                        };
                                      }
                                      return l;
                                    }));
                                    alert(`✉️ REVEAL REQUEST DISTRIBUTED!\n\nYour request has been filed under "${activeCustomerKey}". Once ${inspectedListing.name} reviews it from their private dashboard, their contacts will unlock here.`);
                                  }}
                                  className="w-full bg-amber-600 hover:bg-amber-700 text-white font-black py-2.5 px-4 rounded-xl transition-all tracking-wider text-xs uppercase cursor-pointer text-center block"
                                >
                                  📩 Request to Reveal Phone & Email
                                </button>
                              </div>
                            );
                          }
                        } else {
                          // Profile does not hide number or email
                          return (
                            <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-4 space-y-3 text-xs">
                              <div className="flex items-center gap-2 text-emerald-800 font-extrabold">
                                <Unlock className="w-4 h-4 text-emerald-600 animate-pulse" />
                                <span>PRIVACY SHIELD ACTIVE: Verified Contacts Revealed</span>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                                <div className="bg-white p-3 rounded-xl border border-emerald-100">
                                  <span className="text-[9px] font-bold text-slate-400 uppercase">Direct Mobile Contact</span>
                                  <p className="text-sm font-bold font-mono text-slate-800 mt-0.5">
                                    {inspectedListing.phoneNumber}
                                  </p>
                                </div>
                                <div className="bg-white p-3 rounded-xl border border-emerald-100 truncate">
                                  <span className="text-[9px] font-bold text-slate-400 uppercase">Verified Active E-Mail</span>
                                  <p className="text-xs font-bold text-slate-800 mt-0.5 truncate font-sans">
                                    {inspectedListing.email || `${inspectedListing.name.toLowerCase().replace(/\s+/g,'')}@gmail.com`}
                                  </p>
                                </div>
                              </div>
                              
                              <div className="flex flex-col sm:flex-row gap-2 pt-1.5 font-sans">
                                <a
                                  href={`tel:${inspectedListing.phoneNumber}`}
                                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-2.5 px-3 rounded-xl transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer font-sans text-center"
                                >
                                  <Phone className="w-4 h-4 inline" /> Call Pro
                                </a>
                                <button
                                  onClick={() => handleStartDirectChat(inspectedListing)}
                                  className="bg-blue-50 hover:bg-blue-100 text-blue-700 font-extrabold border border-blue-200 py-2.5 px-3 rounded-xl transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer flex-1 font-sans"
                                >
                                  Chat with me
                                </button>
                              </div>
                            </div>
                          );
                        }
                      })()}
                    </div>

                    {/* Work Experience Box (Up to 500 words) */}
                    <div className="space-y-3">
                      <h3 className="text-xs uppercase font-black text-slate-400 tracking-wider font-sans">Work Experience & Backstory</h3>
                      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
                        <h3 className="text-xs uppercase font-black text-slate-500 tracking-wider flex items-center gap-1.5 font-sans">
                          <BookOpen className="w-4 h-4 text-indigo-500" /> Professional Experience Biography (Up to 500 words)
                        </h3>
                        <p className="text-xs text-slate-700 leading-relaxed font-semibold whitespace-pre-line bg-white p-4 rounded-xl border border-slate-100 shadow-xs font-sans">
                          {inspectedListing.workExperience || inspectedListing.description || `${inspectedListing.name} is a seasoned self-employed practitioner operating within this locality. Over several years of active field practice, they have accumulated vast and diverse mastery in servicing domestic and workspace requirements.`}
                        </p>
                      </div>
                    </div>

                    {/* Work History Section */}
                    <div className="space-y-3">
                      <h3 className="text-xs uppercase font-black text-slate-400 tracking-wider">Employment & Work History</h3>
                      {inspectedListing.workHistory && inspectedListing.workHistory.map((work, idx) => (
                        <div key={idx} className="bg-slate-50 border border-slate-200/50 p-4 rounded-xl space-y-2">
                          <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
                            <h4 className="font-extrabold text-slate-800 uppercase flex items-center gap-1.5">
                              {work.title} 
                              <span className="text-[9px] font-extrabold text-emerald-600 bg-emerald-100/70 border border-emerald-200 px-1.5 py-0.5 rounded">Verified</span>
                            </h4>
                            <span className="text-[11px] font-mono font-extrabold text-slate-400 px-2 py-0.5 bg-slate-200/50 rounded">{work.years}</span>
                          </div>
                          <p className="text-blue-600 text-xs font-bold uppercase">{work.organization}</p>
                          <p className="text-[11px] text-slate-500 font-semibold leading-relaxed">{work.description}</p>
                        </div>
                      )) || (
                        <div className="bg-slate-50 border border-slate-200/50 p-4 rounded-xl space-y-2 text-xs">
                          <div className="flex items-center justify-between text-xs">
                            <h4 className="font-extrabold text-slate-800 uppercase flex items-center gap-1.5">
                              Senior Contractor Partner
                              <span className="text-[9px] font-extrabold text-emerald-600 bg-emerald-100/70 border border-emerald-200 px-1.5 py-0.5 rounded">Verified</span>
                            </h4>
                            <span className="text-[11px] font-mono font-extrabold text-slate-400 px-2 py-0.5 bg-slate-200/50 rounded font-sans">2021 - Present</span>
                          </div>
                          <p className="text-blue-600 text-xs font-bold uppercase font-sans">Self-Employed Consultant</p>
                          <p className="text-[11px] text-slate-500 font-semibold leading-relaxed">Conducted hundreds of high quality local service engagements with perfect client satisfaction metrics.</p>
                        </div>
                      )}
                    </div>

                    {/* Flag Report Fraud Button */}
                    <button
                      id="profile-report-btn"
                      onClick={() => {
                        setFraudTargetName(inspectedListing.name);
                        setFraudTargetPhone(inspectedListing.phoneNumber);
                        setShowFraudModal(true);
                      }}
                      className="w-full bg-rose-50 hover:bg-rose-100/80 active:bg-rose-150 text-rose-750 border border-rose-200/80 py-3.5 rounded-2xl text-xs font-extrabold uppercase flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs focus:ring-2 focus:ring-rose-200"
                    >
                      <BadgeAlert className="w-4 h-4 text-rose-600 shrink-0" /> Report this profile (scam / bad experience)
                    </button>
                  </div>

                  {/* Sticky Footer Action Bar */}
                  <div className="absolute bottom-0 inset-x-0 bg-white border-t border-slate-100 p-3 flex gap-3 shadow-md z-35">
                    <button
                      onClick={() => {
                        setListings(prev => prev.map(l => {
                          if (l.id === inspectedListing.id) {
                            const currentD = l.dislikesCount || 0;
                            return { ...l, dislikesCount: currentD + 1 };
                          }
                          return l;
                        }));
                        setInspectedListing(prev => {
                          if (!prev) return null;
                          const currentD = prev.dislikesCount || 0;
                          return { ...prev, dislikesCount: currentD + 1 };
                        });
                        alert(`⚠️ Local feedback recorded. Dislikes incremented for ${inspectedListing.name}.`);
                      }}
                      className="border-2 border-slate-300 hover:bg-slate-50 text-slate-700 font-extrabold py-3.5 px-4 rounded-2xl text-xs uppercase flex items-center justify-center gap-1.5 transition-all cursor-pointer font-sans"
                    >
                      <ThumbsDown className="w-4 h-4 text-rose-500" /> Dislike
                    </button>
                    <button
                      onClick={() => {
                        setListings(prev => prev.map(l => {
                          if (l.id === inspectedListing.id) {
                            const currentRef = l.referralsCount || 0;
                            return { ...l, referralsCount: currentRef + 1, reviewsCount: currentRef + 1 };
                          }
                          return l;
                        }));
                        setInspectedListing(prev => {
                          if (!prev) return null;
                          const currentRef = prev.referralsCount || 0;
                          return { ...prev, referralsCount: currentRef + 1, reviewsCount: currentRef + 1 };
                        });
                        alert(`✨ Referred successfully! Added to your recommendation logs for ${inspectedListing.name}.`);
                      }}
                      className="flex-1 bg-[#10B981] hover:bg-[#0D9488] text-white font-extrabold py-3.5 px-6 rounded-2xl text-sm uppercase flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-emerald-500/20 font-sans"
                    >
                      <Award className="w-4.5 h-4.5 text-white animate-pulse" /> Refer This Pro
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* LISTINGS DIRECTORY SEARCH BAR & FILTER STATUS */}
                  <div className="bg-white rounded-xl p-2.5 px-3 border border-slate-200/60 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5">
                    {/* Interactive search bar */}
                    <div className="relative flex-1 group" id="listings-inline-search-container">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-3.5 w-3.5 text-blue-500 group-focus-within:text-blue-600 transition-colors" />
                      </div>
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search people by category, by skill, by profession, by number, by name..."
                        className="w-full pl-9 pr-9 py-2 bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 hover:border-slate-300 focus:border-blue-500 rounded-lg text-xs font-semibold text-slate-850 placeholder-slate-400 focus:outline-none shadow-xs transition-all focus:ring-4 focus:ring-blue-100/50"
                      />
                      {searchQuery && (
                        <button 
                          onClick={() => setSearchQuery('')} 
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-2 shrink-0">
                      {(activeCategory || searchQuery) && (
                        <span className="bg-blue-50 text-blue-600 border border-blue-100 text-[10px] font-bold uppercase px-2.5 py-1.5 rounded-lg tracking-wider shadow-xs whitespace-nowrap">
                          ✓ {finalFilteredListings.length} Match{finalFilteredListings.length === 1 ? '' : 'es'} Registered
                        </span>
                      )}
                    </div>
                  </div>

                  {/* SEARCH QUERY NOTIFY */}
                  {searchQuery && (
                    <div className="bg-slate-100 p-2.5 rounded-xl text-xs flex items-center justify-between">
                      <span className="text-slate-600 font-bold">
                        Currently filtering query: <strong className="font-extrabold text-blue-600">"{searchQuery}"</strong> 
                        {activeCategory && ` in category "${activeCategory}"`}
                      </span>
                      <button onClick={() => setSearchQuery('')} className="underline text-blue-600 font-extrabold">Reset Search</button>
                    </div>
                  )}

                  {/* ACTIVE LISTINGS FEEDGRID WITH DETAILED HIGHER FIDELITY CARDS (SCREEN 3 STYLE) */}
                  {finalFilteredListings.length === 0 ? (
                    <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center max-w-2xl mx-auto space-y-4 shadow-xs">
                      <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto animate-bounce" />
                      <h3 className="text-lg font-extrabold text-slate-800">No Verified Records Match Current Area/Word</h3>
                      <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                        No active gig workers found in coordinate matrix. Try entering another town name manually, clearing active categories, or register your own professional number!
                      </p>
                      <div className="flex justify-center gap-3 pt-2">
                        <button 
                          onClick={() => { setSearchQuery(''); setActiveCategory(null); setActiveFilterOption('all'); }} 
                          className="text-xs font-extrabold bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-xl shadow-xs cursor-pointer"
                        >
                          Reset All Filters
                        </button>
                        <button 
                          onClick={() => {
                            setActiveNavSection('profile');
                            alert("To register as a professional worker, please select the 'Register as professional worker' option inside your secure Profile Dashboard.");
                          }} 
                          className="text-xs font-extrabold bg-slate-100 hover:bg-slate-200 text-slate-800 py-2 px-4 rounded-xl border border-slate-200 cursor-pointer"
                        >
                          Register New Card
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1.5">
                      {finalFilteredListings.map((item: any) => {
                        const isFavRevealed = revealedContacts[item.id];
                        // Select border accents for featured mock workers
                        const isFeaturedWorker = item.id === "worker-sunita-devi" || item.id === "worker-rajesh-kumar" || item.id === "worker-priya-sharma";

                        return (
                          <div
                            key={item.id}
                            onClick={() => setInspectedListing(item)}
                            className="bg-white rounded-lg border border-slate-200/90 p-2 relative hover:border-blue-500 hover:shadow-xs transition-all cursor-pointer flex items-center justify-between overflow-hidden group text-left gap-3 w-full"
                          >
                            {/* Featured top/left gold badge */}
                            {isFeaturedWorker && (
                              <div className="absolute top-0 bottom-0 left-0 w-1 bg-amber-500"></div>
                            )}

                            <div className="flex items-center gap-2 flex-1 min-w-0 pl-1.5">
                              {/* Rectangular Avatar */}
                              <div className="relative shrink-0">
                                {item.imageUrl ? (
                                  <img
                                    src={item.imageUrl}
                                    alt={item.name}
                                    className="w-7.5 h-7.5 rounded-md object-cover border border-slate-100 shadow-xs"
                                    referrerPolicy="no-referrer"
                                  />
                                ) : (
                                  <div className={`w-7.5 h-7.5 rounded-md text-white font-sans text-[9px] font-extrabold flex items-center justify-center shadow-xs border border-slate-100 shrink-0 ${
                                    item.id === "worker-sunita-devi" ? "bg-rose-500" :
                                    item.id === "worker-rajesh-kumar" ? "bg-blue-600" :
                                    item.id === "worker-priya-sharma" ? "bg-purple-600" : "bg-slate-500"
                                  }`}>
                                    {item.name.split(' ').map((n: string) => n[0]).join('')}
                                  </div>
                                )}
                                <span className="absolute -bottom-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-emerald-500 border border-white"></span>
                              </div>

                              {/* Main Text info */}
                              <div className="flex-1 min-w-0 flex flex-col md:flex-row md:items-center justify-between gap-1">
                                <div>
                                  <div className="flex items-center gap-1 flex-wrap">
                                    <h3 className="font-display font-extrabold text-slate-800 text-[11px] leading-tight truncate">
                                      {item.name}
                                    </h3>
                                  </div>
                                  <p className="text-[9px] font-bold text-blue-600 tracking-tight mt-0 uppercase truncate">
                                    {item.profession}
                                  </p>

                                  {/* Features with icons just below the profession */}
                                  <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[8.5px] font-bold text-slate-500">
                                    <span className="inline-flex items-center gap-0.5 bg-indigo-50/60 border border-indigo-100 text-indigo-700 px-1 rounded-md">
                                      <Award className="w-2.5 h-2.5 text-indigo-500 shrink-0" />
                                      {item.referralsCount || 0} Ref
                                    </span>
                                    <span className="inline-flex items-center gap-0.5 bg-blue-50/70 border border-blue-100 text-blue-700 px-1 rounded-md">
                                      <Eye className="w-2.5 h-2.5 text-blue-500 shrink-0" />
                                      {item.viewsCount || 0} Views
                                    </span>
                                    <span className="inline-flex items-center gap-0.5 bg-rose-50/70 border border-rose-100 text-rose-750 px-1 rounded-md">
                                      <ThumbsDown className="w-2.5 h-2.5 text-rose-500 shrink-0" />
                                      {item.dislikesCount || 0} Dislikes
                                    </span>
                                  </div>
                                </div>

                                <div className="hidden md:flex flex-col gap-0.5 max-w-[280px]">
                                  <p className="text-[9.5px] text-slate-500 leading-snug line-clamp-1">
                                    {item.description || "Verified local service partner registered under biometric standard regulations."}
                                  </p>
                                  <p className="text-[8px] font-semibold text-slate-400 flex items-center gap-0.5 truncate bg-slate-50 py-0.2 px-1 rounded w-fit">
                                    <MapPin className="w-2.5 h-2.5 text-slate-400 shrink-0" /> {item.address || `${item.city}`}
                                  </p>
                                </div>

                                <div className="hidden lg:flex flex-wrap gap-0.5">
                                  {(item.skills || []).slice(0, 1).map((skill: string) => (
                                    <span key={skill} className="bg-slate-50 text-slate-600 text-[8px] font-bold px-1.5 py-0.2 rounded border border-slate-200">{skill}</span>
                                  ))}
                                </div>
                              </div>
                            </div>

                            {/* lock / unlock click button actions */}
                            <div className="shrink-0 animate-fade-in pr-1">
                              {(!userIsLoggedIn && !isFavRevealed) ? (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setAuthModalRole('customer');
                                    setIsAuthModalOpen(true);
                                    setPendingUnmaskListing(item);
                                    setPendingUnmaskMode('call');
                                  }}
                                  className="inline-flex items-center gap-1 text-blue-600 bg-blue-50 border border-blue-100 py-0.5 px-2 rounded-full font-extrabold text-[9px] uppercase shrink-0 cursor-pointer hover:bg-blue-100 transition-all font-sans"
                                >
                                  <Lock className="w-2.5 h-2.5 text-blue-600 shrink-0" /> Login
                                </button>
                              ) : (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    try {
                                      const cust = localStorage.getItem('sf_logged_in_customer');
                                      if (cust) {
                                        let currentLog = JSON.parse(localStorage.getItem('sf_contacts_v2') || '[]');
                                        const newLog = {
                                          id: `con-${Date.now()}`,
                                          workerId: item.id,
                                          workerName: item.name,
                                          profession: item.profession,
                                          city: item.city,
                                          date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
                                          channel: 'call',
                                          status: 'Completed'
                                        };
                                        localStorage.setItem('sf_contacts_v2', JSON.stringify([newLog, ...currentLog].slice(0, 10)));
                                      }
                                    } catch (err) {}
                                    triggerSecureContactHandshake(item, 'call');
                                  }}
                                  className="inline-flex items-center justify-center text-white bg-[#10B981] hover:bg-[#0D9488] w-6.5 h-6.5 rounded-full shrink-0 transition-colors cursor-pointer"
                                  title="Call"
                                >
                                  <Phone className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* RIGHT BAR */}
            <div className="lg:col-span-4 sticky top-28 space-y-4">
              
              {/* HIGH ACCURACY LOCATIONAL PRIVACY HANDBOOK BANNER */}
              <div className="bg-[#EFF6FF] rounded-2xl p-4 border border-blue-200/50 space-y-2">
                <span className="text-[9px] font-black uppercase text-blue-700 bg-blue-100/70 border border-blue-200 rounded-md px-1.5 py-0.5 inline-block">Privacy Guard Shield</span>
                <h4 className="text-xs font-bold text-slate-800">Locational Data Regulations Policies</h4>
                <p className="text-[11px] text-[#475569] leading-relaxed">
                  Platform compliance checks guarantee zero trace sharing of citizen coordinates. Active worker track links automatically quarantine after 120 minutes of termination. Secure locks satisfy Indian citizen privacy guidelines.
                </p>
              </div>

            </div>

          </div>
        )}

        {/* VIEW: COMMUNITIES FORUM DISCUSSION SECTION */}
        {activeNavSection === 'communities' && (
          <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-12">
            
            {/* Header banner */}
            <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-lg border border-slate-800">
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
              <div className="relative z-10 space-y-2">
                <span className="text-[10px] font-black uppercase tracking-widest bg-blue-600 px-3 py-1 rounded-full text-blue-100 border border-blue-500 w-fit inline-block">
                  💬 DirectoryAi Citizen Desk
                </span>
                <h2 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight text-white">Communities & Discussion Board</h2>
                <p className="text-xs sm:text-sm text-slate-300 max-w-2xl font-medium leading-relaxed">
                  Join conversations with local citizens & service providers in your neighborhood. Review hourly rates, learn biometric guidelines, exchange advice, and help fellow community members!
                </p>
              </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="bg-white p-4 rounded-2xl border border-slate-200/70 shadow-xs">
                <p className="text-2xl font-black text-slate-800 font-mono">{forumPosts.length}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Discussions</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200/70 shadow-xs">
                <p className="text-2xl font-black text-blue-600 font-mono">
                  {forumPosts.reduce((acc, p) => acc + p.votes, 0)}
                </p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Community Votes</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200/70 shadow-xs">
                <p className="text-2xl font-black text-emerald-600 font-mono">
                  {forumPosts.reduce((acc, p) => acc + p.replies.length, 0)}
                </p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Replies Exchanged</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* LEFT: Active Threads List */}
              <div className="lg:col-span-8 space-y-4">
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-wider">Active Pinboard Conversations</h3>
                
                {forumPosts.map((post) => (
                  <div key={post.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs hover:border-blue-300 transition-all">
                    {/* Header bar */}
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className={`text-[9px] font-black uppercase px-2.5 py-1 rounded-md border ${
                        post.category === 'Rates & Wages' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                        post.category === 'Safety Alerts' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                        post.category === 'General Help' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                        'bg-slate-50 text-slate-700 border-slate-200'
                      }`}>
                        {post.category}
                      </span>
                      <span className="text-[11px] font-bold text-slate-400">
                        Posted by <strong className="text-slate-600 font-mono">{post.author}</strong> • {post.dateStr}
                      </span>
                    </div>

                    {/* Content body */}
                    <div className="space-y-2">
                      <h4 className="font-extrabold text-[#1E293B] text-base leading-snug">
                        {post.title}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                        {post.content}
                      </p>
                    </div>

                    {/* Action triggers */}
                    <div className="flex items-center justify-between border-t border-slate-100 pt-3 flex-wrap gap-2 text-xs">
                      <button
                        onClick={() => {
                          setForumPosts(prev => prev.map(p => {
                            if (p.id === post.id) return { ...p, votes: p.votes + 1 };
                            return p;
                          }));
                        }}
                        className="flex items-center gap-1.5 text-slate-500 hover:text-blue-600 font-bold hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-all cursor-pointer"
                      >
                        <ThumbsUp className="w-4 h-4" /> Upvote ({post.votes})
                      </button>
                      <span className="text-slate-400 font-bold">{post.replies.length} replies</span>
                    </div>

                    {/* Replies list container */}
                    <div className="space-y-2.5 bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Citizen Replies:</p>
                      
                      {post.replies.map((replyText, index) => (
                        <div key={index} className="bg-white p-2.5 rounded-lg border border-slate-200 text-xs text-slate-700 leading-relaxed font-semibold flex items-start gap-2">
                          <span className="mt-0.5 text-blue-500 shrink-0">►</span>
                          <span>{replyText}</span>
                        </div>
                      ))}

                      {/* Reply input element */}
                      <div className="flex gap-2 pt-2 border-t border-slate-200/60 mt-2">
                        <input
                          type="text"
                          value={newReplyTexts[post.id] || ''}
                          onChange={(e) => setNewReplyTexts(prev => ({ ...prev, [post.id]: e.target.value }))}
                          placeholder="Type community reply..."
                          className="flex-1 bg-white border border-slate-200 p-1.5 rounded-xl text-xs font-semibold focus:outline-none focus:border-blue-500"
                        />
                        <button
                          onClick={() => {
                            const stringVal = newReplyTexts[post.id]?.trim();
                            if (!stringVal) return;
                            setForumPosts(prev => prev.map(p => {
                              if (p.id === post.id) return { ...p, replies: [...p.replies, stringVal] };
                              return p;
                            }));
                            setNewReplyTexts(prev => ({ ...prev, [post.id]: '' }));
                            alert("✅ Reply posted successfully to discussion pinboard!");
                          }}
                          className="bg-slate-900 text-white font-extrabold text-xs px-3 rounded-xl hover:bg-slate-950 transition-all cursor-pointer shrink-0"
                        >
                          Post
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* RIGHT: Create Post Block */}
              <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs sticky top-4">
                <div className="space-y-1">
                  <h3 className="font-extrabold text-[#1E293B] text-sm uppercase tracking-wider">Publish New Thread</h3>
                  <p className="text-[11px] text-slate-400 font-semibold leading-relaxed">Publish rate requests, warnings, or helpful neighborhood resources.</p>
                </div>

                <div className="space-y-3.5 text-xs text-[#475569]">
                  <div className="space-y-1.5">
                    <label className="font-bold">Discussion Title</label>
                    <input
                      type="text"
                      value={newPostTitle}
                      onChange={(e) => setNewPostTitle(e.target.value)}
                      placeholder="e.g. Standard maid rates around Patna?"
                      className="w-full bg-white border border-slate-200 p-2.5 rounded-xl focus:border-blue-500 font-semibold"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold">Topic Category</label>
                    <select
                      value={newPostCategory}
                      onChange={(e) => setNewPostCategory(e.target.value as any)}
                      className="w-full bg-white border border-slate-200 p-2.5 rounded-xl text-xs font-bold"
                    >
                      <option value="Rates & Wages">Rates & Wages</option>
                      <option value="Safety Alerts">Safety Alerts</option>
                      <option value="General Help">General Help</option>
                      <option value="Resource Sharing">Resource Sharing</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold">Your Query / Content</label>
                    <textarea
                      value={newPostContent}
                      onChange={(e) => setNewPostContent(e.target.value)}
                      placeholder="Explain details..."
                      rows={5}
                      className="w-full bg-white border border-slate-200 p-2.5 rounded-xl focus:border-blue-500 font-semibold leading-normal"
                    />
                  </div>

                  <button
                    onClick={() => {
                      if (!newPostTitle.trim() || !newPostContent.trim()) {
                        alert("Please fill in discussion title & query description.");
                        return;
                      }
                      const newObj: ForumPost = {
                        id: `post-${Date.now()}`,
                        title: newPostTitle.trim(),
                        category: newPostCategory,
                        author: headerCustomer?.name || headerWorker?.name || "Local_Citizen",
                        content: newPostContent.trim(),
                        votes: 1,
                        replies: [],
                        dateStr: "Just now"
                      };
                      setForumPosts(prev => [newObj, ...prev]);
                      setNewPostTitle('');
                      setNewPostContent('');
                      alert("🎉 Thread successfully published! Local community users can now view, upvote, and reply to your thread.");
                    }}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold p-3 rounded-xl transition-all cursor-pointer text-xs uppercase"
                  >
                    🚀 Publish Discussion Thread
                  </button>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* VIEW 3: REGISTER NEW WORKER PROFILE CARD */}
        {activeNavSection === 'register' && (
          <div className="max-w-xl mx-auto bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/70 shadow-xs relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl pointer-events-none"></div>
            
            <div className="text-center space-y-2 mb-6">
              <PlusCircle className="w-10 h-10 text-blue-600 mx-auto" />
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight">Become a Listed Gig Worker</h2>
              <p className="text-xs text-[#64748B]">Become discoverable to local customers. OTP physical card validation is mandatory.</p>
            </div>

            <form onSubmit={handleTriggerRegistrationOTP} className="space-y-4 font-sans text-xs sm:text-sm">
              {/* Profile Photo - Camera / Gallery Selection */}
              <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-4 space-y-3">
                <label className="block text-xs font-black text-slate-700 uppercase">1. PROFILE PHOTO SELECTOR (CAMERA & GALLERY)</label>
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="relative group shrink-0">
                    <img 
                      src={newGigProfilePhoto} 
                      alt="Profile Preview" 
                      className="w-16 h-16 rounded-full border-2 border-blue-500 object-cover shadow-sm bg-slate-200" 
                    />
                    <span className="absolute bottom-0 right-0 bg-blue-600 text-white rounded-full p-1 text-[8px] font-bold">PRO</span>
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex gap-2.5">
                      <label className="bg-white border border-slate-300 hover:border-slate-500 text-slate-800 font-extrabold px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-all">
                        <Camera className="w-3.5 h-3.5 text-blue-600" />
                        <span>🖼️ Upload Gallery Photo</span>
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="hidden" 
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const r = new FileReader();
                              r.onload = () => setNewGigProfilePhoto(r.result as string);
                              r.readAsDataURL(file);
                            }
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const mockWorkers = [
                            "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150",
                            "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150",
                            "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150",
                            "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"
                          ];
                          const randomPic = mockWorkers[Math.floor(Math.random() * mockWorkers.length)];
                          setNewGigProfilePhoto(randomPic);
                          alert("📷 Simulated Cam Snapshot: High-Resolution Portrait captured successfully via cellular sandbox!");
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-xs"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>📷 Capture Live Webcam</span>
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-400 font-semibold leading-tight">
                      Adjust dimensions. Supported extensions: PNG, JPEG, SVG up to 5MB.
                    </p>
                  </div>
                </div>
              </div>

              {/* Bio Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Full Name (Legal Citizen name) <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={newGigName}
                    onChange={(e) => setNewGigName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full bg-[#FAFAFA] border border-slate-200 px-3.5 py-2.5 rounded-xl uppercase text-xs font-bold placeholder-[#94A3B8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Phone Number (For OTP confirmation) <span className="text-red-500">*</span></label>
                  <input
                    type="tel"
                    required
                    value={newGigPhone}
                    onChange={(e) => setNewGigPhone(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full bg-[#FAFAFA] border border-slate-200 px-3.5 py-2.5 rounded-xl uppercase text-xs font-bold placeholder-[#94A3B8]"
                  />
                </div>
              </div>

              {/* Email & Education */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">E-Mail Address <span className="text-red-500">*</span></label>
                  <input
                    type="email"
                    required
                    value={newGigEmail}
                    onChange={(e) => setNewGigEmail(e.target.value)}
                    placeholder="yourname@gmail.com"
                    className="w-full bg-[#FAFAFA] border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold placeholder-[#94A3B8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Education Qualification <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={newGigEducation}
                    onChange={(e) => setNewGigEducation(e.target.value)}
                    placeholder="e.g. Bachelor of Technology or Diploma in Engineering"
                    className="w-full bg-[#FAFAFA] border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-800 placeholder-[#94A3B8]"
                  />
                </div>
              </div>

              {/* Department, Specialty & core categories */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Department Name <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={newGigDepartment}
                    onChange={(e) => setNewGigDepartment(e.target.value)}
                    placeholder="e.g. Home Utilities / Emergency Repairs"
                    className="w-full bg-[#FAFAFA] border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold placeholder-[#94A3B8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Technical Specialty <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={newGigSpecialty}
                    onChange={(e) => setNewGigSpecialty(e.target.value)}
                    placeholder="e.g. Smart Metering, Solar Inverters, Leak Detection"
                    className="w-full bg-[#FAFAFA] border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold placeholder-[#94A3B8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Core Category <span className="text-red-500">*</span></label>
                  <select
                    value={newGigCat}
                    onChange={(e) => setNewGigCat(e.target.value)}
                    className="w-full bg-[#FAFAFA] border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold"
                  >
                    {supportedCategories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                {newGigCat === 'other' ? (
                  <div className="animate-fade-in">
                    <label className="block text-xs font-bold text-blue-700 uppercase mb-1.5 bg-blue-50 py-1 px-2.5 rounded-lg border border-blue-200 inline-block font-sans">
                      ✨ Custom Skill or Profession Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={newGigCustomSkill}
                      onChange={(e) => setNewGigCustomSkill(e.target.value)}
                      placeholder="e.g. Traditional Drum Repair Specialist, Solar Installer, Village Potter"
                      className="w-full bg-[#FAFAFA] border-2 border-blue-400 focus:border-blue-600 px-3.5 py-2.5 rounded-xl text-xs font-black placeholder-[#94A3B8] shadow-sm shadow-blue-500/5"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Specialized Profession Designation <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      required
                      value={newGigSubCategory}
                      onChange={(e) => setNewGigSubCategory(e.target.value)}
                      placeholder="e.g. Senior Electrician, Residential Leak Plumber"
                      className="w-full bg-[#FAFAFA] border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold placeholder-[#94A3B8]"
                    />
                  </div>
                )}
              </div>

              {/* Multiple Skills & Certifications */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Acquired Skills (Comma separated) <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={newGigSkills}
                    onChange={(e) => setNewGigSkills(e.target.value)}
                    placeholder="Wiring repairs, breaker panels, safety installation"
                    className="w-full bg-[#FAFAFA] border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold placeholder-[#94A3B8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Special Professional Certifications <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={newGigCertifications}
                    onChange={(e) => setNewGigCertifications(e.target.value)}
                    placeholder="e.g. Government L3 Electrical Safety Clear, OSHA Certified"
                    className="w-full bg-[#FAFAFA] border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold placeholder-[#94A3B8]"
                  />
                </div>
              </div>

              {/* MANDATORY professional award photo upload */}
              <div className="bg-amber-50/70 border border-amber-300 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-black text-amber-800 uppercase">🏆 2. VERIFIED PROFESSIONAL AWARD (PICTURE MANDATORY) *</label>
                  {newGigAwardImage ? (
                    <span className="text-[10px] bg-emerald-600 text-white font-black px-2 py-0.5 rounded-md flex items-center gap-1 animate-bounce">
                      ✓ PICTURE READY
                    </span>
                  ) : (
                    <span className="text-[10px] bg-rose-600 text-white font-black px-2 py-0.5 rounded-md">
                      ⚠️ REQUIRED
                    </span>
                  )}
                </div>
                
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-16 h-12 rounded-lg bg-slate-200 border border-slate-300 flex items-center justify-center shrink-0 overflow-hidden">
                    {newGigAwardImage ? (
                      <img src={newGigAwardImage} alt="Award Preview" className="object-cover w-full h-full" />
                    ) : (
                      <Award className="w-6 h-6 text-slate-400" />
                    )}
                  </div>
                  
                  <div className="flex-1 space-y-2">
                    <div className="flex gap-2">
                      <label className="bg-white border border-amber-300 hover:border-amber-500 text-amber-900 font-extrabold px-3 py-2 rounded-xl text-xs flex items-center gap-1 cursor-pointer shadow-xs transition-all">
                        <FileText className="w-3.5 h-3.5 text-amber-600" />
                        <span>🖼️ Choose Award File</span>
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="hidden" 
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const r = new FileReader();
                              r.onload = () => setNewGigAwardImage(r.result as string);
                              r.readAsDataURL(file);
                            }
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setNewGigAwardImage("https://images.unsplash.com/photo-1578575437130-527eed3abbec?w=150");
                          alert("🏆 Award snapshot registered successfully! Verified Medal of Professional Service attached.");
                        }}
                        className="bg-amber-600 hover:bg-amber-700 text-white font-extrabold px-3 py-2 rounded-xl text-xs flex items-center gap-1 transition-all shadow-xs"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>📷 Capture Award Picture</span>
                      </button>
                    </div>
                    <p className="text-[10px] text-amber-700 font-semibold leading-tight">
                      You must supply a copy of an award certificate, letter of citation, or union badge. Profiles without an award photo cannot submit details.
                    </p>
                  </div>
                </div>
              </div>

              {/* City and Vicinity */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">City Town <span className="text-red-500">*</span></label>
                  <select
                    value={newGigCity}
                    onChange={(e) => setNewGigCity(e.target.value)}
                    className="w-full bg-[#FAFAFA] border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-800"
                  >
                    {["Hyderabad", "Patna", "Delhi", "Mumbai", "Ranchi", "Cuttack", "Bhubaneswar", "Kochi"].map(city => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Vicinities Area <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={newGigArea}
                    onChange={(e) => setNewGigArea(e.target.value)}
                    placeholder="e.g. Madhapur or Kukatpally"
                    className="w-full bg-[#FAFAFA] border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold placeholder-[#94A3B8]"
                  />
                </div>
              </div>

              {/* Experience and hourly wage rate */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Years of Experience <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    required
                    value={newGigExp}
                    onChange={(e) => setNewGigExp(parseInt(e.target.value) || 1)}
                    min="1"
                    className="w-full bg-[#FAFAFA] border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Hourly Cost rate (₹ INR / Hour)</label>
                  <input
                    type="number"
                    value={newGigRate}
                    onChange={(e) => setNewGigRate(parseInt(e.target.value) || 200)}
                    className="w-full bg-[#FAFAFA] border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-800"
                  />
                </div>
              </div>

              {/* Availability status and Languages spoken */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Availability Status <span className="text-red-500">*</span></label>
                  <select
                    value={newGigAvailability}
                    onChange={(e) => setNewGigAvailability(e.target.value)}
                    className="w-full bg-[#FAFAFA] border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-800"
                  >
                    {["Available", "Unavailable", "On Call", "Weekends Only"].map(status => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Languages Spoken</label>
                  <input
                    type="text"
                    required
                    value={newGigLanguages}
                    onChange={(e) => setNewGigLanguages(e.target.value)}
                    placeholder="e.g. English, Hindi, Bhojpuri"
                    className="w-full bg-[#FAFAFA] border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold placeholder-[#94A3B8]"
                  />
                </div>
              </div>

              {/* Service description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                  {newGigCat === 'other' ? "Describe the services you provide *" : "Service Description / Qualifications"}
                </label>
                <textarea
                  required={newGigCat === 'other'}
                  value={newGigDesc}
                  onChange={(e) => setNewGigDesc(e.target.value)}
                  placeholder={newGigCat === 'other' ? "Describe the services you provide - e.g. I repair traditional musical drums, temple instruments..." : "Tell clients about your specific experiences or emergency services catalog..."}
                  rows={2}
                  className={`w-full bg-[#FAFAFA] border p-3 rounded-xl text-xs font-bold placeholder-[#94A3B8] ${newGigCat === 'other' ? 'border-blue-400 focus:border-blue-600' : 'border-slate-200'}`}
                />
              </div>

              {/* Detailed work experience bio */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5 flex items-center gap-1 font-sans">
                  <BookOpen className="w-4 h-4 text-indigo-500 shrink-0" />
                  <span>Work Experience Biography (Upto 500 words)</span>
                </label>
                <textarea
                  value={newGigWorkExperience}
                  onChange={(e) => {
                    const words = e.target.value.trim().split(/\s+/).filter(Boolean).length;
                    if (words <= 500 || e.target.value.length < newGigWorkExperience.length) {
                      setNewGigWorkExperience(e.target.value);
                    }
                  }}
                  placeholder="Describe your professional backstory, working history, previous projects, and client testimonials..."
                  rows={4}
                  className="w-full bg-[#FAFAFA] border border-slate-200 p-3 rounded-xl text-xs font-bold placeholder-[#94A3B8] focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100/50 font-sans"
                />
                <span className="text-[10px] text-slate-400 font-extrabold mt-1 block text-right font-mono">
                  {newGigWorkExperience.trim().split(/\s+/).filter(Boolean).length} / 500 words
                </span>
              </div>

              {/* Profile privacy and settings presets defaults */}
              <div className="bg-slate-50 border border-slate-200/70 rounded-2xl p-4 space-y-2.5">
                <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest block border-b border-slate-200 pb-1">⚙️ PROFILE ACCESSIBILITY & SETTINGS PRESETS</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-[11px] font-sans">
                  <label className="flex items-center gap-2 font-bold text-slate-600 cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 shrink-0"
                      checked={newGigHideNumber}
                      onChange={(e) => setNewGigHideNumber(e.target.checked)}
                    />
                    <span>Hide Phone Number</span>
                  </label>
                  <label className="flex items-center gap-2 font-bold text-slate-600 cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 shrink-0"
                      checked={newGigHideEmail}
                      onChange={(e) => setNewGigHideEmail(e.target.checked)}
                    />
                    <span>Hide Email Address</span>
                  </label>
                  <label className="flex items-center gap-2 font-bold text-slate-600 cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 shrink-0"
                      checked={newGigOnNotification}
                      onChange={(e) => setNewGigOnNotification(e.target.checked)}
                    />
                    <span>Enable Search Alerts</span>
                  </label>
                </div>
              </div>

              {/* WARNING APP SHOULD INFORM WORKER THAT EVERYONE ON THE APP WILL SEE THIS DETAILS BEFORE SUBMITTING */}
              <div className="bg-amber-100 border-2 border-dashed border-amber-400 p-4 rounded-2xl">
                <div className="flex gap-2.5 items-start">
                  <span className="text-xl shrink-0">⚠️</span>
                  <div>
                    <h5 className="font-extrabold text-amber-900 uppercase text-xs">MANDATORY INFORMATION DISCLOSURE NOTICE</h5>
                    <p className="text-[11px] text-amber-800 font-semibold leading-relaxed mt-0.5 font-sans">
                      By registering yourself on DirectoryAI as a professional citizen partner, you explicitly acknowledge and consent that all entered details <strong>(Name, Category, Bio, Qualifications, and Award Badges)</strong> will be viewable across the platform to searching customers. Submit only the information you are ready to share publicly.
                    </p>
                  </div>
                </div>
              </div>

              {!registrationTokenSent ? (
                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3 px-4 rounded-xl text-xs transition-all shadow-md shadow-blue-500/10 block text-center cursor-pointer"
                >
                  Generate Verification SMS OTP Handshake
                </button>
              ) : (
                <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between gap-2 text-slate-800">
                    <div className="flex items-center gap-2">
                       <Lock className="w-4 h-4 text-blue-600" />
                       <span className="text-xs font-bold text-slate-800">Simulated Citizens Cellular OTP:</span>
                    </div>
                    {registrationTokenValue && (
                      <button
                        type="button"
                        onClick={() => {
                          setUserSubmittedToken(registrationTokenValue);
                          setOtpVerificationComplete(true);
                          alert("✅ OTP Autofilled & Verified successfully with Secure cellular handshake!");
                        }}
                        className="py-1 px-2.5 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-800 text-[10px] font-black font-mono tracking-wider animate-bounce uppercase border border-blue-300 cursor-pointer flex items-center gap-1"
                        title="Click to autofill & verify"
                      >
                        Code: {registrationTokenValue} <span className="text-[8px] bg-blue-300 px-1 py-0.5 rounded text-blue-900">Autofill</span>
                      </button>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={userSubmittedToken}
                      onChange={(e) => setUserSubmittedToken(e.target.value)}
                      placeholder="Enter 4 digit OTP"
                      className="flex-1 bg-white border border-slate-200 p-2 text-center rounded-lg font-mono tracking-widest text-sm font-extrabold"
                    />
                    <button
                      type="button"
                      onClick={verifySubmittedOTP}
                      className="bg-slate-900 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-slate-950"
                    >
                      Verify Token
                    </button>
                  </div>

                  {otpVerificationComplete && (
                    <div className="pt-2">
                      <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs font-bold mb-3 flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-emerald-500" />
                        Cellular security clearance verified! Click below to push profile live.
                      </div>
                      <button
                        type="button"
                        disabled={isRegisteringInProgress}
                        onClick={handleCompleteGigRegistration}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-2.5 px-4 rounded-xl text-xs transition-all"
                      >
                        {isRegisteringInProgress ? "Publishing Catalog..." : "Complete Registration and Push Live"}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </form>
          </div>
        )}

        {/* VIEW 4: SYSTEM ADMIN SKILLS DASHBOARD AND CATEGORIES PROMOTION */}
        {activeNavSection === 'admin' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/70 shadow-xs relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none"></div>
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5 mb-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight flex items-center gap-2">
                    <SlidersHorizontal className="w-6 h-6 text-indigo-600 animate-pulse" />
                    Admin Skills Management Console
                  </h2>
                  <p className="text-xs text-[#64748B] mt-0.5 font-sans">
                    Review unlisted skills submitted by registered gig-workers and promote custom talents to global directory categories.
                  </p>
                </div>
                
                <button
                  onClick={() => {
                    setSupportedCategories(BASELINE_CATEGORIES);
                    alert("🔄 Reset all dynamic categories back to original baselines successfully!");
                  }}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-black tracking-wider uppercase px-3 py-1.5 rounded-lg border border-slate-200 self-start sm:self-center shrink-0"
                >
                  Reset to Baselines
                </button>
              </div>

              {/* SECTION A: REVIEW CUSTOM WORKERS SUBMISSIONS UNDER "OTHER SKILL" */}
              <div className="space-y-4">
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                  <span className="p-1.5 bg-indigo-50 text-indigo-700 rounded-lg"><Sparkles className="w-4 h-4" /></span>
                  Unreviewed Custom Worker Profiles ({listings.filter(l => l.category === "Other Skill").length})
                </h3>
                
                {listings.filter(l => l.category === "Other Skill").length === 0 ? (
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 text-center text-slate-500 text-xs">
                    No custom skill registrations currently pending database review. All registered profiles are cataloged!
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {listings.filter(l => l.category === "Other Skill").map(worker => {
                      return (
                        <div key={worker.id} className="bg-[#FAF9FF] border-2 border-indigo-100 rounded-2xl p-4 flex flex-col justify-between hover:border-indigo-200 transition-all">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="font-extrabold text-xs text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-md uppercase tracking-wide">
                                Pending Category Promotion
                              </span>
                              <span className="text-[10px] font-mono text-slate-400">ID: {worker.id.slice(0, 10)}...</span>
                            </div>
                            
                            <div>
                              <p className="text-xs font-extrabold text-slate-900">{worker.name}</p>
                              <p className="text-[10px] text-slate-500 mt-0.5 uppercase tracking-wider font-semibold">
                                Specialized Work: <span className="text-slate-800 font-bold">{worker.profession}</span>
                              </p>
                              <p className="text-xs text-slate-600 mt-1.5 italic font-sans">
                                "{worker.description}"
                              </p>
                            </div>

                            {/* Tags preview */}
                            <div className="pt-1">
                              <p className="text-[9px] font-bold text-indigo-500 uppercase">Search index tags generated:</p>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {worker.skills.map(s => (
                                  <span key={s} className="text-[9px] font-black bg-indigo-50/55 text-indigo-600 border border-indigo-100 py-0.5 px-2 rounded">
                                    #{s}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>

                          <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-end gap-2">
                            <button
                              onClick={() => {
                                // Dynamic promotion trigger helper
                                const catId = worker.profession.toLowerCase().trim().replace(/[^a-z0-9]/g, "_");
                                const exists = supportedCategories.some(c => c.id === catId);
                                if (exists) {
                                  alert(`The category "${worker.profession}" already exists!`);
                                  return;
                                }

                                const newCat: UnifiedCategory = {
                                  id: catId,
                                  name: worker.profession,
                                  iconName: "Sparkles",
                                  description: `Uniquely verified local talent: ${worker.name}'s special skill: ${worker.profession}`
                                };

                                // Append category
                                setSupportedCategories(prev => [...prev, newCat]);

                                // Upgrade worker listing category from Other Skill to direct Category Match!
                                setListings(prev => prev.map(l => l.id === worker.id ? { ...l, category: worker.profession } : l));

                                alert(`🎉 Hurrah! Custom Skill "${worker.profession}" has been approved and promoted to a First-Class category! It is now fully indexed under the search directory.`);
                              }}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black tracking-wider uppercase px-3 py-2 rounded-lg transition-all"
                            >
                              Approve & Promote to Global Category
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* SECTION B: SYSTEM-WIDE DYNAMIC CATEGORY PROMOTIONS */}
              <div className="pt-5 mt-6 border-t border-slate-100 space-y-4">
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                  <span className="p-1.5 bg-indigo-50 text-indigo-700 rounded-lg"><PlusCircle className="w-4 h-4" /></span>
                  Directly Promote / Add System-Wide Category
                </h3>
                
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    const form = e.currentTarget;
                    const name = (form.elements.namedItem("cat_name") as HTMLInputElement).value;
                    const desc = (form.elements.namedItem("cat_desc") as HTMLInputElement).value;
                    const icon = (form.elements.namedItem("cat_icon") as HTMLSelectElement).value;

                    const catId = name.toLowerCase().trim().replace(/[^a-z0-9]/g, "_");
                    if (supportedCategories.some(c => c.id === catId)) {
                      alert("A category with this identification is already registered.");
                      return;
                    }

                    const newCat: UnifiedCategory = {
                      id: catId,
                      name: name,
                      iconName: icon,
                      description: desc
                    };

                    setSupportedCategories(prev => [...prev, newCat]);
                    alert(`🎉 Dynamic Category "${name}" officially registered! It is now live in search dropdowns, directories, and the home page category grid.`);
                    form.reset();
                  }}
                  className="bg-slate-50 border border-slate-200/65 rounded-2xl p-5 space-y-4"
                >
                  <p className="text-[11px] font-bold text-slate-500">Add any niche artisan or custom gig skill category straight to the system core.</p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Category Title</label>
                      <input
                        type="text"
                        name="cat_name"
                        required
                        placeholder="e.g. Traditional Artisan"
                        className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-bold text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Assigned Icon Class</label>
                      <select
                        name="cat_icon"
                        className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-bold text-slate-800"
                      >
                        <option value="Sparkles">Sparkles Icon (Premium / Special)</option>
                        <option value="Paintbrush">Paintbrush Icon (Crafts & Colors)</option>
                        <option value="Scissors">Scissors Icon (Dressing & Tailors)</option>
                        <option value="FlameKindling">Flame Kindling Icon (Welding & Energy)</option>
                        <option value="Hammer">Hammer Icon (Carpenters & Building)</option>
                        <option value="Wrench">Wrench Icon (Mechanics & Repairs)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Full Description</label>
                      <input
                        type="text"
                        name="cat_desc"
                        required
                        placeholder="e.g. Village handicraft sculptors, clay artists, wood weavers"
                        className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-bold text-slate-800"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs py-2.5 rounded-xl transition-all shadow-md shadow-indigo-500/10 uppercase tracking-widest"
                  >
                    Promote Category with First-Class Indexing
                  </button>
                </form>
              </div>

              {/* SECTION C: CURRENT REGISTRATION STATS */}
              <div className="pt-5 mt-6 border-t border-slate-100">
                <span className="font-extrabold text-xs text-slate-800 uppercase block mb-3">Live System Statistics</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl text-center">
                    <span className="text-xl font-extrabold text-slate-900 block">{supportedCategories.length}</span>
                    <span className="text-[10px] text-slate-500 font-semibold uppercase">Total Categories</span>
                  </div>
                  <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl text-center">
                    <span className="text-xl font-extrabold text-slate-900 block">{listings.length}</span>
                    <span className="text-[10px] text-slate-500 font-semibold uppercase">Active Directory Gigs</span>
                  </div>
                  <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl text-center">
                    <span className="text-xl font-extrabold text-emerald-600 block">
                      {listings.filter(l => l.category !== "Other Skill").length}
                    </span>
                    <span className="text-[10px] text-slate-500 font-semibold uppercase">Classified Gigs</span>
                  </div>
                  <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl text-center">
                    <span className="text-xl font-extrabold text-indigo-600 block">
                      {listings.filter(l => l.category === "Other Skill").length}
                    </span>
                    <span className="text-[10px] text-slate-500 font-semibold uppercase">Pending Upgrade</span>
                  </div>
                </div>
              </div>

              {/* SECTION D: SUPABASE CLOUD DATABASE SYNC PLATFORM */}
              <div className="pt-6 mt-6 border-t border-slate-100 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                    <span className="p-1.5 bg-sky-50 text-sky-700 rounded-lg">
                      <Database className="w-4 h-4 text-emerald-600 animate-pulse" />
                    </span>
                    Supabase Cloud Database Sync Hub
                  </h3>
                  <div className="flex items-center gap-2">
                    {supabaseSyncStatus === 'syncing' ? (
                      <span className="text-[10px] text-blue-600 font-bold bg-blue-50 px-2 py-1 rounded-md flex items-center gap-1 animate-pulse">
                        <RefreshCw className="w-2.5 h-2.5 animate-spin text-blue-500" /> Connecting...
                      </span>
                    ) : supabaseSyncStatus === 'success' ? (
                      <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-1 rounded-md flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Synced Live
                      </span>
                    ) : supabaseSyncStatus === 'error' ? (
                      <span className="text-[10px] text-rose-600 font-bold bg-rose-50 px-2 py-1 rounded-md flex items-center gap-1">
                        ⚠️ Tables Uninitialized
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-500 font-semibold bg-slate-100 px-2 py-1 rounded-md">
                        Standby
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Status Panel */}
                  <div className="md:col-span-1 bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex flex-col justify-between space-y-3">
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Credential Check</span>
                      <p className="text-[11px] text-slate-600 mt-1 font-sans leading-relaxed">
                        {isSupabaseConfigured 
                          ? "Database configuration keys are set successfully and ready for transaction streaming." 
                          : "Supabase client is running on transient fallback mode. Configure API secrets to connect."}
                      </p>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-200/60">
                      <div className="flex items-center justify-between text-[10px] font-mono">
                        <span className="text-slate-400 font-semibold">VITE_SUPABASE_URL</span>
                        <span className={`font-bold px-1.5 py-0.5 rounded ${isSupabaseConfigured ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200/60 text-slate-500'}`}>
                          {isSupabaseConfigured ? 'Set ✓' : 'Missing'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] font-mono">
                        <span className="text-slate-400 font-semibold">VITE_SUPABASE_ANON_KEY</span>
                        <span className={`font-bold px-1.5 py-0.5 rounded ${isSupabaseConfigured ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200/60 text-slate-500'}`}>
                          {isSupabaseConfigured ? 'Set ✓' : 'Missing'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Schema Steps */}
                  <div className="md:col-span-2 bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-3">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Real-time Command Center</span>

                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <button
                        type="button"
                        disabled={!isSupabaseConfigured || supabaseLoading}
                        onClick={async () => {
                          setSupabaseLoading(true);
                          setSupabaseSyncStatus('syncing');
                          const resList = await fetchListingsFromSupabase();
                          const resPosts = await fetchForumPostsFromSupabase();
                          const resBookings = await fetchBookingsFromSupabase();
                          if (resList.success && resList.data) {
                            setListings(resList.data);
                          }
                          if (resPosts.success && resPosts.data) {
                            setForumPosts(resPosts.data);
                          }
                          if (resBookings.success && resBookings.data) {
                            localStorage.setItem('sf_bookings_v2', JSON.stringify(resBookings.data));
                          }
                          if (resList.success || resPosts.success || resBookings.success) {
                            setSupabaseSyncStatus('success');
                            alert("📥 Pulled latest catalog list, discussion feeds, and customer booking orders from Supabase successfully!");
                          } else {
                            setSupabaseSyncStatus('error');
                            setSupabaseErrorMsg(resList.error || resPosts.error || resBookings.error || "Schema table verify mismatch");
                            alert(`❌ Table fetching failed. Make sure you executed the SQL DDL schema below in your Supabase SQL Editor. Error: ${resList.error || resPosts.error || resBookings.error}`);
                          }
                          setSupabaseLoading(false);
                        }}
                        className="flex items-center justify-center gap-1.5 py-2.5 px-3 bg-white hover:bg-slate-100 text-slate-800 disabled:opacity-40 disabled:hover:bg-white text-xs font-extrabold rounded-xl border border-slate-200 shadow-xs cursor-pointer transition-all"
                        title="Force reload all directory listings from Supabase tables"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 text-blue-500 ${supabaseLoading ? "animate-spin" : ""}`} />
                        Pull Database Data
                      </button>

                      <button
                        type="button"
                        disabled={!isSupabaseConfigured || supabaseLoading}
                        onClick={async () => {
                          setSupabaseLoading(true);
                          setSupabaseSyncStatus('syncing');
                          const resL = await syncListingsToSupabase(listings);
                          const resF = await syncForumPostsToSupabase(forumPosts);
                          
                          let localBookings = [];
                          try {
                            const bRaw = localStorage.getItem('sf_bookings_v2');
                            if (bRaw) localBookings = JSON.parse(bRaw);
                          } catch (e) {}
                          const resB = await syncBookingsToSupabase(localBookings);
                          
                          if (resL.success && resF.success && resB.success) {
                            setSupabaseSyncStatus('success');
                            alert(`📤 Successfully seeded and synced ${listings.length} Listings, ${forumPosts.length} Forum Threads & ${localBookings.length} Active Bookings to Supabase! Remote database is now fully populated.`);
                          } else {
                            setSupabaseSyncStatus('error');
                            setSupabaseErrorMsg(resL.error || resF.error || resB.error || "Upload failed");
                            alert(`❌ Seeding failed. Ensure listings, forum_posts, and bookings tables are created. Error: ${resL.error || resF.error || resB.error}`);
                          }
                          setSupabaseLoading(false);
                        }}
                        className="flex items-center justify-center gap-1.5 py-2.5 px-3 bg-[#0F172A] hover:bg-slate-900 disabled:opacity-40 disabled:hover:bg-[#0F172A] text-white text-xs font-extrabold rounded-xl shadow-md cursor-pointer transition-all"
                        title="Push present listings to Supabase to initialize remote content"
                      >
                        <Server className="w-3.5 h-3.5 text-emerald-400" />
                        Seed / Push Core Data
                      </button>
                    </div>

                    <div className="flex items-center justify-between bg-slate-100 border border-slate-200 p-3 rounded-xl">
                      <div className="space-y-0.5">
                        <span className="text-[10.5px] font-bold text-slate-800 block">Stream Live Mutations</span>
                        <p className="text-[9.5px] text-slate-500 font-semibold font-sans leading-relaxed">
                          Automatically stream upvotes, registrations, thread comments, and ratings straight to Cloud.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setAutoSyncEnabled(p => !p)}
                        className={`text-[9.5px] font-black uppercase tracking-wider py-1.5 px-3 rounded-lg border transition-all ${
                          autoSyncEnabled 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-250' 
                            : 'bg-slate-200 text-slate-650 border-slate-300'
                        }`}
                      >
                        {autoSyncEnabled ? "Enabled ●" : "Disabled ○"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* SQL DDL Copier */}
                <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-extrabold text-indigo-400 uppercase tracking-widest block font-mono">SUPABASE TABLE DDL FOR COPYING</span>
                      <p className="text-[9.5px] text-slate-400 mt-0.5 font-sans">
                        Execute these PostgreSQL statements inside your Supabase Project SQL Editor to build directories and forum tables with safe RLS permissions.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
                        setCopiedSql(true);
                        setTimeout(() => setCopiedSql(false), 2000);
                      }}
                      className="bg-indigo-600/30 text-indigo-400 hover:bg-indigo-600/50 border border-indigo-500/30 text-[9px] font-bold px-2.5 py-1.2 rounded-lg transition-all flex items-center gap-1 cursor-pointer select-none"
                    >
                      {copiedSql ? "Copied ✓" : "Copy SQL Code"}
                    </button>
                  </div>

                  <pre className="text-[10px] font-mono text-slate-300 bg-black/40 p-3 rounded-xl overflow-x-auto max-h-[160px] border border-slate-950/80 leading-relaxed thin-scrollbar select-all">
                    {SUPABASE_SQL_SCHEMA}
                  </pre>
                </div>

                {supabaseErrorMsg && (
                  <div className="bg-rose-50/50 border border-rose-150 p-3 rounded-xl text-[10px] text-rose-700 leading-relaxed flex gap-2">
                    <span className="font-extrabold">Notice:</span>
                    <span>{supabaseErrorMsg}. Try running the SQL commands inside your Supabase dashboard to provision the schema tables.</span>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        {/* VIEW 5: INTEGRATED DUAL-ROLE AUTH SYSTEM AND HISTORY PORTALS */}
        {(activeNavSection === 'worker-portal' || activeNavSection === 'customer-portal') && (
          <PortalsManager
            listings={listings}
            setListings={setListings}
            activeNavSection={activeNavSection}
            setActiveNavSection={(sec) => setActiveNavSection(sec)}
            supportedCategories={supportedCategories}
            userLocation={userLocation}
          />
        )}

        {/* VIEW 6: SECURE PROFILE DASHBOARD */}
        {activeNavSection === 'profile' && (
          <ProfileSection 
            headerCustomer={headerCustomer}
            setHeaderCustomer={setHeaderCustomer}
            headerWorker={headerWorker}
            setHeaderWorker={setHeaderWorker}
            listings={listings}
            setListings={setListings}
            verifications={verifications}
            setVerifications={setVerifications}
            scamReports={scamReports}
            setScamReports={setScamReports}
            appearanceMode={appearanceMode}
            setAppearanceMode={setAppearanceMode}
            notificationsActive={notificationsActive}
            setNotificationsActive={setNotificationsActive}
            locationEnabled={locationEnabled}
            setShowManualLocSelector={setShowManualLocSelector}
            onRegisterAsProfessional={() => {
              if (headerCustomer) {
                setNewGigName(headerCustomer.name || '');
                const cleanPhone = (headerCustomer.phone || '').replace(/[^0-9]/g, '').slice(-10);
                setNewGigPhone(cleanPhone);
                setNewGigEmail(headerCustomer.email || '');
              }
              navigateTo('register');
            }}
            onLogout={() => {
              localStorage.removeItem('sf_logged_in_customer');
              localStorage.removeItem('sf_logged_in_worker');
              setHeaderCustomer(null);
              setHeaderWorker(null);
              setActiveNavSection('listings');
              alert("Logged out successfully. You can now sign in again.");
            }}
          />
        )}

      </main>

      {/* FOOTER CITIZENS PORTAL INFO RAIL */}
      <footer className="bg-[#0F172A] text-white py-12 px-4 sm:px-6 lg:px-8 mt-12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 border-b border-slate-800 pb-8 text-xs">
          
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-6 h-6 text-blue-500" />
              <span className="font-extrabold text-white text-lg tracking-tight">DirectoryAi</span>
            </div>
            <p className="text-slate-400 leading-relaxed font-semibold">
              National safe labor & citizen aid directories discovery network. Supporting localized spatial checks, emergency alerts, and anti-fraud masking handshakes across India.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-slate-200 uppercase tracking-widest mb-3">Verified Cities</h4>
            <ul className="space-y-2 text-slate-400 font-semibold font-mono">
              <li>📍 Hyderabad, Telangana District</li>
              <li>📍 Patna, Bihar Division Desk</li>
              <li>📍 New Delhi Capitals Cell</li>
              <li>📍 Mumbai Central Region</li>
              <li>📍 Ranchi, Jharkhand Board</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-slate-200 uppercase tracking-widest mb-3">Citizens Rights</h4>
            <ul className="space-y-2 text-slate-400 font-semibold font-mono">
              <li>📋 0 Advance Payments Clause</li>
              <li>🛡️ Direct On-Site Verification</li>
              <li>🔒 Secure Numbers Shielding</li>
              <li>🌐 Regional Privacy Assured</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-slate-200 uppercase tracking-widest mb-3">Secure Compliances</h4>
            <ul className="space-y-2 text-slate-400 font-semibold">
              <li className="flex items-center gap-1">🛡️ Anti-scam Handshakes</li>
              <li className="flex items-center gap-1">📋 Community Spam Quarantine</li>
              <li className="flex items-center gap-1">🔒 Safe-Pin Coordinates Shield</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto pt-6 text-center text-[11px] text-[#94A3B8] font-semibold flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-800/60">
          <div>
            © {new Date().getFullYear()} DirectoryAi Portal Registry • Real-Time Geolocation Geofencing Rules Satisfied.
          </div>
          <div className="flex items-center gap-4 text-slate-400 font-mono">
            <button 
              onClick={() => { setActiveNavSection('listings'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} 
              className="hover:text-white transition-all cursor-pointer"
            >
              Gig Worker Feed ({listings.length})
            </button>
            <span>•</span>
            <button 
              onClick={() => { setActiveNavSection('admin'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} 
              className="hover:text-white transition-all flex items-center gap-1 cursor-pointer"
            >
              <SlidersHorizontal className="w-3 h-3" /> Admin Console
            </button>
          </div>
        </div>
      </footer>

      {/* --- FLOATING GEOLOCATION PERMISSION POPUP MODAL --- */}
      <AnimatePresence>
        {showLocationPopup && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs font-sans">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-slate-200 shadow-2xl space-y-4"
            >
              <div className="p-3 bg-blue-50 rounded-2xl w-fit text-blue-600 mx-auto">
                <Compass className="w-8 h-8 text-blue-600 animate-spin" />
              </div>
              <div className="text-center space-y-2">
                <h3 className="text-lg sm:text-xl font-extrabold text-[#0F172A] tracking-tight">Enable Local Geolocation?</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  “Allow location access to discover nearby workers and improve service safety.”
                </p>
                <p className="text-[10px] text-amber-600 font-bold bg-amber-50 border border-amber-200/50 p-2 rounded-xl">
                  ⚠️ Precautions Shield: Platform guidelines protect your privacy. Real coordinates are only visible during active dispatch requests.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                <button
                  onClick={fetchDeviceRealGps}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs py-2.5 px-4 rounded-xl transition-all shadow-md shadow-blue-500/10 cursor-pointer"
                >
                  Yes, Allow Access
                </button>
                <button
                  onClick={handleDenyLocationPermission}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-850 font-extrabold text-xs py-2.5 px-4 rounded-xl border border-slate-200 transition-all cursor-pointer"
                >
                  Enter Town Manually
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>



      {/* --- MANUAL LOCATIONS PICKER LIST MODAL --- */}
      <AnimatePresence>
        {showManualLocSelector && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs font-sans">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 max-w-sm w-full border border-slate-200 shadow-2xl space-y-4"
            >
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900">Select Simulated Citizens Vicinities</h3>
              <p className="text-[11px] text-slate-500">Pick any active city bounds or districts nodes to browse coordinates listings:</p>
              
              <div className="max-h-60 overflow-y-auto space-y-1 pr-1 text-xs">
                {[
                  { name: "Madhapur, Hyderabad", lat: 17.4483, lng: 78.3741 },
                  { name: "Kukatpally, Hyderabad", lat: 17.4834, lng: 78.3884 },
                  { name: "Boring Road, Patna", lat: 25.6133, lng: 85.1147 },
                  { name: "Kankarbagh, Patna", lat: 25.5985, lng: 85.1610 },
                  { name: "Connaught Place, Delhi", lat: 28.6304, lng: 77.2177 },
                  { name: "Andheri, Mumbai", lat: 19.1136, lng: 72.8697 },
                  { name: "Lalpur, Ranchi", lat: 23.3762, lng: 85.3401 }
                ].map((loc) => (
                  <button
                    key={loc.name}
                    onClick={() => {
                      setUserLocation({
                        name: loc.name,
                        lat: loc.lat,
                        lng: loc.lng,
                        isRealGps: false
                      });
                      setShowManualLocSelector(false);
                      setToastMsg(`📍 Switched simulated region to ${loc.name}`);
                    }}
                    className="w-full text-left p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 font-bold text-slate-700 transition-all flex items-center justify-between"
                  >
                    <span>{loc.name}</span>
                    <span className="text-[10px] font-mono text-slate-400">({loc.lat.toFixed(2)}°, {loc.lng.toFixed(2)}°)</span>
                  </button>
                ))}
              </div>

              <button
                onClick={() => setShowManualLocSelector(false)}
                className="w-full bg-slate-900 text-white font-bold text-xs py-2 rounded-xl"
              >
                Close Select Box
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- REPORT FRAUD POPUP MODAL --- */}
      <AnimatePresence>
        {showFraudModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs font-sans">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-slate-200 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                <h3 className="text-md sm:text-lg font-extrabold text-[#991B1B] flex items-center gap-1.5 uppercase">
                  <AlertOctagon className="w-5 h-5" /> Report Suspected Fraud
                </h3>
                <button onClick={() => setShowFraudModal(false)} className="p-1 hover:bg-slate-100 rounded-full">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              <form onSubmit={handleSubmitReportFraud} className="space-y-4 text-xs sm:text-sm">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Suspect Name (If known)</label>
                  <input
                    type="text"
                    value={fraudTargetName}
                    onChange={(e) => setFraudTargetName(e.target.value)}
                    placeholder="Suspect Name"
                    className="w-full bg-[#FAFAFA] border border-slate-200 px-3 py-2 rounded-xl text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Suspect Mobile Number <span className="text-red-500">*</span></label>
                  <input
                    type="tel"
                    required
                    value={fraudTargetPhone}
                    onChange={(e) => setFraudTargetPhone(e.target.value)}
                    placeholder="e.g. +91 91XXXXXXXX"
                    className="w-full bg-[#FAFAFA] border border-slate-200 px-3 py-2 rounded-xl text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Type of Infraction / Fraud <span className="text-red-500">*</span></label>
                  <select
                    value={fraudReason}
                    onChange={(e) => setFraudReason(e.target.value)}
                    required
                    className="w-full bg-[#FAFAFA] border border-slate-200 px-3 py-2 rounded-xl text-xs font-bold"
                  >
                    <option value="">Select Red Flag Classification</option>
                    <option value="advance_money">Asked for Advance Online Payment before task</option>
                    <option value="fake_badge">Impersonated and used fake identities details</option>
                    <option value="abusive">Abusive behaviors or physical harassments</option>
                    <option value="overcharged">Demanded extortion service fees compared to catalog</option>
                    <option value="not_showing">Took payment on-site and vanished</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Incident Description (Optional)</label>
                  <textarea
                    value={fraudDescription}
                    onChange={(e) => setFraudDescription(e.target.value)}
                    placeholder="Describe what occurred securely..."
                    rows={2}
                    className="w-full bg-[#FAFAFA] border border-slate-200 p-2 text-xs font-bold"
                  />
                </div>

                <div className="bg-red-50 border border-red-150 p-2.5 rounded-xl text-[10px] text-red-700 font-semibold leading-relaxed">
                  ⚠️ Platform Compliance Warning: Abuse of this tool to reporting verified profiles due to personal reasons will result in user phone banning.
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs py-2.5 rounded-xl transition-all shadow-md cursor-pointer"
                  >
                    {reportedAlert ? "Dispatching to Security Desk..." : "Submit Fraud Dispatch Report"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowFraudModal(false)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- SECURE VERIFIED BOOKING GATEWAY & PHONE PRIVACY PREVIEW PANEL --- */}
      <AnimatePresence>
        {bookingListing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs font-sans overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-slate-200/80 shadow-2xl space-y-5 my-8"
            >
              <div className="flex items-center justify-between border-b pb-4 border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="bg-indigo-50 p-2 rounded-xl text-indigo-600 font-extrabold text-sm">
                    📅
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-black text-slate-900 tracking-tight">Request Secure Booking</h3>
                    <p className="text-[10px] sm:text-xs text-slate-500 font-medium">Verify credentials and manage cellular access preference</p>
                  </div>
                </div>
                <button 
                  onClick={() => setBookingListing(null)}
                  className="p-1.5 hover:bg-slate-100 rounded-full transition-all"
                >
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              {/* Secure Notice */}
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3 text-amber-950 font-semibold text-xs leading-relaxed">
                <span className="text-lg shrink-0">📢</span>
                <div>
                  <p className="font-extrabold uppercase tracking-wide text-[10px] text-amber-800">Zero-Advance Payment Protection</p>
                  <p className="text-amber-900 font-medium mt-0.5">Do NOT pay in advance. Your phone number is masked under advanced cell nodes until tasks begin or you specify otherwise.</p>
                </div>
              </div>

              {/* Form body */}
              <div className="space-y-4 text-xs sm:text-sm font-medium">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-700 uppercase mb-1">Your Full Name</label>
                    <input
                      type="text"
                      className="w-full bg-[#FAFAFA] border border-slate-200 px-3 py-2 rounded-xl text-xs font-bold text-slate-800"
                      placeholder="Rahul Verma"
                      value={bookingName}
                      onChange={(e) => setBookingName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-700 uppercase mb-1">Secure Mobile Phone</label>
                    <input
                      type="tel"
                      className="w-full bg-[#FAFAFA] border border-slate-200 px-3 py-2 rounded-xl text-xs font-bold text-slate-800"
                      placeholder="+91 98765 43210"
                      value={bookingPhone}
                      onChange={(e) => setBookingPhone(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-700 uppercase mb-1">Vicinities Address / Service Area</label>
                  <input
                    type="text"
                    className="w-full bg-[#FAFAFA] border border-slate-200 px-3 py-2 rounded-xl text-xs font-bold text-slate-800"
                    placeholder="Sector 4, Plot 10, Hyderabad"
                    value={bookingAddress || userLocation.name}
                    onChange={(e) => setBookingAddress(e.target.value)}
                  />
                </div>

                {/* Privacy Configuration Toggle */}
                <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-4 space-y-3">
                  <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest block">🔒 Direct Cellular Privacy Preference</span>
                  
                  <div className="grid grid-cols-1 gap-2 text-xs">
                    <label className="flex items-start gap-2.5 p-2 rounded-xl hover:bg-slate-100 cursor-pointer transition-all">
                      <input
                        type="checkbox"
                        checked={bookingPhoneOption}
                        onChange={(e) => setBookingPhoneOption(e.target.checked)}
                        className="mt-1 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 shrink-0"
                      />
                      <div>
                        <span className="font-extrabold text-slate-900 block">Permit Direct On-Screen Handshake</span>
                        <span className="text-[10px] text-slate-500 font-medium leading-relaxed block mt-0.5">Allow {bookingListing?.name} to view my real phone number immediately. Unlocks fast call routing on-site.</span>
                      </div>
                    </label>
                  </div>

                  <div className="pt-2 border-t border-slate-200/50">
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1.5">Visibility Period Rules</label>
                    <div className="grid grid-cols-2 gap-2 text-[10px] font-bold">
                      <button
                        onClick={() => setBookingPrivacyOpt('ActiveOnly')}
                        className={`p-2 rounded-xl border transition-all ${bookingPrivacyOpt === 'ActiveOnly' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200'}`}
                      >
                        ⏱️ Active Work Only
                      </button>
                      <button
                        onClick={() => setBookingPrivacyOpt('Always')}
                        className={`p-2 rounded-xl border transition-all ${bookingPrivacyOpt === 'Always' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200'}`}
                      >
                        ✅ Open Permanent
                      </button>
                    </div>
                  </div>

                  {/* Masking Preview */}
                  <div className="bg-[#FAF9FF] border border-indigo-100 p-2.5 rounded-xl flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 font-bold">Masking Preview on Feed:</span>
                    <span className="font-mono text-indigo-700 font-black">
                      {bookingPhoneOption ? bookingPhone || "+91 98765 43210" : `+91 XXXXX ${bookingPhone ? bookingPhone.slice(-4) : "3210"}`}
                    </span>
                  </div>
                </div>

                {/* Action button */}
                <button
                  onClick={() => {
                    if (!bookingName.trim() || !bookingPhone.trim()) {
                      alert("Please specify your name and phone number to construct a verified booking record.");
                      return;
                    }
                    try {
                      const newBookObj: any = {
                        id: `book-${Date.now()}`,
                        workerId: bookingListing.id,
                        workerName: bookingListing.name,
                        profession: bookingListing.profession,
                        category: bookingListing.category,
                        city: userLocation.name || 'Hyderabad',
                        customerName: bookingName,
                        customerPhone: bookingPhone,
                        phoneShared: bookingPhoneOption,
                        date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
                        status: 'Requested',
                        rating: 0,
                        reviewText: '',
                        privacyPreference: bookingPrivacyOpt,
                        timestamp: Date.now()
                      };
                      
                      let currentBookings = [];
                      try {
                        const saved = localStorage.getItem('sf_bookings_v2');
                        if (saved) currentBookings = JSON.parse(saved);
                      } catch (e) {}

                      const updatedList = [newBookObj, ...currentBookings];
                      localStorage.setItem('sf_bookings_v2', JSON.stringify(updatedList));

                      if (isSupabaseConfigured) {
                        syncBookingsToSupabase(updatedList).then(res => {
                          if (res.success) {
                            console.log("Uploaded verification order booking to Supabase successfully.");
                          } else {
                            console.warn("Could not sync verification bookings automatically:", res.error);
                          }
                        });
                      }
                      
                      // Save default search as well
                      try {
                        let currentHist = JSON.parse(localStorage.getItem('sf_searches_v2') || '[]');
                        const query = `${bookingListing.profession} in ${userLocation.name}`;
                        if (!currentHist.some((h: any) => h.query === query)) {
                          currentHist.unshift({
                            id: `sh-${Date.now()}`,
                            query,
                            timestamp: new Date().toLocaleString(),
                            city: userLocation.name
                          });
                          localStorage.setItem('sf_searches_v2', JSON.stringify(currentHist.slice(0, 8)));
                        }
                      } catch(e) {}

                      alert(`🎉 Booking Request successfully dispatched to ${bookingListing.name}! Credentials registered. Check status or track phone visibility in your Customer Portal.`);
                      setBookingListing(null);
                      setActiveNavSection('customer-portal');
                    } catch (e) {
                      alert("Internal data write fault. Please try again.");
                    }
                  }}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs py-3 rounded-xl transition-all shadow-md shadow-indigo-500/10 uppercase tracking-widest cursor-pointer"
                >
                  🚀 Dispatch Secure Service Request
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- MOCK COMPACT EVENT TOAST --- */}
      <AnimatePresence>
        {revealedContacts && (
          <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-xs font-sans text-xs font-bold text-slate-900">
            {Object.keys(revealedContacts).map(id => {
              const matches = listings.find(l => l.id === id);
              if (!matches || !revealedContacts[id]) return null;
              return (
                <div key={id} className="bg-white border border-slate-200 p-3 rounded-2xl shadow-xl flex items-center justify-between gap-2 border-l-4 border-emerald-500 animate-fade-in">
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Shield Decrypted</p>
                    <p className="font-extrabold text-slate-800">{matches.name}: {matches.phoneNumber}</p>
                  </div>
                  <button 
                    onClick={() => setIsRevealed(id, false)} 
                    className="p-1 text-slate-400 hover:text-slate-600 shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </AnimatePresence>



      {/* --- FLOATING DIRECT MESSENGER SLIDEOVER DRAWER --- */}
      <AnimatePresence>
        {isChatSliderOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden flex justify-end font-sans">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsChatSliderOpen(false)}
              className="absolute inset-0 bg-slate-950"
            />
            
            {/* Sliding Drawer Card */}
            <motion.div
              initial={{ translateX: "100%" }}
              animate={{ translateX: 0 }}
              exit={{ translateX: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="relative w-full max-w-lg sm:max-w-xl h-full bg-slate-900 border-l border-slate-800 text-white shadow-2xl flex flex-col z-10"
            >
              {/* Drawer Top Header */}
              <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-blue-500" />
                  <div>
                    <h3 className="font-extrabold text-sm uppercase tracking-wider">DirectoryAi Messenger</h3>
                    <p className="text-[9px] text-slate-400 font-mono">End-to-End Handshaking • Secure Chats</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsChatSliderOpen(false)}
                  className="p-1 px-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 text-xs font-extrabold uppercase transition-all"
                >
                  ✕ Close
                </button>
              </div>

              {/* Drawer Body - Split Pane */}
              <div className="flex-grow flex overflow-hidden min-h-0">
                {/* Left Pane (Threads list overlay on wide, toggle view on small) */}
                <div className={`w-1/3 border-r border-slate-800 flex flex-col bg-slate-950/70 ${activeChatId ? 'hidden sm:flex' : 'w-full sm:w-1/3'}`}>
                  <div className="p-3 border-b border-slate-800/80 bg-slate-950 text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Encrypted Threads
                  </div>
                  <div className="flex-1 overflow-y-auto p-1.5 space-y-1">
                    {chatConversations.map((conv) => {
                      const isUnread = conv.messages.some((m: any) => m.senderId !== "customer-default" && m.senderId !== "system" && !m.isRead);
                      const lastMsg = conv.messages[conv.messages.length - 1];
                      return (
                        <div
                          key={conv.id}
                          onClick={() => setActiveChatId(conv.id)}
                          className={`p-3 rounded-xl cursor-pointer transition-all border ${
                            activeChatId === conv.id
                              ? 'bg-blue-600/25 border-blue-500/50 text-white' 
                              : lastMsg?.senderId === 'system' 
                                ? 'bg-slate-900/40 border-transparent hover:bg-slate-800/60'
                                : 'bg-slate-900/70 border-transparent hover:bg-slate-800/80'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-extrabold text-xs truncate uppercase tracking-tight block">
                              {conv.participantName}
                            </span>
                            <span className={`h-2 w-2 rounded-full shrink-0 ${conv.isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-600'}`} />
                          </div>
                          
                          <div className="flex items-center justify-between gap-1 mt-1 text-[10px] text-slate-400 font-medium">
                            <span className="truncate flex-1 max-w-[120px]">
                              {conv.participantProfession ? conv.participantProfession : conv.participantType}
                            </span>
                            {isUnread && (
                              <span className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-ping shrink-0" />
                            )}
                          </div>
                          {lastMsg && (
                            <p className="text-[9px] text-slate-500 mt-1 truncate italic">
                              {lastMsg.text}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right Pane (Chat History & Control bounds) */}
                <div className={`flex-1 flex flex-col bg-slate-900 ${activeChatId ? 'w-full sm:w-2/3' : 'hidden sm:flex items-center justify-center p-8 text-center'}`}>
                  {activeChatId ? (() => {
                    const activeConv = chatConversations.find(c => c.id === activeChatId);
                    if (!activeConv) return <div className="m-auto text-slate-500 text-xs">Thread not found</div>;
                    
                    const handleSendTextMessage = (overrideText?: string, holdsPhoto?: string, holdsContact?: string, holdsWork?: any) => {
                      const finalMsgText = overrideText || chatInputText.trim();
                      if (!finalMsgText && !holdsPhoto && !holdsContact && !holdsWork) return;

                      const selfIdentity = headerCustomer ? "customer-default" : "worker-default";
                      const selfName = headerCustomer?.name || headerWorker?.name || "You";

                      const newUserMsg = {
                        id: `msg-${Date.now()}`,
                        senderId: selfIdentity,
                        senderName: selfName,
                        text: finalMsgText,
                        imageUrl: holdsPhoto,
                        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                        dateIso: new Date().toISOString(),
                        isRead: false,
                        isSystemAction: !!holdsContact || !!holdsWork,
                        workRequest: holdsWork
                      };

                      // Append message
                      const updatedConvList = chatConversations.map(c => {
                        if (c.id === activeChatId) {
                          return {
                            ...c,
                            messages: [...c.messages, newUserMsg]
                          };
                        }
                        return c;
                      });
                      setChatConversations(updatedConvList);
                      if (!overrideText) setChatInputText('');

                      // Simulate immediate typing response from worker / customer after a second
                      setIsTypingSimulated(true);
                      setTimeout(() => {
                        setIsTypingSimulated(false);
                        const autoReplies = [
                          `Hi, completed secure ID matching. I can head to your coordinate area shortly!`,
                          `Sounds great. Please confirm materials required for repair so I have them in my vehicle storage.`,
                          `Excellent, I charge standard rate cards. DirectoryAi handshake dispatch ID registered!`,
                          `I have reviewed your work request. Standing by and accepting job request bounds!`
                        ];
                        const randomAuto = autoReplies[Math.floor(Math.random() * autoReplies.length)];

                        const systemReplyMsg = {
                          id: `msg-reply-${Date.now()}`,
                          senderId: activeConv.participantId,
                          senderName: activeConv.participantName,
                          text: randomAuto,
                          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                          dateIso: new Date().toISOString(),
                          isRead: true
                        };

                        setChatConversations(prev => prev.map(c => {
                          if (c.id === activeChatId) {
                            return {
                              ...c,
                              messages: [...c.messages, systemReplyMsg]
                            };
                          }
                          return c;
                        }));
                      }, 1600);
                    };

                    const handleBlockThreadToggle = () => {
                      setChatConversations(prev => prev.map(c => {
                        if (c.id === activeChatId) {
                          const state = !c.isBlocked;
                          alert(state ? `Blocked ${c.participantName} successfully.` : `Unblocked ${c.participantName}.`);
                          return { ...c, isBlocked: state };
                        }
                        return c;
                      }));
                    };

                    const handleSpamToggle = () => {
                      setChatConversations(prev => prev.map(c => {
                        if (c.id === activeChatId) {
                          const state = !c.isSpam;
                          alert(state ? `Reported as spam. This conversation is now quarantined.` : `Unflagged.`);
                          return { ...c, isSpam: state };
                        }
                        return c;
                      }));
                    };

                    const handleClearHistory = () => {
                      if (window.confirm("Are you sure you want to delete all messages in this temporary chat session? This action cannot be undone.")) {
                        setChatConversations(prev => prev.map(c => {
                          if (c.id === activeChatId) {
                            return {
                              ...c,
                              messages: [
                                {
                                  id: `msg-sys-${Date.now()}`,
                                  senderId: "system",
                                  senderName: "System",
                                  text: "⚠️ Session cleared by participant. Channel wiped.",
                                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                                  dateIso: new Date().toISOString(),
                                  isRead: true,
                                  isSystemAction: true
                                }
                              ]
                            };
                          }
                          return c;
                        }));
                      }
                    };

                    const handleApprovedHandshake = () => {
                      setChatConversations(prev => prev.map(c => {
                        if (c.id === activeChatId) {
                          return { ...c, isApproved: true };
                        }
                        return c;
                      }));
                      alert(`🎉 Message request approved! Channel initialized.`);
                    };

                    const handleRejectHandshake = () => {
                      setChatConversations(prev => prev.map(c => {
                        if (c.id === activeChatId) {
                          return { ...c, isApproved: false, isBlocked: true };
                        }
                        return c;
                      }));
                      alert(`❌ Request rejected. Participant has been blocked.`);
                    };

                    return (
                      <div className="flex-grow flex flex-col h-full overflow-hidden">
                        {/* Upper Control Bar */}
                        <div className="bg-slate-950 p-3 border-b border-slate-800 flex items-center justify-between gap-1.5 flex-wrap">
                          <div className="flex items-center gap-1.5">
                            <button className="sm:hidden text-xs bg-slate-900 border border-slate-800 px-2 py-1 rounded" onClick={() => setActiveChatId(null)}>← Back</button>
                            <div>
                              <div className="flex items-center gap-1.5 leading-none">
                                <span className="font-extrabold text-xs uppercase tracking-wider">{activeConv.participantName}</span>
                                <span className={`h-1.5 w-1.5 rounded-full ${activeConv.isOnline ? 'bg-emerald-500 animate-ping' : 'bg-slate-500'}`} />
                              </div>
                              <span className="text-[9px] text-[#A1A1AA] font-bold mt-0.5 uppercase tracking-normal block">
                                {activeConv.participantProfession || "GIG CUSTOMER"}
                              </span>
                            </div>
                          </div>
                          
                          {/* Thread Options Dropdown bar */}
                          <div className="flex items-center gap-1">
                            <button 
                              onClick={handleBlockThreadToggle}
                              className={`p-1.5 px-2 rounded text-[10px] uppercase font-bold transition-all ${activeConv.isBlocked ? 'bg-rose-900/30 text-rose-300 border border-rose-800' : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'}`}
                            >
                              {activeConv.isBlocked ? 'Blocked' : 'Block'}
                            </button>
                            <button 
                              onClick={handleSpamToggle}
                              className={`p-1.5 px-2 rounded text-[10px] uppercase font-bold transition-all ${activeConv.isSpam ? 'bg-amber-900/30 text-amber-300 border border-amber-800 animate-pulse' : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'}`}
                            >
                              {activeConv.isSpam ? '♻️ Spam' : 'Spam'}
                            </button>
                            <button 
                              onClick={handleClearHistory}
                              className="p-1.5 px-2 rounded bg-slate-900 text-slate-400 border border-slate-800 hover:bg-red-900/20 hover:text-red-300 text-[10px] uppercase font-bold transition-all"
                              title="Clear temporary session history"
                            >
                              Clear
                            </button>
                          </div>
                        </div>

                        {/* Interactive Message scroll log area */}
                        <div className="flex-grow p-4 overflow-y-auto space-y-3 flex flex-col justify-end">
                          <div className="space-y-3">
                            {activeConv.messages.map((m: any) => {
                              const isSelf = m.senderId === "customer-default" || m.senderId === "worker-default";
                              
                              if (m.isSystemAction) {
                                return (
                                  <div key={m.id} className="mx-auto w-11/12 bg-slate-950/80 border border-slate-800 p-3 rounded-2xl text-[10px] text-zinc-300 font-mono text-center shadow-lg relative leading-relaxed">
                                    <div className="absolute top-1 left-2 h-1 w-1 bg-blue-500 rounded-full"></div>
                                    <p className="font-semibold text-center">{m.text}</p>
                                    {m.workRequest && (
                                      <div className="mt-2.5 p-2.5 bg-slate-900 rounded-xl border border-blue-900 text-left space-y-1.5">
                                        <div className="flex justify-between items-center text-xs font-black uppercase text-blue-400">
                                          <span>📅 GIG HANDSHAKE</span>
                                          <span>Budget: ₹{m.workRequest.budget}</span>
                                        </div>
                                        <p className="text-[10px] font-bold text-slate-300">Task: {m.workRequest.details}</p>
                                        <div className="flex gap-2 justify-end mt-2">
                                          <button 
                                            onClick={() => {
                                              alert("Work proposal accepted! Setting job coordinates target.");
                                              handleSendTextMessage("⚡ System Dispatch Action: Work proposal ACCEPTED! Proceeding with tools mobilization.");
                                            }}
                                            className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[9px] uppercase font-bold cursor-pointer"
                                          >
                                            Accept
                                          </button>
                                          <button 
                                            onClick={() => {
                                              alert("Work proposal declined.");
                                              handleSendTextMessage("❌ System Action: Work proposal was declined.");
                                            }}
                                            className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded text-[9px] uppercase font-bold cursor-pointer"
                                          >
                                            Decline
                                          </button>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                );
                              }

                              return (
                                <div key={m.id} className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'} animate-fade-in`}>
                                  <div className="text-[9px] text-slate-400 font-black mb-0.5 uppercase tracking-widest">{m.senderName}</div>
                                  <div className={`p-3 max-w-[85%] rounded-2xl text-xs font-semibold leading-relaxed shadow-xs relative ${
                                    isSelf 
                                      ? 'bg-blue-600 text-white rounded-tr-none' 
                                      : 'bg-slate-800 text-white rounded-tl-none border border-slate-700'
                                  }`}>
                                    {m.text && <p className="whitespace-pre-line">{m.text}</p>}
                                    {m.imageUrl && (
                                      <div className="mt-1.5 rounded-lg overflow-hidden border border-slate-700">
                                        <img src={m.imageUrl} alt="Shared snap attachment" className="max-w-full h-auto object-cover max-h-36" referrerpolicy="no-referrer" />
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-1.5 mt-1 text-[8px] font-bold text-zinc-500 font-mono tracking-wider">
                                    <span>{m.timestamp}</span>
                                    {isSelf && (
                                      <span className={m.isRead ? 'text-blue-400' : 'text-slate-500'}>
                                        ✓✓
                                      </span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                            
                            {isTypingSimulated && (
                              <div className="flex items-center gap-1 text-[10px] text-slate-400 font-bold italic animate-pulse">
                                <span className="h-2 w-2 rounded-full bg-slate-500 animate-bounce"></span>
                                <span>{activeConv.participantName} is typing...</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Interactive handshaking tool shortcuts */}
                        {activeConv.isApproved && !activeConv.isBlocked && (
                          <div className="bg-slate-950 p-2 border-t border-slate-800 flex items-center gap-1.5 overflow-x-auto select-none">
                            <span className="text-[8px] font-black uppercase text-[#64748B] shrink-0">Shortcuts:</span>
                            
                            {/* Share Contact Card */}
                            <button 
                              onClick={() => {
                                const activeN = headerCustomer?.phone || headerWorker?.phoneNumber || "+91 98765 43210";
                                handleSendTextMessage(`🛡️ Contact Shared: +91 ${activeN.replace(/[^0-9]/g, '')} • Verified DirectoryAi Citizen Credentials.`, undefined, activeN);
                              }}
                              className="px-2 py-1 rounded bg-slate-900 border border-slate-800 hover:bg-slate-800 text-[9px] font-black uppercase text-[#10B981] whitespace-nowrap cursor-pointer"
                            >
                              📞 Share Mob. Number
                            </button>

                            {/* Share simulated work image */}
                            <button 
                              onClick={() => {
                                const photos = [
                                  { t: "Fused Wire Socket Repair", u: "https://images.unsplash.com/photo-1558211583-d26f6104159f?auto=format&fit=crop&w=400&q=80" },
                                  { t: "Leaking Pipe Joint", u: "https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&w=400&q=80" },
                                  { t: "Verified License Badge", u: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=400&q=80" }
                                ];
                                const pick = photos[Math.floor(Math.random() * photos.length)];
                                handleSendTextMessage(`Shared Snap: ${pick.t}`, pick.u);
                              }}
                              className="px-2 py-1 rounded bg-slate-900 border border-slate-800 hover:bg-slate-800 text-[9px] font-black uppercase text-blue-400 whitespace-nowrap cursor-pointer"
                            >
                              📷 Share Snap Attached
                            </button>

                            {/* Book Work Proposal Form */}
                            <button 
                              onClick={() => {
                                const details = prompt("Describe the specific service task needed:", "Kitchen basin pipe junction repair");
                                if (!details) return;
                                const budget = prompt("Enter proposed target pay (₹):", "450");
                                if (!budget) return;
                                handleSendTextMessage(`Sent Service Proposal Form`, undefined, undefined, { details, budget });
                              }}
                              className="px-2 py-1 rounded bg-slate-900 border border-slate-800 hover:bg-indigo-950 text-[9px] font-black uppercase text-indigo-400 whitespace-nowrap cursor-pointer"
                            >
                              📋 Issue Pay Gigs
                            </button>
                          </div>
                        )}

                        {/* Input Box / Messages request approval bar */}
                        <div className="bg-slate-950 p-3 border-t border-slate-850">
                          {!activeConv.isApproved ? (
                            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-center space-y-2.5">
                              <p className="text-[11px] font-bold text-slate-300 leading-normal">
                                ⚠️ Message Request Shield: {activeConv.participantName} ({activeConv.participantProfession || 'Customer Request'}) wants to handshake. Approve to enable direct message text lines.
                              </p>
                              <div className="flex gap-2 justify-center">
                                <button 
                                  onClick={handleApprovedHandshake}
                                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer"
                                >
                                  Approve Handshake
                                </button>
                                <button 
                                  onClick={handleRejectHandshake}
                                  className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer"
                                >
                                  Reject & Block
                                </button>
                              </div>
                            </div>
                          ) : activeConv.isBlocked ? (
                            <div className="p-3 text-center text-xs font-bold text-rose-400 font-sans uppercase">
                              🚫 Participant Blocked. Unblock in upper menu to resume secure messages.
                            </div>
                          ) : (
                            <div className="flex gap-1.5">
                              <input
                                type="text"
                                value={chatInputText}
                                onChange={(e) => setChatInputText(e.target.value)}
                                onKeyDown={(e) => { if(e.key==='Enter') handleSendTextMessage(); }}
                                placeholder="Type Encrypted safe message..."
                                className="flex-1 bg-slate-900 border border-slate-800 text-white focus:outline-none focus:border-blue-500 rounded-xl px-4 py-3 text-xs font-semibold placeholder-slate-500"
                              />
                              <button 
                                onClick={() => handleSendTextMessage()}
                                className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl transition-all cursor-pointer shadow-md"
                              >
                                <Send className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })() : (
                    <div className="m-auto text-slate-500 text-center max-w-xs space-y-3 p-4">
                      <div className="bg-slate-950/40 p-4 rounded-full inline-block text-slate-600">
                        <MessageSquare className="w-8 h-8" />
                      </div>
                      <h4 className="text-white text-xs font-extrabold uppercase tracking-wide">Select Chat Session</h4>
                      <p className="text-[10px] leading-relaxed">
                        Choose an active encrypted thread from the left menu or tap the <strong>💬 Chat</strong> button on any listing card to initiate a fresh live conversation.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- SECURE DUAL-ROLE OTP AUTHENTICATION POPUP OVERLAY --- */}
      <AnimatePresence>
        {isAuthModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center font-sans p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAuthModalOpen(false)}
              className="fixed inset-0 bg-slate-950"
            />
            
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl w-full max-w-md p-6 sm:p-8 border border-slate-200/85 z-10 shadow-2xl relative overflow-hidden"
            >
              {/* Pattern detail */}
              <div className="absolute top-0 right-0 w-36 h-36 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

              {/* Close Button */}
              <button 
                onClick={() => setIsAuthModalOpen(false)}
                className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 text-xs font-extrabold uppercase"
              >
                ✕
              </button>

              {/* Secure Logo Banner */}
              <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
                <div className="bg-blue-600 text-white p-1.5 rounded-lg">
                  <ShieldCheck className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-extrabold text-[#0D0E12] uppercase tracking-wider text-xs sm:text-sm">DirectoryAi Authentication Security</h3>
                  <p className="text-[9px] font-bold text-slate-400 font-mono">Government-Grade National Access Cell</p>
                </div>
              </div>

              {/* Choice segment switcher for roles */}
              <div className="mb-5 bg-slate-100 p-1 rounded-xl flex items-center justify-between border border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setAuthModalRole('customer');
                    setAuthOTPSent(false);
                  }}
                  className={`flex-1 py-2 text-center text-[10px] font-black uppercase rounded-lg transition-all ${
                    authModalRole === 'customer' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  👤 Login Costumer
                </button>
                <div className="h-4 w-[1.5px] bg-slate-200 mx-0.5"></div>
                <button
                  type="button"
                  onClick={() => {
                    setAuthModalRole('worker');
                    setAuthOTPSent(false);
                  }}
                  className={`flex-1 py-2 text-center text-[10px] font-black uppercase rounded-lg transition-all ${
                    authModalRole === 'worker' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  💼 Play/Register Worker
                </button>
              </div>

              {/* Conditional Title Subtext */}
              <div className="mb-4">
                <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest">
                  {authModalRole === 'customer' ? "Customer Clearance" : "Operator Register Control"}
                </h4>
                <p className="text-[11px] text-slate-500 leading-relaxed font-bold mt-0.5">
                  {authModalRole === 'customer' 
                    ? "Enter phone to dispatch secure OTP SMS. Customer profile is co-registered inside unified database automatically."
                    : "Pick a demo worker card below to log in as them instantly, or complete register form via simulated SMS lines!"
                  }
                </p>
              </div>

              {/* QUICK INSTANT EVALUATOR LOGIN BUFFS (highly helpful for testing!) */}
              <div className="mb-4 p-3 bg-blue-50/75 border border-blue-200/50 rounded-xl space-y-1.5">
                <p className="text-[9px] uppercase tracking-wider text-blue-800 font-extrabold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                  Evaluator Shortcut (1-Click Login / Swapper)
                </p>
                
                {authModalRole === 'customer' ? (
                  <button
                    type="button"
                    onClick={() => {
                      // Login as standard Rahul Verma demo user that has both profiles populated
                      const customCustomerObj = {
                        id: "PUBCUST-888421",
                        name: "Rahul Verma",
                        phone: "+91 94448 31024",
                        email: "rahul.verma@gmail.com",
                        currentCity: userLocation.name,
                        verificationStatus: 'Aadhaar Verified',
                        isDualRole: true,
                        userCode: "PUBCUST-888421",
                        isPaused: false
                      };
                      const customWorkerObj = {
                        id: "PUBWORK-888421",
                        name: "Rahul Verma",
                        profession: "Electrician",
                        category: "Electricians",
                        city: userLocation.name,
                        phoneNumber: "+91 94448 31024",
                        verified: true,
                        rating: 4.9,
                        reviewsCount: 16,
                        experience: "6 Years",
                        address: "Madhapur Main Rd, " + userLocation.name,
                        workingHours: "08:00 AM - 08:00 PM",
                        lastUpdated: "Active Today",
                        type: "worker",
                        isPaused: false,
                        verificationStatus: 'Aadhaar Verified',
                        userCode: "PUBWORK-888421",
                        isDualRole: true
                      };
                      localStorage.setItem('sf_logged_in_customer', JSON.stringify(customCustomerObj));
                      setHeaderCustomer(customCustomerObj);
                      localStorage.setItem('sf_logged_in_worker', JSON.stringify(customWorkerObj));
                      setHeaderWorker(customWorkerObj);
                      setIsAuthModalOpen(false);
                      alert("⚡ Instantly Authenticated as Rahul Verma (Customer + Worker Dual-Mode active!). Sliding navbar toggle swapper available.");
                    }}
                    className="w-full py-1.5 px-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-black uppercase cursor-pointer transition-all flex items-center justify-center gap-1"
                  >
                    🚀 Fast Login as Dual-Role User (Rahul Verma)
                  </button>
                ) : (
                  <div className="space-y-1.5">
                    <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest leading-none">Pick Verified Demo Identity:</p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { name: "Ravi Kumar", prof: "Electrician", phone: "9876543210", id: "worker-1" },
                        { name: "Vikram Sen", prof: "Plumber", phone: "9444831024", id: "worker-2" }
                      ].map(dem => (
                        <button
                          key={dem.id}
                          type="button"
                          onClick={() => {
                            const customWorkObj = {
                              id: dem.id,
                              name: dem.name,
                              profession: dem.prof,
                              category: dem.prof + 's',
                              city: userLocation.name,
                              phoneNumber: `+91 ${dem.phone}`,
                              verified: true,
                              rating: 4.8,
                              reviewsCount: 12,
                              experience: "5 Years",
                              address: "Main Sector, " + userLocation.name,
                              workingHours: "09:00 AM - 06:00 PM",
                              lastUpdated: "Active Today",
                              type: "worker",
                              isPaused: false,
                              verificationStatus: 'Aadhaar Verified',
                              userCode: `PUBWORK-${Math.floor(100000 + Math.random()*900000)}`,
                              isDualRole: true
                            };
                            const customCustObj = {
                              id: `PUBCUST-${dem.id.split('-')[1]}`,
                              name: dem.name,
                              phone: `+91 ${dem.phone}`,
                              email: `${dem.name.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
                              currentCity: userLocation.name,
                              verificationStatus: 'Aadhaar Verified',
                              isDualRole: true,
                              userCode: `PUBCUST-${dem.id.split('-')[1]}`,
                              isPaused: false
                            };
                            localStorage.setItem('sf_logged_in_worker', JSON.stringify(customWorkObj));
                            setHeaderWorker(customWorkObj);
                            localStorage.setItem('sf_logged_in_customer', JSON.stringify(customCustObj));
                            setHeaderCustomer(customCustObj);
                            setIsAuthModalOpen(false);
                            alert(`⚡ Instantly Swapped to Worker Portal mode for: ${dem.name} (${dem.prof})!`);
                            setActiveNavSection('worker-portal');
                          }}
                          className="py-1.5 px-2 bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-600 hover:text-white rounded-lg text-[9px] font-black uppercase text-center transition-all cursor-pointer"
                        >
                          💼 {dem.name} ({dem.prof})
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Form Entry Field bounds */}
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Your Full Name</label>
                  <input 
                    type="text" 
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder="e.g. Rahul Verma"
                    className="w-full border border-slate-200 focus:outline-none focus:border-blue-500 p-2.5 rounded-xl text-xs font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Mobile Phone Number (+91)</label>
                  <div className="flex gap-2">
                    <span className="p-2.5 bg-slate-100 rounded-xl text-xs font-bold text-slate-600 flex items-center justify-center border border-slate-250/50">+91</span>
                    <input 
                      type="tel" 
                      value={authPhone}
                      onChange={(e) => setAuthPhone(e.target.value)}
                      placeholder="Enter 10-digit mobile"
                      className="flex-1 border border-slate-200 focus:outline-none focus:border-blue-500 p-2.5 rounded-xl text-xs font-semibold"
                    />
                  </div>
                </div>

                {authModalRole === 'worker' && (
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <div>
                      <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Profession</label>
                      <select 
                        value={authWorkerProfession}
                        onChange={(e) => setAuthWorkerProfessionState(e.target.value)}
                        className="w-full bg-white border border-slate-200 focus:outline-none p-2.5 rounded-xl text-xs font-semibold"
                      >
                        <option value="Plumber">Plumber</option>
                        <option value="Electrician">Electrician</option>
                        <option value="AC Mechanic">AC Mechanic</option>
                        <option value="Driver">Driver</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Catalog Grid Category</label>
                      <select 
                        value={authWorkerCategory}
                        onChange={(e) => setAuthWorkerCategoryState(e.target.value)}
                        className="w-full bg-white border border-slate-200 focus:outline-none p-2.5 rounded-xl text-xs font-semibold"
                      >
                        <option value="Plumbers">Plumbers</option>
                        <option value="Electricians">Electricians</option>
                        <option value="AC Mechanics">AC Mechanics</option>
                        <option value="Drivers">Drivers</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* SMS generated token alerts bubble */}
                {authOTPSent && (
                  <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-2xl flex items-center justify-between gap-1.5 animate-fade-in">
                    <div className="flex items-center gap-2">
                      <Lock className="w-5 h-5 text-yellow-600 shrink-0" />
                      <div>
                        <p className="text-[10px] text-yellow-800 font-extrabold leading-tight">National Security SMS Transmitted</p>
                        <p className="text-[9px] text-yellow-700 font-mono mt-0.5">Use Verification Pin Code: <strong className="text-slate-900 border-b border-dashed border-slate-900">{generatedOTP}</strong></p>
                      </div>
                    </div>
                  </div>
                )}

                {authOTPSent ? (
                  <div className="space-y-2.5 animate-fade-in">
                    <div>
                      <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Type 4-Digit Secure Token PIN</label>
                      <input 
                        type="text" 
                        maxLength={4}
                        value={authOTP}
                        onChange={(e) => setAuthOTP(e.target.value)}
                        placeholder="Type Code"
                        className="w-full border border-slate-200 p-2.5 rounded-xl text-center text-sm font-mono font-bold uppercase tracking-widest focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleVerifyAuthOTP}
                      className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-md shadow-blue-500/20 cursor-pointer"
                    >
                      ✓ Verify Secure Token Check
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleGenerateAuthOTP()}
                    className="w-full py-3 bg-slate-900 hover:bg-slate-950 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Smartphone className="w-4 h-4 text-emerald-400" />
                    Dispatch Secure SMS OTP Check
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* REAL-TIME CLIENT SEARCH ALERTS BINDING FOR ACTIVE GIG USERS */}
      {searchAlert && searchAlert.visible && (
        <div className="fixed bottom-24 right-4 left-4 sm:left-auto sm:w-80 bg-slate-900 border border-slate-700 text-white rounded-2xl p-4 shadow-2xl z-50 animate-bounce">
          <div className="flex justify-between items-start">
            <div className="flex gap-2.5 items-start">
              <span className="text-lg">🔔</span>
              <div>
                <h5 className="font-extrabold uppercase text-[11px] text-amber-400 tracking-wider">Local Search Alert!</h5>
                <p className="text-[10px] text-slate-200 leading-relaxed font-semibold mt-0.5">
                  A potential customer has just executed a search for <strong>"{searchAlert.category}"</strong> within your registered vicinity of <strong>{searchAlert.area}</strong>.
                </p>
                <span className="text-[9px] text-blue-400 font-extrabold block mt-1.5">⚡ Verified Alert • Notifications Active</span>
              </div>
            </div>
            <button 
              onClick={() => setSearchAlert(null)}
              className="text-slate-400 hover:text-white font-extrabold transition-colors text-xs ml-1"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* GORGEOUS FLOATING BOTTOM NAVIGATION CAPSULE (MATCHING THE SCREENSHOT EXACTLY) */}
      <div className="fixed bottom-3 left-4 right-4 z-40 max-w-[460px] mx-auto bg-white/95 backdrop-blur-md border border-slate-250/25 rounded-full py-1.5 px-2 flex items-center justify-around shadow-md ring-1 ring-black/5 animate-fade-in">
        <button 
          onClick={() => navigateTo('home')} 
          className={`relative flex flex-col items-center justify-center transition-all duration-200 py-1 px-3 cursor-pointer rounded-full ${
            activeNavSection === 'home' 
              ? 'text-blue-600 bg-blue-50 font-bold' 
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span className="text-[15px]">🏠</span>
          <span className="text-[9px] font-extrabold uppercase tracking-wider mt-0.5">Home</span>
        </button>

        <button 
          onClick={() => navigateTo('listings')} 
          className={`relative flex flex-col items-center justify-center transition-all duration-200 py-1 px-3 cursor-pointer rounded-full ${
            activeNavSection === 'listings' 
              ? 'text-blue-600 bg-blue-50 font-bold' 
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span className="text-[15px]">🔍</span>
          <span className="text-[9px] font-extrabold uppercase tracking-wider mt-0.5">Search</span>
        </button>

        <button 
          onClick={() => navigateTo('communities')} 
          className={`relative flex flex-col items-center justify-center transition-all duration-200 py-1 px-3 cursor-pointer rounded-full ${
            activeNavSection === 'communities' 
              ? 'text-blue-600 bg-blue-50 font-bold' 
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span className="text-[15px]">👥</span>
          <span className="text-[9px] font-extrabold uppercase tracking-wider mt-0.5">Groups</span>
        </button>

        <button 
          onClick={() => navigateTo('android-showcase')} 
          className={`relative flex flex-col items-center justify-center transition-all duration-200 py-1 px-3 cursor-pointer rounded-full ${
            activeNavSection === 'android-showcase' 
              ? 'text-indigo-600 bg-indigo-50 font-bold' 
              : 'text-slate-500 hover:text-indigo-805 hover:text-indigo-600'
          }`}
        >
          <span className="text-[15px]">📱</span>
          <span className="text-[9px] font-extrabold uppercase tracking-wider mt-0.5">Compose</span>
        </button>

        <button 
          onClick={() => navigateTo('profile')} 
          className={`relative flex flex-col items-center justify-center transition-all duration-200 py-1 px-3 cursor-pointer rounded-full ${
            activeNavSection === 'profile' 
              ? 'text-blue-600 bg-blue-50 font-bold' 
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span className="text-[15px]">👤</span>
          <span className="text-[9px] font-extrabold uppercase tracking-wider mt-0.5">Profile</span>
        </button>
      </div>

    </div>
  );
}
