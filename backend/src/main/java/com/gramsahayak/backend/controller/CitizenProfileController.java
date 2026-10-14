
package com.gramsahayak.backend.controller;

import com.gramsahayak.backend.entity.Citizen;
import com.gramsahayak.backend.repository.CitizenRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/citizens")
public class CitizenProfileController {

    private final CitizenRepository citizenRepository;

    public CitizenProfileController(
            CitizenRepository citizenRepository) {
        this.citizenRepository = citizenRepository;
    }

    public record CitizenProfileResponse(
            String name,
            String mobileNumber,
            String village,
            String role) {
    }

    @GetMapping("/me")
    public CitizenProfileResponse getMyProfile(
            @AuthenticationPrincipal UserDetails userDetails) {

        if (userDetails == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please log in first");
        }

        Citizen citizen = citizenRepository
                .findByMobileNumber(userDetails.getUsername())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Citizen profile not found"));

        return new CitizenProfileResponse(
                citizen.getName(),
                citizen.getMobileNumber(),
                citizen.getVillage(),
                "Citizen"
        );
    }
}
