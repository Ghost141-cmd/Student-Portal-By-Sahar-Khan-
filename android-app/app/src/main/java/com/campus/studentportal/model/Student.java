package com.campus.studentportal.model;

/**
 * POJO representing a student profile stored under Students/{uid}
 * in Firebase Realtime Database.
 *
 * Raw passwords are never stored in the database; authentication credentials
 * are managed securely by Firebase Authentication.
 */
public class Student {

    private String uid;
    private String fullName;
    private String rollNumber;
    private String fatherName;
    private String email;
    private String phoneNumber;
    private String studentClass;
    private String semester;
    private String department;
    private String section;

    /**
     * Required empty public constructor for Firebase DataSnapshot.getValue(Student.class).
     */
    public Student() {
    }

    public Student(
            String uid,
            String fullName,
            String rollNumber,
            String fatherName,
            String email,
            String phoneNumber,
            String studentClass,
            String semester,
            String department,
            String section
    ) {
        this.uid = uid;
        this.fullName = fullName;
        this.rollNumber = rollNumber;
        this.fatherName = fatherName;
        this.email = email;
        this.phoneNumber = phoneNumber;
        this.studentClass = studentClass;
        this.semester = semester;
        this.department = department;
        this.section = section;
    }

    public String getUid() {
        return uid;
    }

    public void setUid(String uid) {
        this.uid = uid;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getRollNumber() {
        return rollNumber;
    }

    public void setRollNumber(String rollNumber) {
        this.rollNumber = rollNumber;
    }

    public String getFatherName() {
        return fatherName;
    }

    public void setFatherName(String fatherName) {
        this.fatherName = fatherName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public String getStudentClass() {
        return studentClass;
    }

    public void setStudentClass(String studentClass) {
        this.studentClass = studentClass;
    }

    public String getSemester() {
        return semester;
    }

    public void setSemester(String semester) {
        this.semester = semester;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getSection() {
        return section;
    }

    public void setSection(String section) {
        this.section = section;
    }
}
