export type ListingType = 'government' | 'worker' | 'business' | 'emergency';

export interface Listing {
  id: string;
  name: string;
  profession: string; // e.g., "Electrician", "Police Station", "Pediatrician"
  category: string; // e.g., "Government", "Electricians", "Plumbers", "Drivers", "Hospitals", "Ambulance", "Police", "Mechanics", "Tutors", "Customer Care", "Emergency Services", "Local Businesses"
  city: string;
  phoneNumber: string;
  verified: boolean;
  hideNumber?: boolean;
  rating: number;
  reviewsCount: number;
  experience?: string; // e.g. "5 Years", "Est. 1982"
  workExperience?: string; // e.g. Detailed work experience box (up to 500 words)
  address?: string;
  workingHours?: string;
  complaintType?: string; // e.g. "Water Supply Issues", "Traffic Rules", "Power Failures"
  source?: string; // e.g., "Verified Government Source", "Verified Business Registry", "Self-Submitted & OTP Verified"
  lastUpdated: string; // e.g., "Updated 2 days ago" or "Updated May 2026"
  imageUrl?: string; // profile/avatar preset icon
  type: ListingType;
  coords?: { lat: number; lng: number };
  state?: string;      // State the person belongs to (e.g., "Odisha", "Telangana")
  languages?: string[]; // Spoken languages list (e.g., ["Hindi", "Telugu", "English"])
  hourlyRate?: number;
  description?: string;
  skills?: string[];
  availability?: string;
  distanceFromUser?: number;
  referralsCount?: number;
  dislikesCount?: number;
  viewsCount?: number;
  numberViewsCount?: number;
  trustScore?: number;
  education?: string;
  certifications?: string;
  department?: string;
  specialty?: string;
  awardImage?: string;
  hideEmail?: boolean;
  onNotification?: boolean;
  isLive?: boolean;
  email?: string;
  verification_status?: string;
  badgeText?: string;
  achievements?: string;
  revealRequests?: Record<string, "pending" | "approved" | "rejected">;
  workHistory?: {
    title: string;
    organization: string;
    years: string;
    description: string;
    verified?: boolean;
  }[];
}

export interface CategoryItem {
  id: string;
  name: string;
  iconName: string; // matches lucide icon names
  description: string;
  count: number;
}

export interface Booking {
  id: string;
  workerId: string;
  workerName: string;
  profession: string;
  category: string;
  city: string;
  customerName: string;
  customerPhone: string;
  phoneShared: boolean;
  date: string;
  status: 'Requested' | 'Accepted' | 'In Progress' | 'Completed' | 'Cancelled';
  rating: number;
  reviewText: string;
  privacyPreference: 'Always' | 'ActiveOnly' | 'Temporary' | 'Hidden';
  timestamp: number;
  paymentStatus: 'Pending' | 'Completed' | 'Refunded';
}

export const CATEGORIES: CategoryItem[] = [
  {
    id: "government",
    name: "Government Offices",
    iconName: "FileText",
    description: "RTO, Municipal offices, utility boards & help desks",
    count: 240
  },
  {
    id: "electricians",
    name: "Electricians",
    iconName: "Zap",
    description: "Verified emergency electrical repairs & wiring workers",
    count: 145
  },
  {
    id: "plumbers",
    name: "Plumbers",
    iconName: "Droplet",
    description: "Pipe fitting, water leaks & bathroom essentials",
    count: 112
  },
  {
    id: "drivers",
    name: "Drivers",
    iconName: "Car",
    description: "Short trip, hourly cabbie, or permanent chauffeur services",
    count: 89
  },
  {
    id: "hospitals",
    name: "Hospitals",
    iconName: "HeartPulse",
    description: "General medical centers, trauma panels, and ICU info",
    count: 54
  },
  {
    id: "ambulance",
    name: "Ambulance",
    iconName: "Activity",
    description: "24/7 cardiac, pediatric & critical patient transports",
    count: 12
  },
  {
    id: "police",
    name: "Police",
    iconName: "ShieldAlert",
    description: "Local station controls, control rooms, and traffic cells",
    count: 32
  },
  {
    id: "mechanics",
    name: "Mechanics",
    iconName: "Wrench",
    description: "On-road vehicle breakdowns, towing, & garage services",
    count: 96
  },
  {
    id: "tutors",
    name: "Tutors",
    iconName: "GraduationCap",
    description: "K-12 coaching, language mentors, and math specialists",
    count: 130
  },
  {
    id: "customer_care",
    name: "Customer Care",
    iconName: "PhoneCall",
    description: "Essential telecom, banking, and utility corporate desks",
    count: 180
  },
  {
    id: "emergency",
    name: "Emergency Services",
    iconName: "FlameKindling",
    description: "Fire stations, disaster relief, snake catchers & active help",
    count: 14
  },
  {
    id: "local_businesses",
    name: "Local Businesses",
    iconName: "Store",
    description: "Pharmacies, hardware shops, and local daily groceries",
    count: 310
  },
  {
    id: "interior_designer",
    name: "Interior Designer",
    iconName: "Palette",
    description: "Home interior decoration, space planning, and architectural design",
    count: 24
  },
  {
    id: "key_maker",
    name: "Key Maker",
    iconName: "Key",
    description: "Duplicate keys, lock installation, and emergency lock opening",
    count: 18
  },
  {
    id: "painter",
    name: "Painter",
    iconName: "Paintbrush",
    description: "Professional interior and exterior building wall painting services",
    count: 45
  },
  {
    id: "cook",
    name: "Cook",
    iconName: "Utensils",
    description: "Daily home cooking, party catering, and specialized chef services",
    count: 67
  },
  {
    id: "wall_cutting",
    name: "Wall Cutting",
    iconName: "Scissors",
    description: "Concrete wall sawing, slab slicing, and neat door/window cutting",
    count: 11
  },
  {
    id: "real_estate_broker",
    name: "Real-Estate Broker",
    iconName: "Building",
    description: "Flat rental, home buying/selling, and commercial lease assistance",
    count: 82
  },
  {
    id: "flat_caretaker",
    name: "Flat Caretaker",
    iconName: "UserCheck",
    description: "Apartment security monitoring, housekeeping, and key management",
    count: 38
  },
  {
    id: "daily_labour",
    name: "Daily Labour",
    iconName: "Hammer",
    description: "Hard manual labor, construction site workers, and general loaders",
    count: 120
  },
  {
    id: "gardener",
    name: "Gardener",
    iconName: "Sprout",
    description: "Lawn mowing, flower watering, landscape maintenance & pruning",
    count: 29
  },
  {
    id: "baby_sitter",
    name: "Baby Sitter",
    iconName: "Baby",
    description: "Experienced child care, nanny services, and infant baby sitters",
    count: 41
  }
];

export const CLIENT_TESTIMONIALS = [
  {
    quote: "During a midnight power blowout, finding Ravi through DirectoryAi was a lifesaver. The prompt OTP validation gave me complete peace of mind.",
    author: "Ananya Sharma",
    role: "Resident",
    city: "New Delhi"
  },
  {
    quote: "Getting our agency directory online with verified status reduced our citizen inquiries response times and eliminated junk spam calls.",
    author: "Inspector S. Singh",
    role: "Public Relations Officer",
    city: "Chandigarh"
  }
];

export const SEED_LISTINGS: Listing[] = [
  // Government / Utility Directory
  {
    id: "gov-1",
    name: "Central Police Station (Kotwali)",
    profession: "Police Help Desk",
    category: "Government Offices",
    city: "Patna",
    phoneNumber: "0612-2212356",
    verified: true,
    rating: 4.5,
    reviewsCount: 380,
    address: "Gandhi Maidan Road, Near UCO Bank, Patna, Bihar 800001",
    workingHours: "24 Hours (7 Days)",
    complaintType: "Law & Order, Missing Reports, Verification Desk",
    source: "Verified Government Source",
    lastUpdated: "Updated 1 day ago",
    type: "government"
  },
  {
    id: "gov-2",
    name: "RTO Regional Transport Office",
    profession: "RTO Office",
    category: "Government Offices",
    city: "Patna",
    phoneNumber: "0612-2540120",
    verified: true,
    rating: 4.1,
    reviewsCount: 220,
    address: "Combined Office Building, Chhajju Bagh, Patna 800001",
    workingHours: "10:00 AM - 05:00 PM (Mon - Sat)",
    complaintType: "Driving License, Vehicle Regis., Permits",
    source: "Verified Government Source",
    lastUpdated: "Updated May 2026",
    type: "government"
  },
  {
    id: "gov-3",
    name: "Patna Medical College & Hospital (PMCH)",
    profession: "State General Hospital",
    category: "Hospitals",
    city: "Patna",
    phoneNumber: "0612-2300080",
    verified: true,
    rating: 4.2,
    reviewsCount: 890,
    address: "Ashok Rajpath, Muradpur, Patna, Bihar 800004",
    workingHours: "24 Hours Emergency (OPD: 9 AM - 2 PM)",
    complaintType: "Trauma Care, Emergency Ward, Blood Bank",
    source: "Verified Government Source",
    lastUpdated: "Updated 4 hours ago",
    type: "government"
  },
  {
    id: "gov-4",
    name: "State Electricity Distribution Board (PESU)",
    profession: "Electricity Office",
    category: "Government Offices",
    city: "Patna",
    phoneNumber: "1912 / 0612-2504222",
    verified: true,
    rating: 3.9,
    reviewsCount: 654,
    address: "Vidyut Bhawan, Bailey Road, Patna 800021",
    workingHours: "08:00 AM - 08:00 PM (Helpline 24/7)",
    complaintType: "Power Failures, Fuse Blown, Bill Corrections",
    source: "Verified Government Source",
    lastUpdated: "Updated 12 hours ago",
    type: "government"
  },
  {
    id: "gov-5",
    name: "Municipal Corporation Helpdesk (PMC)",
    profession: "Municipal Office",
    category: "Government Offices",
    city: "Patna",
    phoneNumber: "155304 / 0612-2223706",
    verified: true,
    rating: 4.0,
    reviewsCount: 190,
    address: "Mauryalok Complex, C-Block, Budh Marg, Patna 800001",
    workingHours: "09:30 AM - 06:00 PM (Closed Sundays)",
    complaintType: "Water Drainage, Garbage Pickup, Birth/Death Certificates",
    source: "Verified Government Source",
    lastUpdated: "Updated 2 days ago",
    type: "government"
  },

  // Emergency / Ambulance
  {
    id: "emg-1",
    name: "LifeSave Emergency Ambulance Services",
    profession: "Emergency Transport",
    category: "Ambulance",
    city: "Patna",
    phoneNumber: "+91 98350 44108",
    verified: true,
    rating: 4.9,
    reviewsCount: 89,
    experience: "Est. 2012",
    address: "Kankarbagh Main Rd, Opp. Post Office, Patna 800020",
    workingHours: "24 Hours (7 Days)",
    complaintType: "Cardiac/ICU Ambulance, External State Transport",
    source: "Verified Business Registry",
    lastUpdated: "Updated 30 mins ago",
    type: "emergency"
  },
  {
    id: "emg-2",
    name: "Disaster Management Cell Bihar Helpline",
    profession: "Emergency Services",
    category: "Emergency Services",
    city: "State-wide",
    phoneNumber: "0612-2217305",
    verified: true,
    rating: 4.8,
    reviewsCount: 156,
    address: "Sardar Patel Bhawan, Baily Road, Patna",
    workingHours: "24 Hours Response",
    complaintType: "Flood, Earthquake, Extremes & Rescue Operation Support",
    source: "Verified Government Source",
    lastUpdated: "Updated May 2026",
    type: "emergency"
  },

  // Workers / Local Gig Workers
  {
    id: "worker-1",
    name: "Ravi Kumar",
    profession: "Electrician",
    category: "Electricians",
    city: "Patna",
    state: "Bihar",
    languages: ["Hindi", "English"],
    phoneNumber: "+91 94314 82251",
    verified: true,
    rating: 4.8,
    reviewsCount: 154,
    experience: "8+ Years",
    address: "Boring Road Cross, Kidwaipuri, Patna",
    workingHours: "08:00 AM - 09:00 PM",
    source: "Self-Submitted & OTP Verified",
    lastUpdated: "Updated 2 days ago",
    type: "worker"
  },
  {
    id: "worker-2",
    name: "Vikram Sen",
    profession: "Plumber",
    category: "Plumbers",
    city: "Patna",
    state: "Bihar",
    languages: ["Hindi", "Bhojpuri"],
    phoneNumber: "+91 91223 55431",
    verified: true,
    rating: 4.7,
    reviewsCount: 92,
    experience: "5 Years",
    address: "Rajendra Nagar Sector 3, Patna",
    workingHours: "09:00 AM - 08:30 PM",
    source: "Self-Submitted & OTP Verified",
    lastUpdated: "Updated 1 week ago",
    type: "worker"
  },
  {
    id: "worker-3",
    name: "Manpreet Singh",
    profession: "Driver (Hourly / Outstation)",
    category: "Drivers",
    city: "Patna",
    state: "Punjab",
    languages: ["Punjabi", "Hindi", "English"],
    phoneNumber: "+91 70042 11890",
    verified: true,
    rating: 4.9,
    reviewsCount: 114,
    experience: "12+ Years",
    address: "Digha Bridge Colony, Patna",
    workingHours: "Flexible (Night Travels OK)",
    source: "Self-Submitted & OTP Verified",
    lastUpdated: "Updated 3 days ago",
    type: "worker"
  },
  {
    id: "worker-4",
    name: "Dr. Alok Verma",
    profession: "Maths & Physics Tutor",
    category: "Tutors",
    city: "Patna",
    state: "Bihar",
    languages: ["Hindi", "English"],
    phoneNumber: "+91 82103 44876",
    verified: true,
    rating: 4.9,
    reviewsCount: 76,
    experience: "15 Years",
    address: "Kadamkuan Main Road, Patna",
    workingHours: "03:00 PM - 08:00 PM",
    source: "Self-Submitted & OTP Verified",
    lastUpdated: "Updated May 2026",
    type: "worker"
  },
  {
    id: "worker-5",
    name: "Aarti Verma",
    profession: "Interior Designer",
    category: "Interior Designer",
    city: "Patna",
    state: "Bihar",
    languages: ["Hindi", "English"],
    phoneNumber: "+91 95460 11204",
    verified: true,
    rating: 4.9,
    reviewsCount: 38,
    experience: "6 Years",
    address: "Bailey Road, Near Planetarium, Patna",
    workingHours: "10:00 AM - 07:00 PM",
    source: "Self-Submitted & OTP Verified",
    lastUpdated: "Updated 1 day ago",
    type: "worker"
  },
  {
    id: "worker-6",
    name: "Suresh Chawla",
    profession: "Key Maker",
    category: "Key Maker",
    city: "Patna",
    state: "Bihar",
    languages: ["Hindi", "Punjabi"],
    phoneNumber: "+91 98254 99824",
    verified: true,
    rating: 4.7,
    reviewsCount: 45,
    experience: "10 Years",
    address: "Fraser Road, near Patna Junction, Patna",
    workingHours: "08:00 AM - 10:00 PM",
    source: "Self-Submitted & OTP Verified",
    lastUpdated: "Updated 3 days ago",
    type: "worker",
    coords: { lat: 25.6041, lng: 85.1356 }
  },
  {
    id: "worker-7",
    name: "Ramesh Sharma",
    profession: "Painter & Decorator",
    category: "Painter",
    city: "Patna",
    state: "Bihar",
    languages: ["Hindi"],
    phoneNumber: "+91 93041 33421",
    verified: true,
    rating: 4.8,
    reviewsCount: 52,
    experience: "7 Years",
    address: "Kankarbagh Colony Mor, Patna",
    workingHours: "08:30 AM - 06:30 PM",
    source: "Self-Submitted & OTP Verified",
    lastUpdated: "Updated 4 days ago",
    type: "worker"
  },
  {
    id: "worker-8",
    name: "Sunita Devi",
    profession: "Home Cook",
    category: "Cook",
    city: "Patna",
    state: "Bihar",
    languages: ["Hindi", "Maithili"],
    phoneNumber: "+91 79035 88941",
    verified: true,
    rating: 4.9,
    reviewsCount: 68,
    experience: "4 Years",
    address: "Anisabad round-about, Patna",
    workingHours: "07:00 AM - 09:00 PM",
    source: "Self-Submitted & OTP Verified",
    lastUpdated: "Updated May 2026",
    type: "worker"
  },
  {
    id: "worker-9",
    name: "Arjun Sahni",
    profession: "Concrete & Wall Cutting Specialist",
    category: "Wall Cutting",
    city: "Patna",
    state: "Bihar",
    languages: ["Hindi"],
    phoneNumber: "+91 85408 22103",
    verified: true,
    rating: 4.6,
    reviewsCount: 19,
    experience: "5 Years",
    address: "Digha Ghat Road, Patna",
    workingHours: "09:00 AM - 06:00 PM",
    source: "Self-Submitted & OTP Verified",
    lastUpdated: "Updated 1 week ago",
    type: "worker"
  },
  {
    id: "worker-10",
    name: "Manoj Prasad",
    profession: "Real-Estate Broker",
    category: "Real-Estate Broker",
    city: "Patna",
    state: "Bihar",
    languages: ["Hindi", "English"],
    phoneNumber: "+91 99342 00192",
    verified: true,
    rating: 4.8,
    reviewsCount: 97,
    experience: "12 Years",
    address: "Exhibition Road, Patna",
    workingHours: "09:30 AM - 08:00 PM",
    source: "Self-Submitted & OTP Verified",
    lastUpdated: "Updated 2 days ago",
    type: "worker"
  },
  {
    id: "worker-11",
    name: "Jagdish Mahto",
    profession: "Flat Caretaker & Guardian",
    category: "Flat Caretaker",
    city: "Patna",
    state: "Bihar",
    languages: ["Hindi"],
    phoneNumber: "+91 91552 44310",
    verified: true,
    rating: 4.7,
    reviewsCount: 22,
    experience: "9 Years",
    address: "Rajendra Nagar Road No 10, Patna",
    workingHours: "24/7 Security",
    source: "Self-Submitted & OTP Verified",
    lastUpdated: "Updated May 2026",
    type: "worker"
  },
  {
    id: "worker-12",
    name: "Pappu Yadav",
    profession: "Daily Labour",
    category: "Daily Labour",
    city: "Patna",
    state: "Bihar",
    languages: ["Hindi"],
    phoneNumber: "+91 93340 12894",
    verified: true,
    rating: 4.5,
    reviewsCount: 104,
    experience: "3 Years",
    address: "Labour Stand, Income Tax Roundabout, Patna",
    workingHours: "07:30 AM - 05:30 PM",
    source: "Self-Submitted & OTP Verified",
    lastUpdated: "Updated 12 mins ago",
    type: "worker"
  },
  {
    id: "worker-13",
    name: "Ram Ashray",
    profession: "Gardener",
    category: "Gardener",
    city: "Patna",
    state: "Bihar",
    languages: ["Hindi"],
    phoneNumber: "+91 80512 33401",
    verified: true,
    rating: 4.9,
    reviewsCount: 41,
    experience: "8 Years",
    address: "Sanjay Gandhi Botanical Garden back gate, Patna",
    workingHours: "07:00 AM - 06:00 PM",
    source: "Self-Submitted & OTP Verified",
    lastUpdated: "Updated 5 hours ago",
    type: "worker"
  },
  {
    id: "worker-14",
    name: "Reena Kumari",
    profession: "Baby Sitter & Child Care",
    category: "Baby Sitter",
    city: "Patna",
    state: "Bihar",
    languages: ["Hindi", "English"],
    phoneNumber: "+91 74880 12395",
    verified: true,
    rating: 4.9,
    reviewsCount: 57,
    experience: "5 Years",
    address: "Shastri Nagar Sector A, Patna",
    workingHours: "08:00 AM - 08:30 PM",
    source: "Self-Submitted & OTP Verified",
    lastUpdated: "Updated 2 days ago",
    type: "worker"
  },

  // Corporate Customer Care
  {
    id: "cc-1",
    name: "State Bank of India (SBI) Tolllfree",
    profession: "Customer Care",
    category: "Customer Care",
    city: "National",
    phoneNumber: "1800 123 4001",
    verified: true,
    rating: 4.3,
    reviewsCount: 1205,
    address: "SBI Corporate HQ, Mumbai",
    workingHours: "24/7 Support",
    complaintType: "Hotlisting Card, Account Balance, NetBanking Issue",
    source: "Verified Business Registry",
    lastUpdated: "Updated 5 days ago",
    type: "business"
  },
  {
    id: "cc-2",
    name: "Airtel Support Helpline",
    profession: "Customer Care",
    category: "Customer Care",
    city: "National",
    phoneNumber: "198 / 121",
    verified: true,
    rating: 4.0,
    reviewsCount: 2049,
    address: "Bharti Airtel Ltd, Gurugram",
    workingHours: "24/7 Service",
    complaintType: "Broadband, Fiber, Mobile Pre/Postpaid help",
    source: "Verified Business Registry",
    lastUpdated: "Updated May 2026",
    type: "business"
  },
  {
    id: "cc-3",
    name: "LPG Gas Cylinder Booking Helpline",
    profession: "Customer Care",
    category: "Customer Care",
    city: "National",
    phoneNumber: "1800-233-3555",
    verified: true,
    rating: 4.4,
    reviewsCount: 541,
    address: "Union Petroleum Board, New Delhi",
    workingHours: "08:00 AM - 08:00 PM",
    complaintType: "Refill booking support, leakage emergency (leakage helpline is 1906)",
    source: "Verified Government Source",
    lastUpdated: "Updated 2 weeks ago",
    type: "business"
  },
  {
    id: "plumber-deepak",
    name: "Deepak",
    profession: "Emergency Plumber",
    category: "Plumbers",
    city: "Bhubaneswar",
    state: "Odisha",
    languages: ["Hindi"],
    phoneNumber: "95550594105",
    verified: true,
    rating: 4.8,
    reviewsCount: 39,
    experience: "6 Years",
    address: "Bhubaneswar City Center, Odisha",
    workingHours: "08:00 AM - 09:00 PM",
    source: "Verified Business Registry",
    lastUpdated: "Updated today",
    type: "worker"
  },
  {
    id: "plumber-karthik",
    name: "Karthik",
    profession: "Independent Plumber",
    category: "Plumbers",
    city: "Cuttack",
    state: "Odisha",
    languages: ["Hindi"],
    phoneNumber: "8260680859",
    verified: true,
    rating: 4.6,
    reviewsCount: 22,
    experience: "4 Years",
    address: "Sector 4, Cuttack, Odisha",
    workingHours: "09:00 AM - 08:00 PM",
    source: "Self-Submitted & OTP Verified",
    lastUpdated: "Updated May 2026",
    type: "worker"
  },
  {
    id: "plumber-anna",
    name: "Anna",
    profession: "Senior Plumbing Contractor",
    category: "Plumbers",
    city: "Hyderabad",
    state: "Telangana",
    languages: ["Telugu", "English"],
    phoneNumber: "7889472762",
    verified: true,
    rating: 4.9,
    reviewsCount: 84,
    experience: "10+ Years",
    address: "Madhapur, Hyderabad, Telangana",
    workingHours: "07:30 AM - 09:30 PM",
    source: "Self-Submitted & OTP Verified",
    lastUpdated: "Updated 1 hour ago",
    type: "worker"
  },
  {
    id: "plumber-vanket",
    name: "Vanket",
    profession: "Sanitary & Drainage Plumber",
    category: "Plumbers",
    city: "Secunderabad",
    state: "Telangana",
    languages: ["Telugu", "English", "Hindi"],
    phoneNumber: "9885137824",
    verified: true,
    rating: 4.7,
    reviewsCount: 51,
    experience: "7 Years",
    address: "Begumpet Road, Secunderabad, Telangana",
    workingHours: "08:00 AM - 08:30 PM",
    source: "Verified Business Registry",
    lastUpdated: "Updated yesterday",
    type: "worker"
  },
  {
    id: "plumber-gagan",
    name: "Gagan",
    profession: "Home & Apartment Plumber",
    category: "Plumbers",
    city: "Patna",
    state: "Bihar",
    languages: ["Hindi", "English"],
    phoneNumber: "9515263701",
    verified: true,
    rating: 4.5,
    reviewsCount: 18,
    experience: "3 Years",
    address: "Kankarbagh High Road, Patna, Bihar",
    workingHours: "09:00 AM - 07:00 PM",
    source: "Self-Submitted & OTP Verified",
    lastUpdated: "Updated 3 days ago",
    type: "worker"
  },
  {
    id: "plumber-binod",
    name: "Binod",
    profession: "Fittings & Pipeline Worker",
    category: "Plumbers",
    city: "Rourkela",
    state: "Odisha",
    languages: ["Hindi"],
    phoneNumber: "6303520753",
    verified: true,
    rating: 4.8,
    reviewsCount: 42,
    experience: "8 Years",
    address: "Main Market, Rourkela, Odisha",
    workingHours: "08:30 AM - 08:30 PM",
    source: "Verified Business Registry",
    lastUpdated: "Updated 2 hours ago",
    type: "worker"
  },
  {
    id: "plumber-prashant",
    name: "Prashant",
    profession: "Industrial Plumber",
    category: "Plumbers",
    city: "Mumbai",
    state: "Maharashtra",
    languages: ["Hindi", "Marathi"],
    phoneNumber: "9032073008",
    verified: true,
    rating: 4.9,
    reviewsCount: 110,
    experience: "9+ Years",
    address: "Andheri West, Mumbai, Maharashtra",
    workingHours: "24 Hours (7 Days)",
    source: "Self-Submitted & OTP Verified",
    lastUpdated: "Updated May 2026",
    type: "worker"
  },
  {
    id: "plumber-tulu",
    name: "Tulu",
    profession: "Municipal Water Line Plumber",
    category: "Plumbers",
    city: "Kochi",
    state: "Kerala",
    languages: ["Hindi", "Malayalam"],
    phoneNumber: "7848936435",
    verified: true,
    rating: 4.7,
    reviewsCount: 31,
    experience: "5 Years",
    address: "MG Road, Ernakulam, Kochi, Kerala",
    workingHours: "09:00 AM - 09:00 PM",
    source: "Self-Submitted & OTP Verified",
    lastUpdated: "Updated yesterday",
    type: "worker"
  },
  {
    id: "plumber-ravi",
    name: "Ravi Plumbing Services",
    profession: "Emergency Plumbing & Water Tank Repair",
    category: "Plumbers",
    city: "Hyderabad",
    state: "Telangana",
    languages: ["Telugu", "Hindi", "English"],
    phoneNumber: "9876554321",
    verified: true,
    rating: 4.8,
    reviewsCount: 104,
    experience: "12 Years",
    address: "Kukatpally Main Road, Hyderabad, Telangana",
    workingHours: "24 Hours (7 Days)",
    source: "Verified Business Registry",
    lastUpdated: "Updated 10 mins ago",
    type: "worker"
  },
  {
    id: "plumber-ahmed",
    name: "Ahmed Pipe Solutions",
    profession: "Advanced Pipe Fitting & Leak Detection",
    category: "Plumbers",
    city: "Hyderabad",
    state: "Telangana",
    languages: ["Telugu", "Hindi", "Urdu"],
    phoneNumber: "9123456789",
    verified: true,
    rating: 4.6,
    reviewsCount: 57,
    experience: "8 Years",
    address: "Banjara Hills Road No 10, Hyderabad, Telangana",
    workingHours: "08:00 AM - 10:00 PM",
    source: "Verified Business Registry",
    lastUpdated: "Updated yesterday",
    type: "worker"
  },
  {
    id: "plumber-sai",
    name: "Sai Plumbing Works",
    profession: "General Plumbing & Sanitation Expert",
    category: "Plumbers",
    city: "Hyderabad",
    state: "Telangana",
    languages: ["Telugu", "English"],
    phoneNumber: "9234567890",
    verified: true,
    rating: 4.7,
    reviewsCount: 79,
    experience: "5 Years",
    address: "Metro Station Pillar 42, Miyapur, Hyderabad, Telangana",
    workingHours: "09:00 AM - 08:00 PM",
    source: "Self-Submitted & OTP Verified",
    lastUpdated: "Updated today",
    type: "worker"
  },
  {
    id: "plumber-royal",
    name: "Royal Home Repairs",
    profession: "Complete Bathroom & Kitchen Plumbing Setups",
    category: "Plumbers",
    city: "Hyderabad",
    state: "Telangana",
    languages: ["Hindi", "English"],
    phoneNumber: "9345678901",
    verified: true,
    rating: 4.5,
    reviewsCount: 33,
    experience: "4 Years",
    address: "Gachibowli Outer Ring Road, Hyderabad, Telangana",
    workingHours: "09:00 AM - 09:00 PM",
    source: "Self-Submitted & OTP Verified",
    lastUpdated: "Updated 3 hours ago",
    type: "worker"
  },
  {
    id: "plumber-metro",
    name: "Metro Plumbing Experts",
    profession: "Commercial & Modern Residential Drainage",
    category: "Plumbers",
    city: "Hyderabad",
    state: "Telangana",
    languages: ["Telugu", "English", "Hindi"],
    phoneNumber: "9456789012",
    verified: true,
    rating: 4.9,
    reviewsCount: 120,
    experience: "15 Years",
    address: "Ameerpet Cross Roads, Hyderabad, Telangana",
    workingHours: "24 Hours (7 Days)",
    source: "Verified Business Registry",
    lastUpdated: "Updated today",
    type: "worker"
  }
];
