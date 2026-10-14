package com.gramsahayak.backend.controller;

import com.gramsahayak.backend.entity.DocumentRequest;
import com.gramsahayak.backend.service.DocumentRequestService;

import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/document-requests")
@CrossOrigin(origins = "http://localhost:5173")
public class DocumentRequestController {

    private final DocumentRequestService service;

    public DocumentRequestController(DocumentRequestService service) {
        this.service = service;
    }

    // Submit a new document request
    @PostMapping
    public DocumentRequest createRequest(
            @RequestBody DocumentRequest request) {
        return service.createRequest(request);
    }

    // Get a request by ID
    @GetMapping("/{id}")
    public ResponseEntity<DocumentRequest> getRequestById(
            @PathVariable Long id) {

        return service.getRequestById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // Get all document requests
    @GetMapping
    public List<DocumentRequest> getAllRequests() {
        return service.getAllRequests();
    }

    // Select printable PDF or office collection
    @PutMapping("/{id}/delivery-type")
    public ResponseEntity<?> updateDeliveryType(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {

        try {
            String deliveryType = body.get("deliveryType");

            return service.updateDeliveryType(id, deliveryType)
                    .<ResponseEntity<?>>map(ResponseEntity::ok)
                    .orElseGet(() -> ResponseEntity.notFound().build());

        } catch (IllegalArgumentException | IllegalStateException ex) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", ex.getMessage()));
        }
    }

    // Update request status
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {

        try {
            String status = body.get("status");

            return service.updateRequestStatus(id, status)
                    .<ResponseEntity<?>>map(ResponseEntity::ok)
                    .orElseGet(() -> ResponseEntity.notFound().build());

        } catch (IllegalArgumentException | IllegalStateException ex) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", ex.getMessage()));
        }
    }

    // Upload an approved printable PDF
    @PostMapping(
            value = "/{id}/document",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> uploadDocument(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) {

        try {
            DocumentRequest saved = service.uploadDocument(id, file);
            return ResponseEntity.ok(saved);

        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", ex.getMessage()));

        } catch (IllegalStateException ex) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", ex.getMessage()));

        } catch (IOException ex) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", "Unable to save or access the PDF."));
        }
    }

    // Open the printable PDF in the browser for viewing or printing
    @GetMapping("/{id}/document")
    public ResponseEntity<?> viewDocument(@PathVariable Long id) {

        try {
            Path path = service.getDocumentPath(id);
            Resource resource = new FileSystemResource(path);

            String fileName = service.getRequestById(id)
                    .map(DocumentRequest::getDocumentFileName)
                    .orElse("document.pdf");

            ContentDisposition disposition = ContentDisposition.inline()
                    .filename(fileName)
                    .build();

            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_PDF)
                    .header(HttpHeaders.CONTENT_DISPOSITION,
                            disposition.toString())
                    .contentLength(Files.size(path))
                    .body(resource);

        } catch (IOException ex) {
            return ResponseEntity.notFound().build();
        }
    }
}