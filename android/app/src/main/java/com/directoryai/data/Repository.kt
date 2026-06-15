package com.directoryai.data

import com.directoryai.model.*
import com.directoryai.network.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.flow.flowOn

class DirectoryRepository(private val apiService: ApiService) {

    // Cache authToken securely in EncryptedSharedPreferences (simulated in-memory here)
    private var authToken: String? = null

    fun setToken(token: String) {
        this.authToken = "Bearer $token"
    }

    fun hasSavedToken(): Boolean = authToken != null

    fun clearToken() {
        authToken = null
    }

    // Auth dispatchers
    fun requestOtp(mode: String, identifier: String, fullName: String): Flow<Result<OtpResponse>> = flow {
        try {
            val response = apiService.requestOtp(OtpRequest(mode, identifier, fullName))
            if (response.isSuccessful && response.body() != null) {
                emit(Result.success(response.body()!!))
            } else {
                emit(Result.failure(Exception("Failed to dispatch OTP verification code: ${response.message()}")))
            }
        } catch (e: Exception) {
            emit(Result.failure(e))
        }
    }.flowOn(Dispatchers.IO)

    fun verifyOtp(transactionId: String, otpCode: String): Flow<Result<AuthTokenResponse>> = flow {
        try {
            val response = apiService.verifyOtp(OtpVerifyRequest(transactionId, otpCode))
            if (response.isSuccessful && response.body() != null) {
                val data = response.body()!!
                setToken(data.token)
                emit(Result.success(data))
            } else {
                emit(Result.failure(Exception("Invalid OTP security pin coordinates code.")))
            }
        } catch (e: Exception) {
            emit(Result.failure(e))
        }
    }.flowOn(Dispatchers.IO)

    // User details fetchers
    fun fetchUserProfile(): Flow<Result<User>> = flow {
        try {
            val token = authToken ?: throw Exception("Not Authenticated")
            val response = apiService.getUserProfile(token)
            if (response.isSuccessful && response.body() != null) {
                emit(Result.success(response.body()!!))
            } else {
                emit(Result.failure(Exception("Failed to retrieve user profile.")))
            }
        } catch (e: Exception) {
            emit(Result.failure(e))
        }
    }.flowOn(Dispatchers.IO)

    // Professional Registration
    fun registerAsWorker(request: WorkerRegistrationRequest): Flow<Result<ProfessionalWorker>> = flow {
        try {
            val token = authToken ?: throw Exception("Authorization credentials missing")
            val response = apiService.registerAsWorker(token, request)
            if (response.isSuccessful && response.body() != null) {
                emit(Result.success(response.body()!!))
            } else {
                emit(Result.failure(Exception("Rejected registering professional profile.")))
            }
        } catch (e: Exception) {
            emit(Result.failure(e))
        }
    }.flowOn(Dispatchers.IO)

    // Submit delicate edit logs
    fun submitChangeRequest(request: ProfileChangeSubmitRequest): Flow<Result<ProfileChangeRequest>> = flow {
        try {
            val token = authToken ?: throw Exception("Unauthorized session.")
            val response = apiService.submitProfileChangeRequest(token, request)
            if (response.isSuccessful && response.body() != null) {
                emit(Result.success(response.body()!!))
            } else {
                emit(Result.failure(Exception("Failed to register background review lock: ${response.message()}")))
            }
        } catch (e: Exception) {
            emit(Result.failure(e))
        }
    }.flowOn(Dispatchers.IO)

    // Admin commands
    fun getPendingWorkers(): Flow<Result<List<ProfessionalWorker>>> = flow {
        try {
            val token = authToken ?: throw Exception("Staff credentials expected.")
            val response = apiService.getPendingRegistrations(token)
            if (response.isSuccessful && response.body() != null) {
                emit(Result.success(response.body()!!))
            } else {
                emit(Result.failure(Exception(response.message())))
            }
        } catch (e: Exception) {
            emit(Result.failure(e))
        }
    }.flowOn(Dispatchers.IO)

    fun resolveWorkerStatus(workerId: String, status: String, remark: String?): Flow<Result<ProfessionalWorker>> = flow {
        try {
            val token = authToken ?: throw Exception("Staff credentials expected.")
            val response = apiService.updateWorkerStatus(token, workerId, AdminStatusUpdateRequest(status, remark))
            if (response.isSuccessful && response.body() != null) {
                emit(Result.success(response.body()!!))
            } else {
                emit(Result.failure(Exception("Unable to update registration status coordinates.")))
            }
        } catch (e: Exception) {
            emit(Result.failure(e))
        }
    }.flowOn(Dispatchers.IO)

    fun getPendingChangeReviews(): Flow<Result<List<ProfileChangeRequest>>> = flow {
        try {
            val token = authToken ?: throw Exception("Staff credentials expected.")
            val response = apiService.getPendingChangeRequests(token)
            if (response.isSuccessful && response.body() != null) {
                emit(Result.success(response.body()!!))
            } else {
                emit(Result.failure(Exception(response.message())))
            }
        } catch (e: Exception) {
            emit(Result.failure(e))
        }
    }.flowOn(Dispatchers.IO)

    fun resolveChangeReview(requestId: String, action: String, remark: String?): Flow<Result<ProfileChangeRequest>> = flow {
        try {
            val token = authToken ?: throw Exception("Staff credentials expected.")
            val response = apiService.resolveChangeRequest(token, requestId, AdminChangeResolveRequest(action, remark))
            if (response.isSuccessful && response.body() != null) {
                emit(Result.success(response.body()!!))
            } else {
                emit(Result.failure(Exception("Failed resolving change request.")))
            }
        } catch (e: Exception) {
            emit(Result.failure(e))
        }
    }.flowOn(Dispatchers.IO)
}
