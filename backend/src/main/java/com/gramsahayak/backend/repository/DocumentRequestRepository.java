
package com.gramsahayak.backend.repository;

import com.gramsahayak.backend.entity.DocumentRequest;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DocumentRequestRepository
        extends JpaRepository<DocumentRequest, Long> {
}
