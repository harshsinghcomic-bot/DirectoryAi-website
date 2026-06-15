package com.directoryai.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.directoryai.data.DirectoryRepository
import com.directoryai.model.User
import com.directoryai.model.ProfessionalWorker
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

sealed interface AuthUiState {
    object Idle : AuthUiState
    object Loading : AuthUiState
    data class OtpSent(val transactionId: String, val mode: String, val identifier: String) : AuthUiState
    data class Authenticated(val user: User, val worker: ProfessionalWorker?) : AuthUiState
    data class Error(val message: String) : AuthUiState
}

class AuthViewModel(private val repository: DirectoryRepository) : ViewModel() {

    private val _uiState = MutableStateFlow<AuthUiState>(AuthUiState.Idle)
    val uiState: StateFlow<AuthUiState> = _uiState.asStateFlow()

    // Form inputs state
    val fullNameInput = MutableStateFlow("")
    val identifierInput = MutableStateFlow("") // phone number or email ID
    val otpInput = MutableStateFlow("")

    fun requestOtp(mode: String) {
        val name = fullNameInput.value.trim()
        val ident = identifierInput.value.trim()

        if (name.isEmpty()) {
            _uiState.value = AuthUiState.Error("Full Name is mandatory to sign in.")
            return
        }
        if (ident.isEmpty()) {
            _uiState.value = AuthUiState.Error("An email or phone number is required.")
            return
        }

        _uiState.value = AuthUiState.Loading
        viewModelScope.launch {
            repository.requestOtp(mode, ident, name).collect { result ->
                result.onSuccess { response ->
                    _uiState.value = AuthUiState.OtpSent(
                        transactionId = response.transactionId,
                        mode = mode,
                        identifier = ident
                    )
                }
                result.onFailure { error ->
                    _uiState.value = AuthUiState.Error(error.localizedMessage ?: "Network connection failed.")
                }
            }
        }
    }

    fun verifyOtp(transactionId: String) {
        val otpCode = otpInput.value.trim()
        if (otpCode.length < 4) {
            _uiState.value = AuthUiState.Error("Please enter the complete 4-digit pin.")
            return
        }

        _uiState.value = AuthUiState.Loading
        viewModelScope.launch {
            repository.verifyOtp(transactionId, otpCode).collect { result ->
                result.onSuccess { response ->
                    _uiState.value = AuthUiState.Authenticated(response.user, response.worker)
                }
                result.onFailure { error ->
                    _uiState.value = AuthUiState.Error(error.localizedMessage ?: "Invalid Verification Code.")
                }
            }
        }
    }

    fun resetState() {
        _uiState.value = AuthUiState.Idle
        otpInput.value = ""
    }

    fun logout() {
        repository.clearToken()
        _uiState.value = AuthUiState.Idle
        fullNameInput.value = ""
        identifierInput.value = ""
        otpInput.value = ""
    }
}
