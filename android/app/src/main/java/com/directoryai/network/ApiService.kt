package com.directoryai.network

import com.directoryai.model.*
import retrofit2.Response
import retrofit2.http.*

interface ApiService {

    // --- 1. AUTHENTICATION (OTP HANDSHAKES) ---
    
    @POST("api/auth/request-otp")
    suspend fun requestOtp(
        @Body request: OtpRequest
    ): Response<OtpResponse>

    @POST("api/auth/verify-otp")
    suspend fun verifyOtp(
        @Body request: OtpVerifyRequest
    ): Response<AuthTokenResponse>

    // --- 2. USER PROFILE OPERATIONS ---
    
    @GET("api/users/profile")
    suspend fun getUserProfile(
        @Header("Authorization") token: String
    ): Response<User>

    @PUT("api/users/profile")
    suspend fun updateBasicProfile(
        @Header("Authorization") token: String,
        @Body profile: User
    ): Response<User>

    // --- 3. PROFESSIONAL REGISTRATION ---

    @POST("api/workers/register")
    suspend fun registerAsWorker(
        @Header("Authorization") token: String,
        @Body registration: WorkerRegistrationRequest
    ): Response<ProfessionalWorker>

    @GET("api/workers/profile")
    suspend fun getWorkerProfile(
        @Header("Authorization") token: String
    ): Response<ProfessionalWorker>

    // --- 4. SENSITIVE WORKER PROFILE EDIT TRIGGERING REVIEW ---
    
    @POST("api/workers/edit-request")
    suspend fun submitProfileChangeRequest(
        @Header("Authorization") token: String,
        @Body changeRequest: ProfileChangeSubmitRequest
    ): Response<ProfileChangeRequest>

    // --- 5. ADMIN VERIFICATION WORKFLOWS ---
    
    @GET("api/admin/workers/pending")
    suspend fun getPendingRegistrations(
        @Header("Authorization") token: String
    ): Response<List<ProfessionalWorker>>

    @POST("api/admin/workers/{workerId}/status")
    suspend fun updateWorkerStatus(
        @Header("Authorization") token: String,
        @Path("workerId") workerId: String,
        @Body body: AdminStatusUpdateRequest
    ): Response<ProfessionalWorker>

    @GET("api/admin/changes/pending")
    suspend fun getPendingChangeRequests(
        @Header("Authorization") token: String
    ): Response<List<ProfileChangeRequest>>

    @POST("api/admin/changes/{requestId}/action")
    suspend fun resolveChangeRequest(
        @Header("Authorization") token: String,
        @Path("requestId") requestId: String,
        @Body body: AdminChangeResolveRequest
    ): Response<ProfileChangeRequest>
}

// Request & Response POJOs
data class OtpRequest(val mode: String, val identifier: String, val fullName: String) // mode: "PHONE" | "EMAIL"
data class OtpResponse(val success: Boolean, val message: String, val transactionId: String)
data class OtpVerifyRequest(val transactionId: String, val otpCode: String)
data class AuthTokenResponse(val token: String, val user: User, val worker: ProfessionalWorker?)

data class WorkerRegistrationRequest(
    val profession: String,
    val department: String,
    val primarySkill: String,
    val secondarySkills: List<String>,
    val experience: Int,
    val languagesKnown: List<String>,
    val description: String,
    val workArea: String,
    val portfolioImages: List<String>,
    val govIdPhoto: String?,
    val verificationDoc: String?
)

data class ProfileChangeSubmitRequest(
    val fieldName: String,
    val oldValue: String,
    val newValue: String
)

data class AdminStatusUpdateRequest(
    val status: String, // "APPROVED", "REJECTED", "SUSPENDED"
    val remark: String?
)

data class AdminChangeResolveRequest(
    val action: String, // "APPROVE" or "REJECT"
    val remark: String?
)
