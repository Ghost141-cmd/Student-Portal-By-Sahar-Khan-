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

import com.google.android.material.button.MaterialButton;
import com.google.android.material.textfield.TextInputEditText;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseUser;

/**
 * Authenticates returning students via Firebase Authentication (Email/Password)
 * and automatically skips to ProfileActivity when a valid session exists.
 */
public class LoginActivity extends AppCompatActivity {

    private TextInputEditText etLoginEmail;
    private TextInputEditText etLoginPassword;
    private TextView tvLoginError;
    private ProgressBar progressBarLogin;
    private MaterialButton btnLogin;
    private TextView tvSignupLink;

    private FirebaseAuth mAuth;
    private boolean isSigningIn = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_login);

        mAuth = FirebaseAuth.getInstance();

        etLoginEmail = findViewById(R.id.etLoginEmail);
        etLoginPassword = findViewById(R.id.etLoginPassword);
        tvLoginError = findViewById(R.id.tvLoginError);
        progressBarLogin = findViewById(R.id.progressBarLogin);
        btnLogin = findViewById(R.id.btnLogin);
        tvSignupLink = findViewById(R.id.tvSignupLink);

        btnLogin.setOnClickListener(v -> attemptLogin());
        tvSignupLink.setOnClickListener(v -> {
            if (!isSigningIn) {
                startActivity(new Intent(LoginActivity.this, SignupActivity.class));
            }
        });
    }

    @Override
    protected void onStart() {
        super.onStart();
        // Redirect immediately if the student is already signed in
        FirebaseUser currentUser = mAuth.getCurrentUser();
        if (currentUser != null) {
            navigateToProfile();
        }
    }

    private void attemptLogin() {
        if (isSigningIn) {
            return;
        }

        tvLoginError.setVisibility(View.GONE);
        etLoginEmail.setError(null);
        etLoginPassword.setError(null);

        String email = etLoginEmail.getText() != null
                ? etLoginEmail.getText().toString().trim()
                : "";
        String password = etLoginPassword.getText() != null
                ? etLoginPassword.getText().toString()
                : "";

        if (TextUtils.isEmpty(email)) {
            etLoginEmail.setError("Email is required");
            etLoginEmail.requestFocus();
            return;
        }
        if (!Patterns.EMAIL_ADDRESS.matcher(email).matches()) {
            etLoginEmail.setError("Enter a valid email address");
            etLoginEmail.requestFocus();
            return;
        }
        if (TextUtils.isEmpty(password)) {
            etLoginPassword.setError("Password is required");
            etLoginPassword.requestFocus();
            return;
        }

        setLoadingState(true);

        mAuth.signInWithEmailAndPassword(email, password)
                .addOnCompleteListener(this, task -> {
                    setLoadingState(false);
                    if (task.isSuccessful()) {
                        Toast.makeText(
                                LoginActivity.this,
                                "Signed in successfully",
                                Toast.LENGTH_SHORT
                        ).show();
                        navigateToProfile();
                    } else {
                        String message = task.getException() != null
                                ? task.getException().getLocalizedMessage()
                                : "Invalid email or password.";
                        tvLoginError.setText(message);
                        tvLoginError.setVisibility(View.VISIBLE);
                        Toast.makeText(LoginActivity.this, message, Toast.LENGTH_LONG).show();
                    }
                });
    }

    private void setLoadingState(boolean loading) {
        isSigningIn = loading;
        progressBarLogin.setVisibility(loading ? View.VISIBLE : View.GONE);
        btnLogin.setEnabled(!loading);
        tvSignupLink.setEnabled(!loading);
    }

    private void navigateToProfile() {
        Intent intent = new Intent(LoginActivity.this, ProfileActivity.class);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
        startActivity(intent);
        finish();
    }
}
