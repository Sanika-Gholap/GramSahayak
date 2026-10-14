
package com.gramsahayak.backend.controller;

import com.gramsahayak.backend.entity.Citizen;
import com.gramsahayak.backend.repository.CitizenRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/citizens")
@CrossOrigin(
    origins = {
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175"
    },
    allowCredentials = "true"
)
public class CitizenController {

    private final CitizenRepository citizenRepository;
    private final PasswordEncoder passwordEncoder;

    public CitizenController(
            CitizenRepository citizenRepository,
            PasswordEncoder passwordEncoder) {
        this.citizenRepository = citizenRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerCitizen(
            @RequestBody Citizen citizen) {

        if (citizen.getName() == null || citizen.getName().isBlank()
                || citizen.getMobileNumber() == null
                || !citizen.getMobileNumber().matches("[6-9][0-9]{9}")
                || citizen.getVillage() == null
                || citizen.getVillage().isBlank()
                || citizen.getPassword() == null
                || citizen.getPassword().length() < 8) {

            return ResponseEntity.badRequest()
                    .body(Map.of("message",
                            "Enter a valid name, Indian mobile number, village and password of at least 8 characters."));
        }

        String mobileNumber = citizen.getMobileNumber().trim();

        if (citizenRepository.existsByMobileNumber(mobileNumber)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message",
                            "This mobile number is already registered."));
        }

        Citizen newCitizen = new Citizen();
        newCitizen.setName(citizen.getName().trim());
        newCitizen.setMobileNumber(mobileNumber);
        newCitizen.setVillage(citizen.getVillage().trim());
        newCitizen.setPassword(
                passwordEncoder.encode(citizen.getPassword()));

        citizenRepository.save(newCitizen);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("message",
                        "Citizen account created successfully."));
    }
}
