package com.gramsahayak.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "document_requests")
public class DocumentRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String applicantName;

    @Column(nullable = false, length = 150)
    private String village;

    @Column(nullable = false, length = 150)
    private String documentType;

    @Column(nullable = false, length = 1000)
    private String purpose;

    @Column(nullable = false)
    private String status = "SUBMITTED";

    // PRINTABLE_PDF or OFFICE_COLLECTION
    @Column(nullable = false, length = 30)
    private String deliveryType = "OFFICE_COLLECTION";

    // Original filename displayed to the citizen
    @Column(length = 255)
    private String documentFileName;

    // Generated server-side filename used for storage
    @Column(length = 255)
    private String documentStorageName;

    public DocumentRequest() {
    }

    public Long getId() {
        return id;
    }

    public String getApplicantName() {
        return applicantName;
    }

    public void setApplicantName(String applicantName) {
        this.applicantName = applicantName;
    }

    public String getVillage() {
        return village;
    }

    public void setVillage(String village) {
        this.village = village;
    }

    public String getDocumentType() {
        return documentType;
    }

    public void setDocumentType(String documentType) {
        this.documentType = documentType;
    }

    public String getPurpose() {
        return purpose;
    }

    public void setPurpose(String purpose) {
        this.purpose = purpose;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getDeliveryType() {
        return deliveryType;
    }

    public void setDeliveryType(String deliveryType) {
        this.deliveryType = deliveryType;
    }

    public String getDocumentFileName() {
        return documentFileName;
    }

    public void setDocumentFileName(String documentFileName) {
        this.documentFileName = documentFileName;
    }

    public String getDocumentStorageName() {
        return documentStorageName;
    }

    public void setDocumentStorageName(String documentStorageName) {
        this.documentStorageName = documentStorageName;
    }

    public boolean isDocumentAvailable() {
        return documentStorageName != null
                && !documentStorageName.isBlank();
    }
}