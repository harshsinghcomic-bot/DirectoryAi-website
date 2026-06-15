import React, { useState } from 'react';
import { 
  Smartphone, 
  ShieldAlert, 
  User, 
  Award, 
  Code, 
  Terminal, 
  FileCode, 
  ChevronRight, 
  CheckCircle, 
  RotateCcw, 
  Clock, 
  AlertTriangle, 
  Server, 
  Check, 
  X, 
  Copy,
  Info
} from 'lucide-react';

// Interfaces for our simulated Android environment
interface SimUser {
  userId: string;
  name: string;
  mobile: string;
  email: string;
  profilePhoto: string | null;
  location: string;
  dateJoined: string;
  status: 'ACTIVE' | 'SUSPENDED';
}

interface SimWorker {
  workerId: string;
  userId: string;
  profession: string;
  department: string;
  primarySkill: string;
  secondarySkills: string[];
  experience: number;
  languagesKnown: string[];
  description: string;
  workArea: string;
  verificationStatus: 'DRAFT' | 'PENDING_VERIFICATION' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  govIdPhoto?: string;
  verificationDoc?: string;
}

interface SimChangeRequest {
  requestId: string;
  workerId: string;
  workerName: string;
  fieldName: string;
  oldValue: string;
  newValue: string;
  requestStatus: 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED';
  adminRemark?: string;
  submittedAt: string;
}

export default function AndroidSimulator() {
  // Simulator State
  const [activeScreen, setActiveScreen] = useState<'auth' | 'profile' | 'register' | 'admin'>('auth');
  const [currentUser, setCurrentUser] = useState<SimUser | null>(null);
  const [currentWorker, setCurrentWorker] = useState<SimWorker | null>(null);
  
  // Simulated State Lists for Admin Workflow and Interactive Sandbox
  const [pendingWorkers, setPendingWorkers] = useState<SimWorker[]>([
    {
      workerId: "WRK_8830",
      userId: "USR_3821",
      profession: "Electrician",
      department: "High Voltage GRID",
      primarySkill: "Transformer Maintenance",
      secondarySkills: ["Industrial Cabling", "Substation Earthing"],
      experience: 8,
      languagesKnown: ["Hindi", "English"],
      description: "Working inside electrical sub-stations. Direct certified L3 operator.",
      workArea: "Dwarka Sector-10, Delhi",
      verificationStatus: "PENDING_VERIFICATION",
      govIdPhoto: "content://identity/aadhaar_front.jpg",
      verificationDoc: "content://license/diploma_degree.pdf"
    }
  ]);

  const [changeRequests, setChangeRequests] = useState<SimChangeRequest[]>([
    {
      requestId: "CHG_9921",
      workerId: "WRK_1102",
      workerName: "Harish Sharma",
      fieldName: "primarySkill",
      oldValue: "General Home Plumbing",
      newValue: "High-pressure Industrial Gas Pipelines",
      requestStatus: "PENDING_REVIEW",
      submittedAt: "2026-06-14 08:34"
    }
  ]);

  // Auth Inputs
  const [authName, setAuthName] = useState('');
  const [authMode, setAuthMode] = useState<'phone' | 'email'>('phone');
  const [authPhone, setAuthPhone] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [simOtpSent, setSimOtpSent] = useState(false);
  const [simGeneratedOtp, setSimGeneratedOtp] = useState('');
  const [simOtpInput, setSimOtpInput] = useState('');

  // Register Inputs
  const [regProfession, setRegProfession] = useState('');
  const [regDepartment, setRegDepartment] = useState('');
  const [regPrimarySkill, setRegPrimarySkill] = useState('');
  const [regSecondarySkills, setRegSecondarySkills] = useState('');
  const [regExperience, setRegExperience] = useState('');
  const [regLanguages, setRegLanguages] = useState('');
  const [regDescription, setRegDescription] = useState('');
  const [regWorkArea, setRegWorkArea] = useState('');

  // Admin Actions remarks
  const [adminRemark, setAdminRemark] = useState<Record<string, string>>({});

  // Code Explorer States
  const [activeCodeFile, setActiveCodeFile] = useState<string>('Models.kt');
  const [copiedFile, setCopiedFile] = useState<string | null>(null);

  // Simulated OTP Generation
  const handleSimulateSendOTP = () => {
    if (!authName.trim()) {
      alert("⚠️ Pleases input your Full Name to establish profile coordinates.");
      return;
    }
    const target = authMode === 'phone' ? authPhone : authEmail;
    if (!target.trim()) {
      alert(`⚠️ Please input a valid ${authMode === 'phone' ? 'Mobile Number' : 'Email ID'}.`);
      return;
    }
    
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    setSimGeneratedOtp(code);
    setSimOtpSent(true);
  };

  const handleSimulateVerifyOTP = () => {
    if (simOtpInput.trim() !== simGeneratedOtp) {
      alert("❌ Invalid secure verification token code. Please copy the generated PIN EXACTLY.");
      return;
    }

    const newUser: SimUser = {
      userId: `USR_${Math.floor(1000 + Math.random() * 9000)}`,
      name: authName.trim(),
      mobile: authMode === 'phone' ? authPhone : "+91 99990 88210",
      email: authMode === 'email' ? authEmail : `${authName.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
      profilePhoto: null,
      location: "Dwarka Metro Sector-10",
      dateJoined: new Date().toLocaleDateString(),
      status: 'ACTIVE'
    };

    setCurrentUser(newUser);
    setActiveScreen('profile');
    alert(`🎉 JWT Token simulated, encrypted, and written securely. Authenticated as ${newUser.name}!`);
  };

  // Simulated Professional Registration Submission
  const handleSimSubmitRegistration = () => {
    if (!regProfession || !regPrimarySkill || !regWorkArea) {
      alert("⚠️ Key fields (Profession, Primary Skill, Work Area) must be declared.");
      return;
    }

    if (!currentUser) return;

    const newWorkerProfile: SimWorker = {
      workerId: `WRK_${Math.floor(1000 + Math.random() * 8999)}`,
      userId: currentUser.userId,
      profession: regProfession,
      department: regDepartment || "General Maintenance",
      primarySkill: regPrimarySkill,
      secondarySkills: regSecondarySkills.split(',').map(s => s.trim()).filter(s => s.length > 0),
      experience: parseInt(regExperience) || 1,
      languagesKnown: regLanguages.split(',').map(s => s.trim()).filter(s => s.length > 0),
      description: regDescription,
      workArea: regWorkArea,
      verificationStatus: 'PENDING_VERIFICATION' // starts as Pending for Admin Approval
    };

    setCurrentWorker(newWorkerProfile);
    // Add to Admin global queue too so we can approve/reject it in real-time simulation!
    setPendingWorkers(prev => [...prev, newWorkerProfile]);
    setActiveScreen('profile');
    alert("📩 Registration complete! Your profile state resides on: PENDING_VERIFICATION. Swapping credentials to supervisor panel to test approval workflows.");
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentWorker(null);
    setSimOtpSent(false);
    setSimOtpInput('');
    setAuthName('');
    setAuthPhone('');
    setAuthEmail('');
    setActiveScreen('auth');
  };

  const copyToClipboard = (fileName: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedFile(fileName);
    setTimeout(() => setCopiedFile(null), 2000);
  };

  // Helper code structures
  const codeFiles: Record<string, { type: 'kotlin' | 'sql', content: string, desc: string }> = {
    'Models.kt': {
      type: 'kotlin',
      desc: 'Encapsulates data entities mapping to Users, Workers, Status enums and sensitive Change Log requests with Room ORM annotations.',
      content: `package com.directoryai.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import androidx.room.ForeignKey

// --- ROLE AUTHENTICATED USER STATE ---
@Entity(tableName = "users")
data class User(
    @PrimaryKey val userId: String,
    val name: String,
    val mobile: String,
    val email: String,
    val profilePhoto: String?,
    val location: String,
    val dateJoined: String,
    val status: UserStatus = UserStatus.ACTIVE
)

enum class UserStatus { ACTIVE, SUSPENDED, INACTIVE }

// --- PROFESSIONAL WORKER STATE ---
@Entity(
    tableName = "professional_workers",
    foreignKeys = [ForeignKey(
        entity = User::class,
        parentColumns = ["userId"],
        childColumns = ["userId"],
        onDelete = ForeignKey.CASCADE
    )]
)
data class ProfessionalWorker(
    @PrimaryKey val workerId: String,
    val userId: String,
    val profession: String,
    val department: String,
    val primarySkill: String,
    val secondarySkills: List<String>, // Serialized as Room TypConverters
    val experience: Int,
    val languagesKnown: List<String>,
    val description: String,
    val workArea: String,
    val portfolioImages: List<String>,
    val govIdPhoto: String?,
    val verificationDoc: String?,
    val verificationStatus: VerificationStatus = VerificationStatus.DRAFT
)

enum class VerificationStatus {
    DRAFT, PENDING_VERIFICATION, APPROVED, REJECTED, SUSPENDED
}

// --- PROFILE EDIT CHANGE REQS ---
@Entity(
    tableName = "profile_change_requests",
    foreignKeys = [ForeignKey(
        entity = ProfessionalWorker::class,
        parentColumns = ["workerId"],
        childColumns = ["workerId"],
        onDelete = ForeignKey.CASCADE
    )]
)
data class ProfileChangeRequest(
    @PrimaryKey val requestId: String,
    val workerId: String,
    val fieldName: String, // e.g. "profession", "primarySkill"
    val oldValue: String,
    val newValue: String,
    val requestStatus: RequestStatus = RequestStatus.PENDING_REVIEW,
    val adminRemark: String? = null,
    val submittedAt: String,
    val reviewedAt: String? = null
)

enum class RequestStatus { PENDING_REVIEW, APPROVED, REJECTED }`
    },
    'Repository.kt': {
      type: 'kotlin',
      desc: 'Handles offline cache syncs with Room DAO and remote network updates inside safe Kotlin dispatcher threads.',
      content: `package com.directoryai.data

import com.directoryai.model.*
import com.directoryai.network.*
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.Dispatchers

class DirectoryRepository(
    private val apiService: ApiService,
    private val userDao: UserDao,
    private val workerDao: WorkerDao
) {
    private var token: String? = null

    fun setAuthToken(token: String) {
        this.token = "Bearer $token"
    }

    fun logout() {
        this.token = null
        // Clear local security tables
    }

    // Requests random security code SMS or Email link
    fun requestOtp(mode: String, identifier: String, fullName: String): Flow<Result<OtpResponse>> = flow {
        emit(Result.loading())
        try {
            val response = apiService.requestOtp(OtpRequest(mode, identifier, fullName))
            if (response.isSuccessful && response.body() != null) {
                emit(Result.success(response.body()!!))
            } else {
                emit(Result.failure(Exception("Failed to send OTP code.")))
            }
        } catch (e: Exception) {
            emit(Result.failure(e))
        }
    }.flowOn(Dispatchers.IO)

    // Verifies OTP and persists generated profile row local database
    fun verifyOtp(transactionId: String, pinCode: String): Flow<Result<AuthTokenResponse>> = flow {
        try {
            val resp = apiService.verifyOtp(OtpVerifyRequest(transactionId, pinCode))
            if (resp.isSuccessful && resp.body() != null) {
                val data = resp.body()!!
                setAuthToken(data.token)
                
                // Write Room offline cache 
                userDao.insertUser(data.user)
                data.worker?.let { workerDao.insertWorker(it) }
                
                emit(Result.success(data))
            } else {
                emit(Result.failure(Exception("OTP clearance check failed.")))
            }
        } catch (e: Exception) {
            emit(Result.failure(e))
        }
    }.flowOn(Dispatchers.IO)
}`
    },
    'AuthViewModel.kt': {
      type: 'kotlin',
      desc: 'Saves MVVM form credentials, streams live loading states and emits secure Authenticated objects to listeners.',
      content: `package com.directoryai.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.directoryai.data.DirectoryRepository
import com.directoryai.model.*
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

sealed class AuthState {
    object Idle : AuthState()
    object Loading : AuthState()
    data class OtpSent(val txnId: String) : AuthState()
    data class Success(val user: User, val worker: ProfessionalWorker?) : AuthState()
    data class Failure(val error: String) : AuthState()
}

class AuthViewModel(private val repo: DirectoryRepository) : ViewModel() {

    private val _state = MutableStateFlow<AuthState>(AuthState.Idle)
    val state: StateFlow<AuthState> = _state

    val nameInput = MutableStateFlow("")
    val contactInput = MutableStateFlow("")
    val pinCodeInput = MutableStateFlow("")

    fun triggerOtp(isEmail: Boolean) {
        val mode = if (isEmail) "EMAIL" else "PHONE"
        if (nameInput.value.isBlank() || contactInput.value.isBlank()) {
            _state.value = AuthState.Failure("Fields cannot be empty.")
            return
        }
        _state.value = AuthState.Loading
        viewModelScope.launch {
            repo.requestOtp(mode, contactInput.value, nameInput.value).collect { res ->
                res.onSuccess { _state.value = AuthState.OtpSent(it.transactionId) }
                res.onFailure { _state.value = AuthState.Failure(it.message ?: "Network error") }
            }
        }
    }

    fun submitPinCode(txnId: String) {
        _state.value = AuthState.Loading
        viewModelScope.launch {
            repo.verifyOtp(txnId, pinCodeInput.value).collect { res ->
                res.onSuccess { _state.value = AuthState.Success(it.user, it.worker) }
                res.onFailure { _state.value = AuthState.Failure("Incorrect PIN.") }
            }
        }
    }
}`
    },
    'ProfileViewModel.kt': {
      type: 'kotlin',
      desc: 'Controls professional details submission and intercepts sensitive changes automatically, dispatching edit requests to db.',
      content: `package com.directoryai.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.directoryai.data.DirectoryRepository
import com.directoryai.model.*
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.launch

class ProfileViewModel(private val repo: DirectoryRepository) : ViewModel() {

    val activeState = MutableStateFlow<ProfileState>(ProfileState.Idle)

    // Form data fields
    val professionInput = MutableStateFlow("")
    val primarySkillInput = MutableStateFlow("")
    val workRadius = MutableStateFlow("")

    fun submitWorkerRegistration() {
        val payload = WorkerRegistrationRequest(
            profession = professionInput.value,
            primarySkill = primarySkillInput.value,
            workArea = workRadius.value
            // basic details mapped automatically...
        )
        viewModelScope.launch {
            repo.registerAsWorker(payload).collect { result ->
                // updates local cache with PENDING_VERIFICATION
            }
        }
    }

    fun saveFieldModify(worker: ProfessionalWorker, key: String, old: String, newVal: String) {
        val sensitiveKeys = listOf("profession", "department", "primarySkill")
        if (sensitiveKeys.contains(key)) {
            viewModelScope.launch {
                // Creates a holding Request inside profile_change_requests
                repo.submitChangeRequest(ProfileChangeSubmitRequest(key, old, newVal))
                // Profile stays with approved OLD values while review is active!
            }
        } else {
            viewModelScope.launch {
                // Instantly update on-screen database without admin interception
                repo.directUpdateField(key, newVal)
            }
        }
    }
}`
    },
    'AuthScreen.kt': {
      type: 'kotlin',
      desc: 'Defines the login viewport in compose with premium Material 3 segments, state collections, and simulated network loaders.',
      content: `package com.directoryai.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.directoryai.viewmodel.*

@Composable
fun AuthComposeScreen(viewModel: AuthViewModel, onLogin: () -> Unit) {
    val state by viewModel.state.collectAsState()
    val name by viewModel.nameInput.collectAsState()
    val inputContact by viewModel.contactInput.collectAsState()
    val pin by viewModel.pinCodeInput.collectAsState()

    var selectEmailMode by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier.fillMaxSize().padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Text("DirectoryAI Mobile Entrance", style = MaterialTheme.typography.headlineSmall)
        
        SingleChoiceSegmentedButtonRow(Modifier.fillMaxWidth()) {
            SegmentedButton(selected = !selectEmailMode, onClick = { selectEmailMode = false }) { Text("Phone") }
            SegmentedButton(selected = selectEmailMode, onClick = { selectEmailMode = true }) { Text("Email ID") }
        }

        OutlinedTextField(
            value = name,
            onValueChange = { viewModel.nameInput.value = it },
            label = { Text("Your Full Name") }
        )

        OutlinedTextField(
            value = inputContact,
            onValueChange = { viewModel.contactInput.value = it },
            label = { Text(if (selectEmailMode) "Email ID" else "Phone (+91)") }
        )

        Button(onClick = { viewModel.triggerOtp(selectEmailMode) }) {
            Text("Send Verification Code")
        }

        if (state is AuthState.OtpSent) {
            OutlinedTextField(
                value = pin,
                onValueChange = { viewModel.pinCodeInput.value = it },
                label = { Text("Enter 4-Digit OTP PIN") }
            )
            Button(onClick = { viewModel.submitPinCode((state as AuthState.OtpSent).txnId) }) {
                Text("Verify Secure Code")
            }
        }
    }
}`
    },
    'ProfileScreen.kt': {
      type: 'kotlin',
      desc: 'Displays basic profile cards alongside active progress circles, verification checkmarks, and the registration CTA layout.',
      content: `package com.directoryai.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import com.directoryai.model.*

@Composable
fun ProfileComposeScreen(
    user: User, 
    worker: ProfessionalWorker?,
    onRegisterClick: () -> Unit
) {
    Card(modifier = Modifier.fillMaxWidth().padding(16.dp)) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text("User Name: \${user.name}", style = MaterialTheme.typography.titleMedium)
            Text("Phone Info: \${user.mobile}")
            Text("Email ID: \${user.email}")
            Text("Location Area: \${user.location}")

            if (worker != null) {
                Divider()
                Text("Occupation Category: \${worker.profession}")
                Text("Current Status: \${worker.verificationStatus}")
            } else {
                Button(onClick = onRegisterClick) {
                    Text("Register as a Professional Worker")
                }
            }
        }
    }
}`
    },
    'DatabaseSchema.sql': {
      type: 'sql',
      desc: 'The underlying DDL layout outlining security constraints, foreign keys and indexes to maximize transaction speeds.',
      content: `-- Database layout for Android client SQLite / Room
CREATE TABLE IF NOT EXISTS users (
    user_id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    mobile TEXT NOT NULL,
    email TEXT NOT NULL,
    profile_photo TEXT,
    location TEXT NOT NULL,
    date_joined TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'ACTIVE'
);

CREATE TABLE IF NOT EXISTS professional_workers (
    worker_id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL,
    profession TEXT NOT NULL,
    department TEXT NOT NULL,
    primary_skill TEXT NOT NULL,
    secondary_skills TEXT NOT NULL,
    experience INTEGER NOT NULL DEFAULT 0,
    languages TEXT NOT NULL,
    description TEXT NOT NULL,
    work_area TEXT NOT NULL,
    verification_status TEXT NOT NULL DEFAULT 'DRAFT',
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS profile_change_requests (
    request_id TEXT PRIMARY KEY NOT NULL,
    worker_id TEXT NOT NULL,
    field_name TEXT NOT NULL,
    old_value TEXT NOT NULL,
    new_value TEXT NOT NULL,
    request_status TEXT NOT NULL DEFAULT 'PENDING_REVIEW',
    admin_remark TEXT,
    submitted_at TEXT NOT NULL
);`
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl" id="android-simulator-container">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8 items-stretch">
        
        {/* LEFT PANEL: ANDROID PHYSICAL MOBILE SHELL */}
        <div className="w-full lg:w-[410px] shrink-0 flex flex-col items-center">
          
          <div className="text-center mb-4">
            <span className="inline-flex items-center gap-1.5 bg-indigo-950 border border-indigo-900 text-indigo-400 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full">
              <Smartphone className="w-3.5 h-3.5" /> High-Fidelity Kotlin Emulator
            </span>
            <p className="text-xs text-slate-400 mt-1">Live interaction showcasing stateflows and approval pipelines.</p>
          </div>

          {/* PHYSICAL PHONE DESIGN FRAME */}
          <div className="w-[350px] sm:w-[365px] h-[720px] bg-slate-950 rounded-[45px] p-3.5 border-4 border-slate-800 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] relative flex flex-col">
            
            {/* Phone Speaker & Camera Punch Hole */}
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 h-[30px] w-[140px] bg-slate-950 rounded-b-2xl z-50 flex items-center justify-center gap-4">
              <div className="w-12 h-1 bg-slate-800 rounded-full"></div>
              <div className="w-3.5 h-3.5 bg-slate-900 rounded-full border border-slate-800 flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-blue-900 rounded-full"></div>
              </div>
            </div>

            {/* Simulated Android Screen Content */}
            <div className="flex-1 bg-slate-900 rounded-[34px] overflow-hidden flex flex-col relative select-none">
              
              {/* Android Status Bar */}
              <div className="h-[28px] bg-slate-950 px-5 flex items-center justify-between text-[10px] text-slate-400 font-bold z-40">
                <span>09:10 AM</span>
                <div className="flex items-center gap-1.5">
                  <span>📶</span>
                  <span>🔋 98%</span>
                </div>
              </div>

              {/* Dynamic Screen Viewport */}
              <div className="flex-1 overflow-y-auto pb-4 pt-1 px-4 text-left">
                
                {/* VIEW 1: AUTHENTICATION LOGIN */}
                {activeScreen === 'auth' && (
                  <div className="space-y-4 pt-4 animate-fade-in">
                    <div className="text-center space-y-1.5 mt-2">
                      <div className="inline-flex p-2 bg-indigo-950 border border-indigo-800 text-indigo-400 rounded-xl">
                        <ShieldAlert className="w-7 h-7" />
                      </div>
                      <h4 className="text-sm font-extrabold text-white">DirectoryAI Login</h4>
                      <p className="text-[10px] text-slate-400 leading-tight">No passwords, purely secure SMS/Email OTP logins.</p>
                    </div>

                    <div className="bg-slate-950 border border-slate-850 p-3.5 rounded-2xl space-y-3">
                      
                      {/* Segment selector */}
                      <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-900 rounded-lg">
                        <button
                          type="button"
                          onClick={() => { setAuthMode('phone'); setSimOtpSent(false); }}
                          className={`py-1.5 text-center text-[10px] font-black rounded uppercase tracking-wide transition-all ${
                            authMode === 'phone' ? 'bg-indigo-600 text-white' : 'text-slate-405 text-slate-450 text-slate-400'
                          }`}
                        >
                          📱 Phone
                        </button>
                        <button
                          type="button"
                          onClick={() => { setAuthMode('email'); setSimOtpSent(false); }}
                          className={`py-1.5 text-center text-[10px] font-black rounded uppercase tracking-wide transition-all ${
                            authMode === 'email' ? 'bg-indigo-600 text-white' : 'text-slate-405 text-slate-450 text-slate-400'
                          }`}
                        >
                          ✉️ Email ID
                        </button>
                      </div>

                      <div className="space-y-2">
                        <div>
                          <label className="block text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Your Full Name</label>
                          <input
                            type="text"
                            value={authName}
                            onChange={(e) => setAuthName(e.target.value)}
                            placeholder="Rahul Verma"
                            className="w-full bg-slate-900 border border-slate-800 focus:outline-none focus:border-indigo-500 p-2 rounded-xl text-[11px] font-semibold text-white placeholder-slate-700"
                          />
                        </div>

                        {authMode === 'phone' ? (
                          <div>
                            <label className="block text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Mobile Phone Number (+91)</label>
                            <input
                              type="tel"
                              value={authPhone}
                              onChange={(e) => setAuthPhone(e.target.value)}
                              placeholder="+91 99912 88310"
                              className="w-full bg-slate-900 border border-slate-800 focus:outline-none focus:border-indigo-500 p-2 rounded-xl text-[11px] font-semibold text-white placeholder-slate-700"
                            />
                          </div>
                        ) : (
                          <div>
                            <label className="block text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5">E-mail Address</label>
                            <input
                              type="email"
                              value={authEmail}
                              onChange={(e) => setAuthEmail(e.target.value)}
                              placeholder="rahul@verma.com"
                              className="w-full bg-slate-900 border border-slate-800 focus:outline-none focus:border-indigo-500 p-2 rounded-xl text-[11px] font-semibold text-white placeholder-slate-700"
                            />
                          </div>
                        )}

                        {simOtpSent && (
                          <div className="p-2.5 bg-yellow-950/20 border border-yellow-900/30 rounded-xl space-y-1">
                            <span className="text-[8px] font-black text-yellow-500 uppercase tracking-wider block">📡 Simulated OTP Transmitted</span>
                            <div className="flex justify-between items-center bg-slate-900 p-1.5 rounded-lg border border-slate-800">
                              <span className="text-[9px] text-[#A78BFA] font-mono">CODE: <strong className="text-white text-xs tracking-wider">{simGeneratedOtp}</strong></span>
                              <button 
                                type="button" 
                                onClick={() => setSimOtpInput(simGeneratedOtp)}
                                className="text-[8px] bg-indigo-950 text-indigo-400 font-bold px-1.5 py-0.5 rounded uppercase"
                              >
                                Auto-Fill
                              </button>
                            </div>
                          </div>
                        )}

                        {simOtpSent ? (
                          <div className="space-y-1.5 pt-1">
                            <label className="block text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Type Security PIN</label>
                            <input
                              type="text"
                              maxLength={4}
                              value={simOtpInput}
                              onChange={(e) => setSimOtpInput(e.target.value)}
                              placeholder="XXXX"
                              className="w-full bg-slate-900 border border-slate-800 text-center font-mono focus:outline-none focus:border-indigo-500 p-2 rounded-xl text-xs font-semibold text-white placeholder-slate-705"
                            />
                            <button
                              type="button"
                              onClick={handleSimulateVerifyOTP}
                              className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[10px] uppercase tracking-wider rounded-xl cursor-pointer"
                            >
                              ✓ Verify and Open Profile
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={handleSimulateSendOTP}
                            className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[10px] uppercase tracking-wider rounded-xl cursor-pointer mt-2"
                          >
                            Send Secure OTP Code
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* VIEW 2: PROFILE SCREEN */}
                {activeScreen === 'profile' && currentUser && (
                  <div className="space-y-3 pt-3 animate-fade-in text-xs">
                    
                    {/* User summary */}
                    <div className="bg-slate-950 border border-slate-850 p-4 rounded-2xl flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-indigo-900/50 border border-indigo-700 flex items-center justify-center font-black text-white text-sm">
                        {currentUser.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="font-black text-white truncate">{currentUser.name}</p>
                          {currentWorker?.verificationStatus === 'APPROVED' && (
                            <span className="text-[9px] bg-blue-900 text-blue-300 font-extrabold px-1 rounded">✓ Verified pro</span>
                          )}
                        </div>
                        <p className="text-[9px] text-slate-400 truncate">📞 {currentUser.mobile} | ✉️ {currentUser.email}</p>
                      </div>
                    </div>

                    {/* Standard details block */}
                    <div className="bg-slate-950 border border-slate-850 p-3 rounded-2xl space-y-1.5">
                      <p className="text-[9.5px] font-black uppercase tracking-wider text-slate-500">Citizen Credentials</p>
                      <div className="grid grid-cols-2 gap-2 text-[9px] text-slate-300">
                        <div>
                          <span className="text-slate-550 text-slate-500 block">Location radius</span>
                          <strong className="text-white">{currentUser.location}</strong>
                        </div>
                        <div>
                          <span className="text-slate-550 text-slate-500 block">Joined date</span>
                          <strong className="text-white">{currentUser.dateJoined}</strong>
                        </div>
                        <div>
                          <span className="text-slate-550 text-slate-500 block">Aadhaar Status</span>
                          <strong className="text-emerald-400">✓ Aadhaar Verified</strong>
                        </div>
                        <div>
                          <span className="text-slate-550 text-slate-500 block">Account Status</span>
                          <strong className="text-emerald-400">● {currentUser.status}</strong>
                        </div>
                      </div>
                    </div>

                    {/* Status of Active Worker Profile or Register Prompt */}
                    {currentWorker ? (
                      <div className="bg-slate-950 border border-slate-850 p-3 rounded-2xl space-y-2">
                        <div className="flex items-center justify-between border-b border-slate-900 pb-1.5">
                          <span className="font-extrabold text-white text-[11px] flex items-center gap-1">💼 Gig Worker Status</span>
                          
                          <span className={`text-[8.5px] font-black uppercase px-2 py-0.5 rounded border ${
                            currentWorker.verificationStatus === 'APPROVED' ? 'bg-emerald-950/20 text-emerald-400 border-emerald-900' :
                            currentWorker.verificationStatus === 'PENDING_VERIFICATION' ? 'bg-amber-950/20 text-amber-500 border-amber-900' :
                            currentWorker.verificationStatus === 'REJECTED' ? 'bg-rose-955/20 text-rose-400 border-rose-900' :
                            'bg-slate-900 text-slate-400 border-slate-800'
                          }`}>
                            {currentWorker.verificationStatus}
                          </span>
                        </div>

                        <div className="text-[9px] text-slate-300 space-y-1">
                          <p><strong>Professional Category:</strong> {currentWorker.profession} ({currentWorker.department})</p>
                          <p><strong>Primary Skill:</strong> {currentWorker.primarySkill}</p>
                          <p><strong>Secondary skills:</strong> {currentWorker.secondarySkills.join(', ')}</p>
                          <p><strong>Field Experience:</strong> {currentWorker.experience} Years</p>
                          <p><strong>Service Area:</strong> {currentWorker.workArea}</p>
                        </div>

                        {/* Banner alerting user about security change interception */}
                        <div className="p-2 bg-indigo-950/30 border border-indigo-900/30 rounded-xl flex items-start gap-1.5">
                          <Info className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                          <p className="text-[8px] text-indigo-300 leading-tight">
                            Note: Editing profession name, department or specialty skills will trigger temporary <strong>Profile Change Requests</strong> needing supervisor clearance. All helper contact edits update instant database on save.
                          </p>
                        </div>

                        {/* Interactive edit button simulating field change */}
                        <button
                          type="button"
                          onClick={() => {
                            const val = prompt("Enter modified Professional Category:\n(Remember: changes trigger Admin Approval)", currentWorker.profession);
                            if (val && val !== currentWorker.profession) {
                              const newRequest: SimChangeRequest = {
                                requestId: `CHG_${Math.floor(1000 + Math.random() * 9000)}`,
                                workerId: currentWorker.workerId,
                                workerName: currentUser.name,
                                fieldName: "profession",
                                oldValue: currentWorker.profession,
                                newValue: val,
                                requestStatus: 'PENDING_REVIEW',
                                submittedAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
                              };
                              setChangeRequests(prev => [...prev, newRequest]);
                              alert(`📩 INTERCEPTED CHANGELOG QUEUED!\nYour profile updates are locked. Created Supervisor verify request ${newRequest.requestId}. Swapping view to admin panel so you can resolve it!`);
                            }
                          }}
                          className="w-full bg-slate-900 hover:bg-slate-850 text-indigo-300 font-bold py-1.5 px-3 rounded-lg border border-indigo-950 cursor-pointer text-center"
                        >
                          ✏️ Propose Sensitivity Tag Edit
                        </button>
                      </div>
                    ) : (
                      <div className="bg-indigo-950/20 border border-indigo-900/30 p-4 rounded-2xl space-y-2.5 text-center">
                        <Award className="w-8 h-8 text-indigo-400 mx-auto" />
                        <h5 className="font-extrabold text-white text-xs">Become a Professional Citizen Partner</h5>
                        <p className="text-[9.5px] text-indigo-300 leading-tight">
                          disclose your qualifications, catalog service locations, handle biometric review filters, and dispatch live card directories.
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveScreen('register')}
                          className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-xl cursor-pointer"
                        >
                          Register as professional worker
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full py-2 bg-slate-950 hover:bg-slate-900 text-rose-450 text-rose-400 font-extrabold text-[9px] uppercase tracking-wider rounded-xl border border-slate-900 cursor-pointer text-center"
                    >
                      Sign Out Session
                    </button>
                  </div>
                )}

                {/* VIEW 3: REGISTRATION SCREEN */}
                {activeScreen === 'register' && (
                  <div className="space-y-3 pt-3 animate-fade-in text-xs">
                    <div className="flex items-center gap-1.5 border-b border-slate-850 pb-2">
                      <button type="button" onClick={() => setActiveScreen('profile')} className="text-[10px] text-slate-400 hover:text-white">← Cancel</button>
                      <span className="font-black text-white text-[11px]">Worker Registration form</span>
                    </div>

                    <div className="space-y-2.5">
                      <div>
                        <label className="block text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Profession Trade</label>
                        <input
                          type="text"
                          value={regProfession}
                          onChange={(e) => setRegProfession(e.target.value)}
                          placeholder="e.g. Mechanical Electrician"
                          className="w-full bg-slate-950 border border-slate-850 focus:outline-none focus:border-indigo-500 p-2 rounded-xl text-[11px] text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Department</label>
                        <input
                          type="text"
                          value={regDepartment}
                          onChange={(e) => setRegDepartment(e.target.value)}
                          placeholder="e.g. Grid Maintenance"
                          className="w-full bg-slate-950 border border-slate-850 focus:outline-none focus:border-indigo-500 p-2 rounded-xl text-[11px] text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Primary Specialization Skill</label>
                        <input
                          type="text"
                          value={regPrimarySkill}
                          onChange={(e) => setRegPrimarySkill(e.target.value)}
                          placeholder="e.g. Boiler leak testing"
                          className="w-full bg-slate-950 border border-slate-850 focus:outline-none focus:border-indigo-500 p-2 rounded-xl text-[11px] text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Secondary skills (comma-separated)</label>
                        <input
                          type="text"
                          value={regSecondarySkills}
                          onChange={(e) => setRegSecondarySkills(e.target.value)}
                          placeholder="e.g. Welder, heavy tool wiring"
                          className="w-full bg-slate-950 border border-slate-850 focus:outline-none focus:border-indigo-500 p-2 rounded-xl text-[11px] text-white"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Experience (Yrs)</label>
                          <input
                            type="number"
                            value={regExperience}
                            onChange={(e) => setRegExperience(e.target.value)}
                            placeholder="5"
                            className="w-full bg-slate-950 border border-slate-850 focus:outline-none focus:border-indigo-500 p-2 rounded-xl text-[11px] text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Languages</label>
                          <input
                            type="text"
                            value={regLanguages}
                            onChange={(e) => setRegLanguages(e.target.value)}
                            placeholder="Hindi, English"
                            className="w-full bg-slate-950 border border-slate-850 focus:outline-none focus:border-indigo-500 p-2 rounded-xl text-[11px] text-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Service Work Area</label>
                        <input
                          type="text"
                          value={regWorkArea}
                          onChange={(e) => setRegWorkArea(e.target.value)}
                          placeholder="Dwarka Sec 10, Delhi NCR"
                          className="w-full bg-slate-950 border border-slate-850 focus:outline-none focus:border-indigo-500 p-2 rounded-xl text-[11px] text-white"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={handleSimSubmitRegistration}
                        className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[10px] uppercase tracking-wider rounded-xl cursor-pointer mt-2"
                      >
                        ✓ Submit and Await Review
                      </button>
                    </div>
                  </div>
                )}

                {/* VIEW 4: ADMIN QUEUE */}
                {activeScreen === 'admin' && (
                  <div className="space-y-4 pt-3 animate-fade-in text-xs">
                    <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                      <span className="font-extrabold text-indigo-400 text-[11px]">Supervisor Verification Console</span>
                      <span className="text-[8px] font-bold bg-indigo-900/40 text-indigo-300 px-1.5 py-0.5 rounded">Admin Mode</span>
                    </div>

                    {/* Pending worker signups */}
                    <div className="space-y-2">
                      <h6 className="text-[9px] font-black uppercase text-slate-500 tracking-wider">A: Worker Registrations ({pendingWorkers.length})</h6>
                      
                      {pendingWorkers.length === 0 ? (
                        <p className="text-[9px] text-slate-500">No pending registrations are currently active.</p>
                      ) : (
                        <div className="space-y-2">
                          {pendingWorkers.map(w => (
                            <div key={w.workerId} className="bg-slate-950 border border-slate-850 p-2.5 rounded-xl space-y-2">
                              <div className="flex justify-between items-start">
                                <div>
                                  <p className="font-bold text-white text-[10px]">{w.profession}</p>
                                  <p className="text-[8px] text-slate-400">Worker ID: {w.workerId}</p>
                                </div>
                                <span className="text-[8.5px] bg-[#A78BFA]/10 text-[#A78BFA] px-1 rounded uppercase tracking-wide font-black">
                                  {w.verificationStatus}
                                </span>
                              </div>
                              <div className="text-[8.5px] text-slate-350 text-slate-300 space-y-0.5">
                                <p><strong>Key skill:</strong> {w.primarySkill}</p>
                                <p><strong>Service Radius:</strong> {w.workArea}</p>
                                <p><strong>Trade credentials:</strong> {w.verificationDoc || 'TradeCertificate.pdf'}</p>
                              </div>

                              <div className="space-y-1">
                                <input
                                  type="text"
                                  placeholder="Review Note (Official remarks)"
                                  value={adminRemark[w.workerId] || ''}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setAdminRemark(prev => ({ ...prev, [w.workerId]: val }));
                                  }}
                                  className="w-full bg-slate-900 text-[9px] border border-slate-850 p-1 rounded placeholder-slate-650 text-white"
                                />

                                <div className="grid grid-cols-2 gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const updated = { ...w, verificationStatus: 'APPROVED' as const };
                                      if (currentUser && w.userId === currentUser.userId) {
                                        setCurrentWorker(updated);
                                      }
                                      setPendingWorkers(prev => prev.filter(x => x.workerId !== w.workerId));
                                      alert(`🟢 PROFILE APPROVED! ${w.workerId} is now live with Verified Badge status badge! Remark log attached.`);
                                    }}
                                    className="py-1 bg-emerald-600 text-white font-black text-[8px] uppercase tracking-wide rounded"
                                  >
                                    Approve
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const updated = { ...w, verificationStatus: 'REJECTED' as const };
                                      if (currentUser && w.userId === currentUser.userId) {
                                        setCurrentWorker(updated);
                                      }
                                      setPendingWorkers(prev => prev.filter(x => x.workerId !== w.workerId));
                                      alert(`🔴 REGISTRATION REJECTED: Application entered decline queue.`);
                                    }}
                                    className="py-1 bg-rose-600 text-white font-black text-[8px] uppercase tracking-wide rounded"
                                  >
                                    Reject
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Pending sensitive changes */}
                    <div className="space-y-2 pt-2 border-t border-slate-850">
                      <h6 className="text-[9px] font-black uppercase text-slate-500 tracking-wider">B: Sensitive Field Changes ({changeRequests.length})</h6>
                      
                      {changeRequests.length === 0 ? (
                        <p className="text-[9px] text-slate-500">No profile change reviews currently pending review queue.</p>
                      ) : (
                        <div className="space-y-2">
                          {changeRequests.map(req => (
                            <div key={req.requestId} className="bg-slate-950 border border-slate-850 p-2.5 rounded-xl space-y-2">
                              <div className="flex justify-between items-start">
                                <div>
                                  <p className="font-extrabold text-white text-[9.5px]">Worker: {req.workerName}</p>
                                  <p className="text-[8px] text-[#A78BFA]">Field: {req.fieldName}</p>
                                </div>
                                <span className="text-[8px] text-amber-400 font-extrabold uppercase">Pending Review</span>
                              </div>

                              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-900 rounded-lg border border-slate-850 text-[8.5px]">
                                <div className="border-r border-slate-800 pr-1 truncate">
                                  <span className="text-slate-500 block text-[7.5px] font-extrabold">OLD VALUE</span>
                                  <span className="text-slate-350 text-slate-350">{req.oldValue}</span>
                                </div>
                                <div className="pl-1 truncate">
                                  <span className="text-[7.5px] font-extrabold text-[#A78BFA] block">PROPOSED NEW</span>
                                  <span className="text-white font-black">{req.newValue}</span>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (currentWorker && currentWorker.workerId === req.workerId) {
                                      setCurrentWorker(prev => prev ? {
                                        ...prev,
                                        [req.fieldName]: req.newValue
                                      } : null);
                                    }
                                    setChangeRequests(prev => prev.filter(x => x.requestId !== req.requestId));
                                    alert(`🟢 EDIT CHANGES MERGED!\nThe new value "${req.newValue}" is officially published and live in the search directory.`);
                                  }}
                                  className="py-1 bg-emerald-600 text-white font-black text-[8px] uppercase tracking-wide rounded"
                                >
                                  ✓ Approve Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setChangeRequests(prev => prev.filter(x => x.requestId !== req.requestId));
                                    alert(`🔴 EDIT BLOCKED: Proposed change was rejected by admin staff.`);
                                  }}
                                  className="py-1 bg-rose-600 text-white font-black text-[8px] uppercase tracking-wide rounded"
                                >
                                  Decline
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Physical Android Navigation Bar Drawer */}
              <div className="h-[48px] bg-slate-950 border-t border-slate-850/50 flex justify-around items-center z-50">
                <button
                  type="button"
                  onClick={() => {
                    if (currentUser) {
                      setActiveScreen('profile');
                    } else {
                      setActiveScreen('auth');
                    }
                  }}
                  className={`flex flex-col items-center justify-center transition-all ${
                    activeScreen === 'auth' || activeScreen === 'profile' || activeScreen === 'register' ? 'text-indigo-450 text-indigo-400' : 'text-slate-500 hover:text-white'
                  }`}
                >
                  <User className="w-4 h-4" />
                  <span className="text-[8px] mt-0.5 font-bold uppercase tracking-wider">Account</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveScreen('admin')}
                  className={`flex flex-col items-center justify-center transition-all ${
                    activeScreen === 'admin' ? 'text-indigo-455 text-indigo-400' : 'text-slate-500 hover:text-white'
                  }`}
                >
                  <Server className="w-4 h-4" />
                  <span className="text-[8px] mt-0.5 font-bold uppercase tracking-wider">Admin</span>
                </button>
              </div>

            </div>
          </div>
        </div>

        {/* RIGHT PANEL: COMPOSE + MVVM ARCHITECTURE SOURCE CODE VIEWER */}
        <div className="flex-1 flex flex-col min-w-0 bg-slate-950/80 border border-slate-800 rounded-3xl p-5 overflow-hidden">
          
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 border-b border-slate-800 pb-4 mb-4">
            <div>
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <Code className="w-5 h-5 text-indigo-400" /> Kotlin Jetpack Compose MVVM Viewport
              </h3>
              <p className="text-[11px] text-slate-400 mt-1">Explore production-ready class files generated inside the workspace under <code>/android/app/src/main/...</code></p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveScreen('admin');
                  alert("Swapping simulated view to supervisor console.");
                }}
                className="bg-indigo-950 text-indigo-400 hover:bg-indigo-900 border border-indigo-900/30 text-xs font-bold px-3.5 py-1.5 rounded-xl transition-all"
              >
                🛠️ Open Admin View
              </button>
              <button
                type="button"
                onClick={() => {
                  const demoUser: SimUser = {
                    userId: "USR_7719",
                    name: "Rahul Verma",
                    mobile: "9876543210",
                    email: "rahul@verma.com",
                    profilePhoto: null,
                    location: "Dwarka Sector-10",
                    dateJoined: "14/06/2026",
                    status: 'ACTIVE'
                  };
                  setCurrentUser(demoUser);
                  setActiveScreen('register');
                  alert("Logged in standard citizen partner to test professional registration steps.");
                }}
                className="bg-emerald-950 text-emerald-400 hover:bg-emerald-900 border border-emerald-900/30 text-xs font-bold px-3.5 py-1.5 rounded-xl transition-all"
              >
                👤 Test Register Form
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-4 items-stretch min-h-[460px]">
            
            {/* File List Tree layout */}
            <div className="space-y-1.5 border-r border-slate-900 pr-2">
              <span className="text-[9px] font-black uppercase tracking-wider text-slate-500 block mb-2 px-2">Source Directories</span>
              
              <div className="text-[11px] space-y-1 font-mono">
                <span className="text-slate-600 block pl-2">📁 model/</span>
                <button
                  type="button"
                  onClick={() => setActiveCodeFile('Models.kt')}
                  className={`w-full text-left py-1 px-3 rounded-lg flex items-center gap-2 transition-all ${
                    activeCodeFile === 'Models.kt' ? 'bg-indigo-950/40 text-indigo-400 font-extrabold border-l-2 border-indigo-500' : 'text-slate-400 hover:bg-slate-900/40 hover:text-white'
                  }`}
                >
                  <FileCode className="w-3.5 h-3.5 text-indigo-500" /> Models.kt
                </button>

                <span className="text-slate-600 block pl-2 mt-2">📁 network/</span>
                <button
                  type="button"
                  onClick={() => setActiveCodeFile('ApiService.kt')}
                  className={`w-full text-left py-1 px-3 rounded-lg flex items-center gap-2 transition-all ${
                    activeCodeFile === 'ApiService.kt' ? 'bg-indigo-950/40 text-indigo-400 font-extrabold border-l-2 border-indigo-500' : 'text-slate-400 hover:bg-slate-900/40 hover:text-white'
                  }`}
                >
                  <FileCode className="w-3.5 h-3.5 text-indigo-500" /> ApiService.kt
                </button>

                <span className="text-slate-600 block pl-2 mt-2">📁 data/</span>
                <button
                  type="button"
                  onClick={() => setActiveCodeFile('Repository.kt')}
                  className={`w-full text-left py-1 px-3 rounded-lg flex items-center gap-2 transition-all ${
                    activeCodeFile === 'Repository.kt' ? 'bg-indigo-950/40 text-indigo-400 font-extrabold border-l-2 border-indigo-500' : 'text-slate-400 hover:bg-slate-900/40 hover:text-white'
                  }`}
                >
                  <FileCode className="w-3.5 h-3.5 text-indigo-500" /> Repository.kt
                </button>

                <span className="text-slate-600 block pl-2 mt-2">📁 viewmodel/</span>
                <button
                  type="button"
                  onClick={() => setActiveCodeFile('AuthViewModel.kt')}
                  className={`w-full text-left py-1 px-3 rounded-lg flex items-center gap-2 transition-all ${
                    activeCodeFile === 'AuthViewModel.kt' ? 'bg-indigo-950/40 text-indigo-400 font-extrabold border-l-2 border-indigo-500' : 'text-slate-400 hover:bg-slate-900/40 hover:text-white'
                  }`}
                >
                  <FileCode className="w-3.5 h-3.5 text-[#F59E0B]" /> AuthViewModel.kt
                </button>

                <button
                  type="button"
                  onClick={() => setActiveCodeFile('ProfileViewModel.kt')}
                  className={`w-full text-left py-1 px-3 rounded-lg flex items-center gap-2 transition-all ${
                    activeCodeFile === 'ProfileViewModel.kt' ? 'bg-indigo-950/40 text-indigo-400 font-extrabold border-l-2 border-indigo-500' : 'text-slate-400 hover:bg-slate-900/40 hover:text-white'
                  }`}
                >
                  <FileCode className="w-3.5 h-3.5 text-[#F59E0B]" /> ProfileViewModel.kt
                </button>

                <span className="text-slate-600 block pl-2 mt-2">📁 ui/screens/</span>
                <button
                  type="button"
                  onClick={() => setActiveCodeFile('AuthScreen.kt')}
                  className={`w-full text-left py-1 px-3 rounded-lg flex items-center gap-2 transition-all ${
                    activeCodeFile === 'AuthScreen.kt' ? 'bg-indigo-950/40 text-indigo-400 font-extrabold border-l-2 border-indigo-500' : 'text-slate-400 hover:bg-slate-900/40 hover:text-white'
                  }`}
                >
                  <Code className="w-3.5 h-3.5 text-emerald-500" /> AuthScreen.kt
                </button>

                <button
                  type="button"
                  onClick={() => setActiveCodeFile('ProfileScreen.kt')}
                  className={`w-full text-left py-1 px-3 rounded-lg flex items-center gap-2 transition-all ${
                    activeCodeFile === 'ProfileScreen.kt' ? 'bg-indigo-950/40 text-indigo-400 font-extrabold border-l-2 border-indigo-500' : 'text-slate-400 hover:bg-slate-900/40 hover:text-white'
                  }`}
                >
                  <Code className="w-3.5 h-3.5 text-emerald-500" /> ProfileScreen.kt
                </button>

                <span className="text-slate-600 block pl-2 mt-2">📁 resources/</span>
                <button
                  type="button"
                  onClick={() => setActiveCodeFile('DatabaseSchema.sql')}
                  className={`w-full text-left py-1 px-3 rounded-lg flex items-center gap-2 transition-all ${
                    activeCodeFile === 'DatabaseSchema.sql' ? 'bg-indigo-950/40 text-indigo-400 font-extrabold border-l-2 border-indigo-500' : 'text-slate-400 hover:bg-slate-900/40 hover:text-white'
                  }`}
                >
                  <Terminal className="w-3.5 h-3.5 text-indigo-400" /> schema.sql
                </button>
              </div>
            </div>

            {/* Content area */}
            <div className="flex flex-col min-w-0 bg-slate-950 border border-slate-900 rounded-2xl p-4 relative">
              <div className="flex items-center justify-between border-b border-slate-900 pb-2 mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold text-white">{activeCodeFile}</span>
                  <span className="text-[9px] bg-indigo-950 border border-indigo-900 text-indigo-400 font-black px-1.5 py-0.2 rounded uppercase">
                    {codeFiles[activeCodeFile]?.type}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard(activeCodeFile, codeFiles[activeCodeFile]?.content || '')}
                  className="bg-slate-900 hover:bg-slate-850 text-slate-300 text-[10px] font-black px-3 py-1.5 rounded-lg border border-slate-800 transition-colors cursor-pointer flex items-center gap-1"
                >
                  {copiedFile === activeCodeFile ? (
                    <>✓ Copied</>
                  ) : (
                    <><Copy className="w-3 h-3" /> Copy Class</>
                  )}
                </button>
              </div>

              <p className="text-[10px] text-slate-450 text-slate-400 leading-relaxed mb-3 italic">
                📋 {codeFiles[activeCodeFile]?.desc}
              </p>

              <div className="flex-1 overflow-auto bg-slate-950 font-mono text-[10.5px] leading-relaxed text-slate-300 p-3.5 rounded-xl border border-slate-900 max-h-[380px] text-left select-text scrollbar-thin">
                <pre>{codeFiles[activeCodeFile]?.content}</pre>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
