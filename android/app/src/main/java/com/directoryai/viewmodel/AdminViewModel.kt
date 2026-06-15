package com.directoryai.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.directoryai.data.DirectoryRepository
import com.directoryai.model.*
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

sealed interface AdminUiState {
    object Idle : AdminUiState
    object Loading : AdminUiState
    data class Success(
        val pendingWorkers: List<ProfessionalWorker>,
        val pendingChanges: List<ProfileChangeRequest>
    ) : AdminUiState
    data class Error(val message: String) : AdminUiState
}

class AdminViewModel(private val repository: DirectoryRepository) : ViewModel() {

    private val _uiState = MutableStateFlow<AdminUiState>(AdminUiState.Idle)
    val uiState: StateFlow<AdminUiState> = _uiState.asStateFlow()

    fun loadAdminDashboard() {
        _uiState.value = AdminUiState.Loading
        viewModelScope.launch {
            repository.getPendingWorkers().collect { workerRes ->
                workerRes.onSuccess { workers ->
                    repository.getPendingChangeReviews().collect { changeRes ->
                        changeRes.onSuccess { changes ->
                            _uiState.value = AdminUiState.Success(
                                pendingWorkers = workers,
                                pendingChanges = changes
                            )
                        }
                        changeRes.onFailure { err ->
                            _uiState.value = AdminUiState.Error(err.localizedMessage ?: "Failed loading reviews.")
                        }
                    }
                }
                workerRes.onFailure { err ->
                    _uiState.value = AdminUiState.Error(err.localizedMessage ?: "Failed loading worker signups.")
                }
            }
        }
    }

    /**
     * Approves, rejects, or suspends a professional worker candidate profile.
     */
    fun updateWorkerStatus(workerId: String, status: String, remark: String?) {
        _uiState.value = AdminUiState.Loading
        viewModelScope.launch {
            repository.resolveWorkerStatus(workerId, status, remark).collect { res ->
                res.onSuccess {
                    // Reload
                    loadAdminDashboard()
                }
                res.onFailure { err ->
                    _uiState.value = AdminUiState.Error(err.localizedMessage ?: "Status modification error.")
                }
            }
        }
    }

    /**
     * Resolves sensitive user profile change logs (Approve, Reject).
     */
    fun resolveProfileChange(requestId: String, action: String, remark: String?) {
        _uiState.value = AdminUiState.Loading
        viewModelScope.launch {
            repository.resolveChangeReview(requestId, action, remark).collect { res ->
                res.onSuccess {
                    // Reload
                    loadAdminDashboard()
                }
                res.onFailure { err ->
                    _uiState.value = AdminUiState.Error(err.localizedMessage ?: "Change resolution failed.")
                }
            }
        }
    }
}
