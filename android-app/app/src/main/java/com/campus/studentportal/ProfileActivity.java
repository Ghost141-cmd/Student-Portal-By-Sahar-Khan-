package com.campus.studentportal;

import android.content.Intent;
import android.os.Bundle;
import android.text.TextUtils;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;

import com.campus.studentportal.model.Student;
import com.google.android.material.button.MaterialButton;
import com.google.android.material.card.MaterialCardView;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseUser;
import com.google.firebase.database.DataSnapshot;
import com.google.firebase.database.DatabaseError;
import com.google.firebase.database.DatabaseReference;
import com.google.firebase.database.FirebaseDatabase;
import com.google.firebase.database.ValueEventListener;

/**
 * Displays the signed-in student's profile fetched from Students/{uid}
 * in Firebase Realtime Database and handles secure sign-out.
 */
public class ProfileActivity extends AppCompatActivity {

    private LinearLayout layoutLoading;
    private MaterialCardView layoutError;
    private LinearLayout layoutProfileContent;
    private TextView tvProfileError;
    private MaterialButton btnRetryProfile;
    private MaterialButton btnLogout;

    private TextView tvHeaderFullName;
    private TextView tvHeaderSubtitle;
    private TextView tvFullName;
    private TextView tvFatherName;
    private TextView tvEmail;
    private TextView tvPhoneNumber;
    private TextView tvRollNumber;
    private TextView tvDepartment;
    private TextView tvClass;
    private TextView tvSemester;
    private TextView tvSection;

    private FirebaseAuth mAuth;
    private DatabaseReference studentNodeRef;
    private ValueEventListener profileListener;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_profile);

        mAuth = FirebaseAuth.getInstance();
        FirebaseUser currentUser = mAuth.getCurrentUser();

        if (currentUser == null) {
            redirectToLogin();
            return;
        }

        bindViews();

        String uid = currentUser.getUid();
        studentNodeRef = FirebaseDatabase.getInstance()
                .getReference("Students")
                .child(uid);

        btnRetryProfile.setOnClickListener(v -> fetchStudentProfile());
        btnLogout.setOnClickListener(v -> performLogout());

        fetchStudentProfile();
    }

    private void bindViews() {
        layoutLoading = findViewById(R.id.layoutLoading);
        layoutError = findViewById(R.id.layoutError);
        layoutProfileContent = findViewById(R.id.layoutProfileContent);
        tvProfileError = findViewById(R.id.tvProfileError);
        btnRetryProfile = findViewById(R.id.btnRetryProfile);
        btnLogout = findViewById(R.id.btnLogout);

        tvHeaderFullName = findViewById(R.id.tvHeaderFullName);
        tvHeaderSubtitle = findViewById(R.id.tvHeaderSubtitle);
        tvFullName = findViewById(R.id.tvFullName);
        tvFatherName = findViewById(R.id.tvFatherName);
        tvEmail = findViewById(R.id.tvEmail);
        tvPhoneNumber = findViewById(R.id.tvPhoneNumber);
        tvRollNumber = findViewById(R.id.tvRollNumber);
        tvDepartment = findViewById(R.id.tvDepartment);
        tvClass = findViewById(R.id.tvClass);
        tvSemester = findViewById(R.id.tvSemester);
        tvSection = findViewById(R.id.tvSection);
    }

    private void fetchStudentProfile() {
        showLoadingState();
        detachListener();

        profileListener = new ValueEventListener() {
            @Override
            public void onDataChange(@NonNull DataSnapshot snapshot) {
                if (!snapshot.exists()) {
                    showErrorState(getString(R.string.error_profile_missing));
                    return;
                }

                Student student = snapshot.getValue(Student.class);
                if (student == null) {
                    showErrorState("Unable to parse student profile data.");
                    return;
                }

                bindStudentData(student);
                showContentState();
            }

            @Override
            public void onCancelled(@NonNull DatabaseError error) {
                showErrorState("Database error: " + error.getMessage());
            }
        };

        studentNodeRef.addValueEventListener(profileListener);
    }

    private void bindStudentData(@NonNull Student student) {
        String fullName = safeValue(student.getFullName());
        String rollNumber = safeValue(student.getRollNumber());
        String department = safeValue(student.getDepartment());

        tvHeaderFullName.setText(fullName);
        tvHeaderSubtitle.setText(rollNumber + " · " + department);

        tvFullName.setText(fullName);
        tvFatherName.setText(safeValue(student.getFatherName()));
        tvEmail.setText(safeValue(student.getEmail()));
        tvPhoneNumber.setText(safeValue(student.getPhoneNumber()));
        tvRollNumber.setText(rollNumber);
        tvDepartment.setText(department);
        tvClass.setText(safeValue(student.getStudentClass()));
        tvSemester.setText(safeValue(student.getSemester()));
        tvSection.setText(safeValue(student.getSection()));
    }

    private String safeValue(String value) {
        return TextUtils.isEmpty(value) ? "—" : value;
    }

    private void showLoadingState() {
        layoutLoading.setVisibility(View.VISIBLE);
        layoutError.setVisibility(View.GONE);
        layoutProfileContent.setVisibility(View.GONE);
    }

    private void showErrorState(String message) {
        layoutLoading.setVisibility(View.GONE);
        layoutError.setVisibility(View.VISIBLE);
        layoutProfileContent.setVisibility(View.GONE);
        tvProfileError.setText(message);
    }

    private void showContentState() {
        layoutLoading.setVisibility(View.GONE);
        layoutError.setVisibility(View.GONE);
        layoutProfileContent.setVisibility(View.VISIBLE);
    }

    private void performLogout() {
        detachListener();
        mAuth.signOut();
        redirectToLogin();
    }

    private void redirectToLogin() {
        Intent intent = new Intent(ProfileActivity.this, LoginActivity.class);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
        startActivity(intent);
        finish();
    }

    private void detachListener() {
        if (studentNodeRef != null && profileListener != null) {
            studentNodeRef.removeEventListener(profileListener);
            profileListener = null;
        }
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        detachListener();
    }
}
