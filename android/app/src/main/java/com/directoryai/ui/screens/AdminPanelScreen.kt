package com.directoryai.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.directoryai.model.*
import com.directoryai.viewmodel.AdminUiState
import com.directoryai.viewmodel.AdminViewModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AdminPanelScreen(
    viewModel: AdminViewModel,
    modifier: Modifier = Modifier
) {
    val uiState by viewModel.uiState.collectAsState()

    var activeTab by remember { mutableStateOf(0) } // 0: Pending Workers, 1: Edit Requests

    LaunchedEffect(Unit) {
        viewModel.loadAdminDashboard()
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("DirectoryAI Corporate Supervisor Panel", fontSize = 16.sp, fontWeight = FontWeight.Bold) }
            )
        },
        modifier = modifier
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .background(MaterialTheme.colorScheme.background)
        ) {
            // Tab Selector Row
            TabRow(selectedTabIndex = activeTab) {
                Tab(selected = activeTab == 0, onClick = { activeTab = 0 }) {
                    Box(modifier = Modifier.padding(12.dp)) { Text("Registrations", fontSize = 12.sp, fontWeight = FontWeight.Bold) }
                }
                Tab(selected = activeTab == 1, onClick = { activeTab = 1 }) {
                    Box(modifier = Modifier.padding(12.dp)) { Text("Edit Change Request Checks", fontSize = 12.sp, fontWeight = FontWeight.Bold) }
                }
            }

            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .weight(1f)
                    .padding(16.dp)
            ) {
                when (uiState) {
                    is AdminUiState.Loading -> {
                        CircularProgressIndicator(modifier = Modifier.align(Alignment.Center))
                    }
                    is AdminUiState.Success -> {
                        val state = uiState as AdminUiState.Success
                        if (activeTab == 0) {
                            if (state.pendingWorkers.isEmpty()) {
                                EmptyLabel("No pending professional registrations review queue.")
                            } else {
                                LazyColumn(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                                    items(state.pendingWorkers) { worker ->
                                        WorkerApprovalCard(worker) { approve, remark ->
                                            viewModel.updateWorkerStatus(
                                                worker.workerId,
                                                if (approve) "APPROVED" else "REJECTED",
                                                remark
                                            )
                                        }
                                    }
                                }
                            }
                        } else {
                            if (state.pendingChanges.isEmpty()) {
                                EmptyLabel("No pending sensitive fields edit requests review queue.")
                            } else {
                                LazyColumn(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                                    items(state.pendingChanges) { req ->
                                        ChangeRequestCard(req) { approve, remark ->
                                            viewModel.resolveProfileChange(
                                                req.requestId,
                                                if (approve) "APPROVE" else "REJECT",
                                                remark
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                    is AdminUiState.Error -> {
                        Text(
                            text = (uiState as AdminUiState.Error).message,
                            color = MaterialTheme.colorScheme.error,
                            modifier = Modifier.align(Alignment.Center)
                        )
                    }
                    else -> {}
                }
            }
        }
    }
}

@Composable
fun EmptyLabel(message: String) {
    Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
        Text(message, color = Color.Gray, fontSize = 12.sp)
    }
}

@Composable
fun WorkerApprovalCard(
    worker: ProfessionalWorker,
    onResolve: (Boolean, String?) -> Unit
) {
    var remarkText by remember { mutableStateOf("") }

    Card(modifier = Modifier.fillMaxWidth()) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Citizen: ${worker.userId}", fontWeight = FontWeight.Black, fontSize = 13.sp)
            Text("Profession Field: ${worker.profession} (${worker.department})", fontSize = 12.sp)
            Text("Key Skills: ${worker.primarySkill}, ${worker.secondarySkills.joinToString()}", fontSize = 11.sp)
            Text("Exp: ${worker.experience} Years | Work area: ${worker.workArea}", fontSize = 11.sp, color = Color.Gray)
            Text("Verification license: ${worker.verificationDoc}", fontSize = 10.sp, color = MaterialTheme.colorScheme.secondary)

            OutlinedTextField(
                value = remarkText,
                onValueChange = { remarkText = it },
                label = { Text("Appraisal Supervisor Remark / Feedbacks") },
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(8.dp)
            )

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(
                    onClick = { onResolve(true, remarkText) },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981))
                ) {
                    Text("Approve Account", fontSize = 10.sp, fontWeight = FontWeight.Bold)
                }
                Button(
                    onClick = { onResolve(false, remarkText) },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFEF4444))
                ) {
                    Text("Reject", fontSize = 10.sp, fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}

@Composable
fun ChangeRequestCard(
    req: ProfileChangeRequest,
    onResolve: (Boolean, String?) -> Unit
) {
    var remarkText by remember { mutableStateOf("") }

    Card(modifier = Modifier.fillMaxWidth()) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Worker Ref: ${req.workerId}", fontWeight = FontWeight.Black, fontSize = 13.sp)
            Text("Modified Field Key: ${req.fieldName}", fontSize = 12.sp, color = MaterialTheme.colorScheme.primary)
            
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                Column(modifier = Modifier.weight(1f)) {
                    Text("OLD VALUE:", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color.Gray)
                    Text(req.oldValue, fontSize = 11.sp)
                }
                Column(modifier = Modifier.weight(1f)) {
                    Text("PROPOSED NEW VALUE:", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFFF59E0B))
                    Text(req.newValue, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }
            }

            Text("Submitted: ${req.submittedAt}", fontSize = 10.sp, color = Color.Gray)

            OutlinedTextField(
                value = remarkText,
                onValueChange = { remarkText = it },
                label = { Text("Auditor Feedback Remark") },
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(8.dp)
            )

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(
                    onClick = { onResolve(true, remarkText) },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981))
                ) {
                    Text("Approve Edit", fontSize = 10.sp)
                }
                Button(
                    onClick = { onResolve(false, remarkText) },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFEF4444))
                ) {
                    Text("Deny", fontSize = 10.sp)
                }
            }
        }
    }
}
