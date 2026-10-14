
package com.gramsahayak.backend.repository;

import com.gramsahayak.backend.entity.Citizen;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CitizenRepository extends JpaRepository<Citizen, Long> {

    Optional<Citizen> findByMobileNumber(String mobileNumber);

    boolean existsByMobileNumber(String mobileNumber);
}
