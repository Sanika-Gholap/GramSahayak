
package com.gramsahayak.backend.service;

import com.gramsahayak.backend.entity.DocumentRequest;
import com.gramsahayak.backend.repository.DocumentRequestRepository;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

@Service
public class DocumentRequestService {

    private final DocumentRequestRepository repository;

    private final Path uploadDirectory =
            Paths.get("uploads", "official-documents")
                    .toAbsolutePath()
                    .normalize();

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024;

    private static final Set<String> ALLOWED_STATUSES =
            Set.of("SUBMITTED", "IN_PROGRESS", "COMPLETED");

    private static final Set<String> ALLOWED_DELIVERY_TYPES =
            Set.of("PRINTABLE_PDF", "OFFICE_COLLECTION");

    public DocumentRequestService(DocumentRequestRepository repository) {
        this.repository = repository;
    }

    public DocumentRequest createRequest(DocumentRequest request) {
        request.setApplicantName(request.getApplicantName().trim());
        request.setVillage(request.getVillage().trim());
        request.setDocumentType(request.getDocumentType().trim());
        request.setPurpose(request.getPurpose().trim());

        request.setStatus("SUBMITTED");
        request.setDeliveryType("OFFICE_COLLECTION");

        return repository.save(request);
    }

    public Optional<DocumentRequest> getRequestById(Long id) {
        return repository.findById(id);
    }

    public List<DocumentRequest> getAllRequests() {
        return repository.findAll();
    }

    public Optional<DocumentRequest> updateRequestStatus(
            Long id, String status) {

        if (status == null || !ALLOWED_STATUSES.contains(status)) {
            throw new IllegalArgumentException(
                    "Status must be SUBMITTED, IN_PROGRESS, or COMPLETED.");
        }

        return repository.findById(id).map(request -> {
            if ("COMPLETED".equals(status)
                    && "PRINTABLE_PDF".equals(request.getDeliveryType())
                    && !request.isDocumentAvailable()) {
                throw new IllegalStateException(
                        "Upload the approved PDF before completing this request.");
            }

            request.setStatus(status);
            return repository.save(request);
        });
    }

    public Optional<DocumentRequest> updateDeliveryType(
            Long id, String deliveryType) {

        if (deliveryType == null
                || !ALLOWED_DELIVERY_TYPES.contains(deliveryType)) {
            throw new IllegalArgumentException(
                    "Choose PRINTABLE_PDF or OFFICE_COLLECTION.");
        }

        return repository.findById(id).map(request -> {
            request.setDeliveryType(deliveryType);

            // Clear the PDF association when switching to office collection.
            // The previously stored file is not deleted.
            if ("OFFICE_COLLECTION".equals(deliveryType)) {
                request.setDocumentFileName(null);
                request.setDocumentStorageName(null);
            }

            // Do not reset the request status when changing delivery method.
            return repository.save(request);
        });
    }

    public DocumentRequest uploadDocument(
            Long id, MultipartFile file) throws IOException {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException(
                    "Please select a PDF file.");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException(
                    "PDF file size must not exceed 5 MB.");
        }

        DocumentRequest request = repository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Document request not found."));

        if (!"PRINTABLE_PDF".equals(request.getDeliveryType())) {
            throw new IllegalStateException(
                    "PDF upload is only allowed for printable documents.");
        }

        String originalName = file.getOriginalFilename();

        if (originalName == null
                || originalName.isBlank()
                || !originalName.toLowerCase().endsWith(".pdf")) {
            throw new IllegalArgumentException(
                    "Only PDF files are allowed.");
        }

        byte[] content = file.getBytes();

        // Verify the PDF signature rather than trusting the filename alone.
        if (content.length < 5
                || content[0] != '%'
                || content[1] != 'P'
                || content[2] != 'D'
                || content[3] != 'F'
                || content[4] != '-') {
            throw new IllegalArgumentException(
                    "The selected file is not a valid PDF.");
        }

        Files.createDirectories(uploadDirectory);

        String storageName = UUID.randomUUID() + ".pdf";
        Path destination = uploadDirectory.resolve(storageName).normalize();

        if (!destination.startsWith(uploadDirectory)) {
            throw new IllegalArgumentException("Invalid file path.");
        }

        Files.write(destination, content);

        String safeDisplayName = Paths.get(originalName)
                .getFileName()
                .toString();

        request.setDocumentFileName(safeDisplayName);
        request.setDocumentStorageName(storageName);

        // Uploading the approved document does not automatically complete
        // the request. The admin can mark it COMPLETED separately.
        return repository.save(request);
    }

    public Path getDocumentPath(Long id) throws IOException {
        DocumentRequest request = repository.findById(id)
                .orElseThrow(() ->
                        new IOException("Document request not found."));

        if (!"PRINTABLE_PDF".equals(request.getDeliveryType())
                || !request.isDocumentAvailable()) {
            throw new IOException("No printable PDF is available.");
        }

        Path filePath = uploadDirectory
                .resolve(request.getDocumentStorageName())
                .normalize();

        if (!filePath.startsWith(uploadDirectory)
                || !Files.isRegularFile(filePath)) {
            throw new IOException(
                    "The PDF file could not be found.");
        }

        return filePath;
    }
}
