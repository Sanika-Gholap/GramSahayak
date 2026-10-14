
package com.gramsahayak.backend.service;

import com.gramsahayak.backend.entity.Citizen;
import com.gramsahayak.backend.repository.CitizenRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CitizenService {

    private final CitizenRepository citizenRepository;
    private final PasswordEncoder passwordEncoder;

    public CitizenService(
            CitizenRepository citizenRepository,
            PasswordEncoder passwordEncoder) {
        this.citizenRepository = citizenRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public Citizen registerCitizen(
            String name,
            String mobileNumber,
            String village,
            String password) {

        String cleanName = name == null ? "" : name.trim();
        String cleanMobile = mobileNumber == null
                ? "" : mobileNumber.trim();
        String cleanVillage = village == null ? "" : village.trim();

        if (cleanName.isBlank()
                || !cleanMobile.matches("[6-9][0-9]{9}")
                || cleanVillage.isBlank()
                || password == null
                || password.length() < 8) {
            throw new IllegalArgumentException(
                    "Enter valid details and a password of at least 8 characters.");
        }

        if (citizenRepository.existsByMobileNumber(cleanMobile)) {
            throw new IllegalArgumentException(
                    "This mobile number is already registered.");
        }

        Citizen citizen = new Citizen();
        citizen.setName(cleanName);
        citizen.setMobileNumber(cleanMobile);
        citizen.setVillage(cleanVillage);
        citizen.setPassword(passwordEncoder.encode(password));

        return citizenRepository.save(citizen);
    }

    @Transactional(readOnly = true)
    public Citizen findByMobileNumber(String mobileNumber) {
        return citizenRepository.findByMobileNumber(mobileNumber)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Citizen account not found."));
    }
}
