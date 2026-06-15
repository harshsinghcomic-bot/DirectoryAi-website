package com.directoryai.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.directoryai.model.User
import com.directoryai.viewmodel.ProfileViewModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun RegistrationScreen(
    viewModel: ProfileViewModel,
    currentUser: User,
    onNavigateBack: () -> Unit,
    modifier: Modifier = Modifier
) {
    val scrollState = rememberScrollState()

    val profession by viewModel.regProfession.collectAsState()
    val department by viewModel.regDepartment.collectAsState()
    val primarySkill by viewModel.regPrimarySkill.collectAsState()
    val secondarySkills by viewModel.regSecondarySkills.collectAsState()
    val experience by viewModel.regExperience.collectAsState()
    val languages by viewModel.regLanguages.collectAsState()
    val description by viewModel.regDescription.collectAsState()
    val workArea by viewModel.regWorkArea.collectAsState()

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Worker Registration Portal", fontSize = 16.sp, fontWeight = FontWeight.Bold) },
                navigationIcon = {
                    IconButton(onClick = onNavigateBack) {
                        Icon(imageVector = Icons.Default.ArrowBack, contentDescription = "Back")
                    }
                }
            )
        },
        modifier = modifier
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .background(MaterialTheme.colorScheme.background)
                .verticalScroll(scrollState)
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // STEP 1: Basic Information View Card (ReadOnly derived from Citizen account)
            Text("1. Verified Citizen Account", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = MaterialTheme.colorScheme.primary)
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp)
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("Name: ${currentUser.name}", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    Text("Mobile: +91 ${currentUser.mobile}", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Text("Email: ${currentUser.email}", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }

            // STEP 2: Professional Details Form
            Text("2. Professional Service Portfolio", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = MaterialTheme.colorScheme.primary)

            OutlinedTextField(
                value = profession,
                onValueChange = { viewModel.regProfession.value = it },
                label = { Text("Profession/Trade Category (e.g. Electrician)") },
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(10.dp)
            )

            OutlinedTextField(
                value = department,
                onValueChange = { viewModel.regDepartment.value = it },
                label = { Text("Department / Division (e.g. Maintenance)") },
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(10.dp)
            )

            OutlinedTextField(
                value = primarySkill,
                onValueChange = { viewModel.regPrimarySkill.value = it },
                label = { Text("Primary Specialization Skill") },
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(10.dp)
            )

            OutlinedTextField(
                value = secondarySkills,
                onValueChange = { viewModel.regSecondarySkills.value = it },
                label = { Text("Secondary Skills (comma-separated list)") },
                placeholder = { Text("e.g. Wiring, Transformers repaired") },
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(10.dp)
            )

            OutlinedTextField(
                value = experience,
                onValueChange = { viewModel.regExperience.value = it },
                label = { Text("Years of Field Experience") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(10.dp)
            )

            OutlinedTextField(
                value = languages,
                onValueChange = { viewModel.regLanguages.value = it },
                label = { Text("Languages Known (comma-separated)") },
                placeholder = { Text("e.g. Hindi, English, Punjabi") },
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(10.dp)
            )

            OutlinedTextField(
                value = workArea,
                onValueChange = { viewModel.regWorkArea.value = it },
                label = { Text("Work & Service Radius / Area Location") },
                placeholder = { Text("e.g. Dwarka Sec-10, Delhi NCR") },
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(10.dp)
            )

            OutlinedTextField(
                value = description,
                onValueChange = { viewModel.regDescription.value = it },
                label = { Text("Description & Service Pitch (About Me)") },
                modifier = Modifier.fillMaxWidth(),
                minLines = 3,
                shape = RoundedCornerShape(10.dp)
            )

            // Step 3: Verified verification documents slots
            Text("3. Government & Verification Credentials", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = MaterialTheme.colorScheme.primary)
            
            FilledTonalButton(
                onClick = { /* simulated camera trigger */ },
                modifier = Modifier.fillMaxWidth()
            ) {
                Text("📸 Upload Verified Aadhaar/Gov ID Card (Optional)")
            }

            FilledTonalButton(
                onClick = { /* simulated document camera trigger */ },
                modifier = Modifier.fillMaxWidth()
            ) {
                Text("📄 Capture Trade Degree / Training License")
            }

            Spacer(modifier = Modifier.height(8.dp))

            Button(
                onClick = { 
                    viewModel.registerAsProfessional(currentUser)
                    onNavigateBack()
                },
                modifier = Modifier.fillMaxWidth().height(50.dp),
                shape = RoundedCornerShape(12.dp)
            ) {
                Text("✓ Disclose Info and Submit", fontWeight = FontWeight.Bold)
            }
        }
    }
}
