package com.directoryai.ui.screens

import androidx.compose.animation.*
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Email
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Phone
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.directoryai.viewmodel.AuthUiState
import com.directoryai.viewmodel.AuthViewModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AuthScreen(
    viewModel: AuthViewModel,
    onAuthSuccess: () -> Unit,
    modifier: Modifier = Modifier
) {
    val uiState by viewModel.uiState.collectAsState()
    val fullName by viewModel.fullNameInput.collectAsState()
    val identifier by viewModel.identifierInput.collectAsState()
    val otpCode by viewModel.otpInput.collectAsState()

    var isEmailMode by remember { mutableStateOf(false) }

    LaunchedEffect(uiState) {
        if (uiState is AuthUiState.Authenticated) {
            onAuthSuccess()
        }
    }

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentAlignment = Alignment.Center
    ) {
        Card(
            modifier = Modifier
                .fillMaxWidth()
                .padding(24.dp),
            shape = RoundedCornerShape(24.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(24.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                // Header
                Text(
                    text = "DirectoryAI Secure Login",
                    fontSize = 22.sp,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Text(
                    text = "Authenticate your local profile using direct OTP SMS keys.",
                    fontSize = 12.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.7f),
                    textAlign = TextAlign.Center
                )

                // Mode Selector
                SingleChoiceSegmentedButtonRow(
                    modifier = Modifier.fillMaxWidth()
                ) {
                    SegmentedButton(
                        selected = !isEmailMode,
                        onClick = { 
                            isEmailMode = false 
                            viewModel.resetState()
                        },
                        shape = SegmentedButtonDefaults.itemShape(index = 0, count = 2)
                    ) {
                        Text("Phone Number", fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                    }
                    SegmentedButton(
                        selected = isEmailMode,
                        onClick = { 
                            isEmailMode = true 
                            viewModel.resetState()
                        },
                        shape = SegmentedButtonDefaults.itemShape(index = 1, count = 2)
                    ) {
                        Text("Email ID", fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                    }
                }

                // Error State Display
                if (uiState is AuthUiState.Error) {
                    Text(
                        text = (uiState as AuthUiState.Error).message,
                        color = MaterialTheme.colorScheme.error,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        textAlign = TextAlign.Center
                    )
                }

                // Inputs
                if (uiState !is AuthUiState.OtpSent) {
                    OutlinedTextField(
                        value = fullName,
                        onValueChange = { viewModel.fullNameInput.value = it },
                        label = { Text("Your Complete Full Name") },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp)
                    )

                    OutlinedTextField(
                        value = identifier,
                        onValueChange = { viewModel.identifierInput.value = it },
                        label = { Text(if (isEmailMode) "Email Address" else "Mobile Number") },
                        leadingIcon = {
                            Icon(
                                imageVector = if (isEmailMode) Icons.Default.Email else Icons.Default.Phone,
                                contentDescription = null
                            )
                        },
                        keyboardOptions = KeyboardOptions(
                            keyboardType = if (isEmailMode) KeyboardType.Email else KeyboardType.Phone
                        ),
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp)
                    )

                    Button(
                        onClick = { viewModel.requestOtp(if (isEmailMode) "EMAIL" else "PHONE") },
                        modifier = Modifier.fillMaxWidth().height(48.dp),
                        shape = RoundedCornerShape(12.dp),
                        enabled = uiState !is AuthUiState.Loading
                    ) {
                        if (uiState is AuthUiState.Loading) {
                            CircularProgressIndicator(modifier = Modifier.size(24.dp), color = Color.White)
                        } else {
                            Text("Dispatch Secure Log code", fontWeight = FontWeight.Black)
                        }
                    }
                } else {
                    val state = uiState as AuthUiState.OtpSent
                    Text(
                        text = "Simulated security key transmitted! Check code sequence below:",
                        fontSize = 11.sp,
                        color = MaterialTheme.colorScheme.primary,
                        textAlign = TextAlign.Center
                    )

                    OutlinedTextField(
                        value = otpCode,
                        onValueChange = { viewModel.otpInput.value = it },
                        label = { Text("Enter 4-Digit Security PIN") },
                        leadingIcon = { Icon(Icons.Default.Lock, contentDescription = null) },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                        textAlign = TextAlign.Center
                    )

                    Button(
                        onClick = { viewModel.verifyOtp(state.transactionId) },
                        modifier = Modifier.fillMaxWidth().height(48.dp),
                        shape = RoundedCornerShape(12.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981))
                    ) {
                        Text("✓ Verify and Unlock Profile", fontWeight = FontWeight.Black)
                    }

                    TextButton(onClick = { viewModel.resetState() }) {
                        Text("Edit Mobile Number / Back", fontSize = 11.sp)
                    }
                }
            }
        }
    }
}
