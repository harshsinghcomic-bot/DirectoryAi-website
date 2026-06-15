package com.directoryai.model

import java.util.Date

/**
 * Data representation of a DirectoryAI user / citizen.
 */
data class User(
    val userId: String,
    val name: String,
    val mobile: String,
    val email: String,
    val profilePhoto: String?,
    val location: String,
    val dateJoined: String,
    val status: UserStatus = UserStatus.ACTIVE
)

enum class UserStatus {
    ACTIVE,
    SUSPENDED,
    INACTIVE
}

/**
 * Worker status lifecycle representation.
 */
enum class VerificationStatus {
    DRAFT,
    PENDING_VERIFICATION,
    APPROVED,
    REJECTED,
    SUSPENDED
}

/**
 * Professional Worker Profile entity linked to a User account.
 */
data class ProfessionalWorker(
    val workerId: String,
    val userId: String,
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
    val verificationDoc: String?,
    val verificationStatus: VerificationStatus = VerificationStatus.DRAFT
)

/**
 * Filtered/Limited sensitive profile change request to isolate crucial skills updates
 * from being published before manual verification.
 */
data class ProfileChangeRequest(
    val requestId: String,
    val workerId: String,
    val fieldName: String, // e.g. "profession", "primarySkill", etc.
    val oldValue: String,
    val newValue: String,
    val requestStatus: RequestStatus = RequestStatus.PENDING_REVIEW,
    val adminRemark: String? = null,
    val submittedAt: String,
    val reviewedAt: String? = null
)

enum class RequestStatus {
    PENDING_REVIEW,
    APPROVED,
    REJECTED
}
