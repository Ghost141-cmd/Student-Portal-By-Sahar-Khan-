package com.campus.studentportal;

import android.content.Intent;
import android.os.Bundle;
import android.text.TextUtils;
import android.util.Patterns;
import android.view.View;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.campus.studentportal.model.Student;
import com.google.android.material.button.MaterialButton;
import com.google.android.material.textfield.TextInputEditText;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseUser;
import com.google.firebase.database.DatabaseReference;
import com.google.firebase.database.FirebaseDatabase;

/**
 * Handles new student registration with 10 profile/auth fields,
 * creates the user in Firebase Authentication, and persists the
 * Student record under Students/{uid} in Firebase Realtime Database.
 */
public class SignupActivity extends AppCompatActivity {

    private TextInputEditText etFullName;
    private TextInputEditText etRollNumber;
    private TextInputEditText etFatherName;
    private TextInputEditText etEmail;
    private TextInputEditText etPassword;
    private TextInputEditText etPhoneNumber;
    private TextInputEditText etClass;
    private TextInputEditText etSemester;
    private TextInputEditText etDepartment;
    private TextInputEditText etSection;

    private TextView tvSignupError;
    private ProgressBar progressBarSignup;
    private MaterialButton btnRegister;
    private TextView tvLoginLink;

    private FirebaseAuth mAuth;
    private DatabaseReference studentsRef;
    private boolean isSubmitting = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_signup);

        mAuth = FirebaseAuth.getInstance();
        studentsRef = FirebaseDatabase.getInstance().getReference("Students");

        bindViews();
        setupListeners();
    }

    private void bindViews() {
        etFullName = findViewById(R.id.etFullName);
        etRollNumber = findViewById(R.id.etRollNumber);
        etFatherName = findViewById(R.id.etFatherName);
        etEmail = findViewById(R.id.etEmail);
        etPassword = findViewById(R.id.etPassword);
        etPhoneNumber = findViewById(R.id.etPhoneNumber);
        etClass = findViewById(R.id.etClass);
        etSemester = findViewById(R.id.etSemester);
        etDepartment = findViewById(R.id.etDepartment);
        etSection = findViewById(R.id.etSection);

        tvSignupError = findViewById(R.id.tvSignupError);
        progressBarSignup = findViewById(R.id.progressBarSignup);
        btnRegister = findViewById(R.id.btnRegister);
        tvLoginLink = findViewById(R.id.tvLoginLink);
    }

    private void setupListeners() {
        btnRegister.setOnClickListener(v -> attemptRegistration());

        tvLoginLink.setOnClickListener(v -> {
            if (!isSubmitting) {
                startActivity(new Intent(SignupActivity.this, LoginActivity.class));
                finish();
            }
        });
    }

    private void attemptRegistration() {
        if (isSubmitting) {
            return;
        }

        clearPreviousErrors();

        String fullName = readText(etFullName);
        String rollNumber = readText(etRollNumber);
        String fatherName = readText(etFatherName);
        String email = readText(etEmail);
        String password = readRawText(etPassword);
        String phoneNumber = readText(etPhoneNumber);
        String studentClass = readText(etClass);
        String semester = readText(etSemester);
        String department = readText(etDepartment);
        String section = readText(etSection);

        if (!validateInputs(
                fullName, rollNumber, fatherName, email, password,
                phoneNumber, studentClass, semester, department, section
        )) {
            return;
        }

        setLoadingState(true);

        mAuth.createUserWithEmailAndPassword(email, password)
                .addOnCompleteListener(this, authTask -> {
                    if (!authTask.isSuccessful()) {
                        setLoadingState(false);
                        String message = authTask.getException() != null
                                ? authTask.getException().getLocalizedMessage()
                                : "Registration failed. Please try again.";
                        showError(message);
                        return;
                    }

                    FirebaseUser firebaseUser = mAuth.getCurrentUser();
                    if (firebaseUser == null) {
                        setLoadingState(false);
                        showError("Unable to retrieve authenticated user ID.");
                        return;
                    }

                    String uid = firebaseUser.getUid();
                    // Save profile fields cleanly without storing the raw password
                    Student student = new Student(
                            uid,
                            fullName,
                            rollNumber,
                            fatherName,
                            email,
                            phoneNumber,
                            studentClass,
                            semester,
                            department,
                            section
                    );

                    studentsRef.child(uid).setValue(student)
                            .addOnCompleteListener(this, dbTask -> {
                                setLoadingState(false);
                                if (dbTask.isSuccessful()) {
                                    Toast.makeText(
                                            SignupActivity.this,
                                            "Registration successful!",
                                            Toast.LENGTH_SHORT
                                    ).show();
                                    navigateToProfile();
                                } else {
                                    String dbMessage = dbTask.getException() != null
                                            ? dbTask.getException().getLocalizedMessage()
                                            : "Account created, but saving profile failed.";
                                    showError(dbMessage);
                                }
                            });
                });
    }

    private boolean validateInputs(
            String fullName,
            String rollNumber,
            String fatherName,
            String email,
            String password,
            String phoneNumber,
            String studentClass,
            String semester,
            String department,
            String section
    ) {
        if (TextUtils.isEmpty(fullName)) {
            return failField(etFullName, "Full Name is required");
        }
        if (TextUtils.isEmpty(rollNumber)) {
            return failField(etRollNumber, "Roll Number is required");
        }
        if (TextUtils.isEmpty(fatherName)) {
            return failField(etFatherName, "Father Name is required");
        }
        if (TextUtils.isEmpty(email)) {
            return failField(etEmail, "Email is required");
        }
        if (!Patterns.EMAIL_ADDRESS.matcher(email).matches()) {
            return failField(etEmail, "Enter a valid email address");
        }
        if (TextUtils.isEmpty(password)) {
            return failField(etPassword, "Password is required");
        }
        if (password.length() < 6) {
            return failField(etPassword, "Password must be at least 6 characters");
        }
        if (TextUtils.isEmpty(phoneNumber)) {
            return failField(etPhoneNumber, "Phone Number is required");
        }
        if (phoneNumber.length() < 7) {
            return failField(etPhoneNumber, "Enter a valid phone number");
        }
        if (TextUtils.isEmpty(studentClass)) {
            return failField(etClass, "Class is required");
        }
        if (TextUtils.isEmpty(semester)) {
            return failField(etSemester, "Semester is required");
        }
        if (TextUtils.isEmpty(department)) {
            return failField(etDepartment, "Department is required");
        }
        if (TextUtils.isEmpty(section)) {
            return failField(etSection, "Section is required");
        }
        return true;
    }

    private boolean failField(TextInputEditText field, String message) {
        field.setError(message);
        field.requestFocus();
        return false;
    }

    private void clearPreviousErrors() {
        tvSignupError.setVisibility(View.GONE);
        TextInputEditText[] fields = {
                etFullName, etRollNumber, etFatherName, etEmail, etPassword,
                etPhoneNumber, etClass, etSemester, etDepartment, etSection
        };
        for (TextInputEditText field : fields) {
            field.setError(null);
        }
    }

    private void setLoadingState(boolean loading) {
        isSubmitting = loading;
        progressBarSignup.setVisibility(loading ? View.VISIBLE : View.GONE);
        btnRegister.setEnabled(!loading);
        tvLoginLink.setEnabled(!loading);
    }

    private void showError(String message) {
        tvSignupError.setText(message);
        tvSignupError.setVisibility(View.VISIBLE);
        Toast.makeText(this, message, Toast.LENGTH_LONG).show();
    }

    private void navigateToProfile() {
        Intent intent = new Intent(SignupActivity.this, ProfileActivity.class);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
        startActivity(intent);
        finish();
    }

    private String readText(TextInputEditText editText) {
        return editText.getText() != null ? editText.getText().toString().trim() : "";
    }

    private String readRawText(TextInputEditText editText) {
        return editText.getText() != null ? editText.getText().toString() : "";
    }
}
