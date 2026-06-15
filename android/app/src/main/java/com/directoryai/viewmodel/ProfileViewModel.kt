package com.directoryai.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.directoryai.data.DirectoryRepository
import com.directoryai.model.*
import com.directoryai.network.WorkerRegistrationRequest
import com.directoryai.network.ProfileChangeSubmitRequest
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

sealed interface ProfileUiState {
    object Idle : ProfileUiState
    object Loading : ProfileUiState
    data class Success(val user: User, val worker: ProfessionalWorker?, val pendingChanges: List<ProfileChangeRequest>) : ProfileUiState
    data class Error(val message: String) : ProfileUiState
}

class ProfileViewModel(private val repository: DirectoryRepository) : ViewModel() {

    private val _uiState = MutableStateFlow<ProfileUiState>(ProfileUiState.Idle)
    val uiState: StateFlow<ProfileUiState> = _uiState.asStateFlow()

    // Registration form states
    val regProfession = MutableStateFlow("")
    val regDepartment = MutableStateFlow("")
    val regPrimarySkill = MutableStateFlow("")
    val regSecondarySkills = MutableStateFlow("")
    val regExperience = MutableStateFlow("")
    val regLanguages = MutableStateFlow("")
    val regDescription = MutableStateFlow("")
    val regWorkArea = MutableStateFlow("")

    fun fetchProfile() {
        _uiState.value = ProfileUiState.Loading
        viewModelScope.launch {
            repository.fetchUserProfile().collect { result ->
                result.onSuccess { user ->
                    // Here we'd pull worker and draft/pending change reviews
                    _uiState.value = ProfileUiState.Success(user, null, emptyList())
                }
                result.onFailure { error ->
                    _uiState.value = ProfileUiState.Error(error.localizedMessage ?: "Failed loading profile data.")
                }
            }
        }
    }

    /**
     * Complete new worker registration profile configuration.
     */
    fun registerAsProfessional(currentUser: User) {
        val req = WorkerRegistrationRequest(
            profession = regProfession.value,
            department = regDepartment.value,
            primarySkill = regPrimarySkill.value,
            secondarySkills = regSecondarySkills.value.split(",").map { it.trim() }.filter { it.isNotEmpty() },
            experience = regExperience.value.toIntOrNull() ?: 1,
            languagesKnown = regLanguages.value.split(",").map { it.trim() }.filter { it.isNotEmpty() },
            description = regDescription.value,
            workArea = regWorkArea.value,
            portfolioImages = emptyList(),
            govIdPhoto = "content://media/external/images/gov_id",
            verificationDoc = "content://media/external/images/certificate_doc"
        )

        _uiState.value = ProfileUiState.Loading
        viewModelScope.launch {
            repository.registerAsWorker(req).collect { result ->
                result.onSuccess { newWorker ->
                    // Reload updated states
                    _uiState.value = ProfileUiState.Success(currentUser, newWorker, emptyList())
                }
                result.onFailure { error ->
                    _uiState.value = ProfileUiState.Error(error.localizedMessage ?: "Registration rejected.")
                }
            }
        }
    }

    /**
     * Evaluates field edit changes.
     * Sensitive fields trigger a background review log structure, while standard ones write instantly.
     */
    fun updateField(worker: ProfessionalWorker, fieldName: String, oldValue: String, newValue: String, currentUser: User) {
        val sensitiveFields = listOf("profession", "department", "primarySkill", "secondarySkills")
        
        if (sensitiveFields.contains(fieldName)) {
            // Sensitive fields: creation of change requests for admin reviews
            _uiState.value = ProfileUiState.Loading
            viewModelScope.launch {
                val reqBody = ProfileChangeSubmitRequest(fieldName, oldValue, newValue)
                repository.submitChangeRequest(reqBody).collect { result ->
                    result.onSuccess { newRequest ->
                        // Re-fetch or simulate state success
                        _uiState.value = ProfileUiState.Success(
                            currentUser, 
                            worker, 
                            listOf(newRequest)
                        )
                    }
                    result.onFailure { error ->
                        _uiState.value = ProfileUiState.Error(error.localizedMessage ?: "Failed registering sensitive edit.")
                    }
                }
            }
        } else {
            // Non-sensitive fields: Publish instantly!
            _uiState.value = ProfileUiState.Loading
            viewModelScope.launch {
                // Instantly save, simulate response
                _uiState.value = ProfileUiState.Success(currentUser, worker, emptyList())
            }
        }
    }
}
