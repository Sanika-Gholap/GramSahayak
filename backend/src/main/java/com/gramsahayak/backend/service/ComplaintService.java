
package com.gramsahayak.backend.service;

import com.gramsahayak.backend.entity.Complaint;
import com.gramsahayak.backend.repository.ComplaintRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ComplaintService {

    private final ComplaintRepository complaintRepository;

    public ComplaintService(ComplaintRepository complaintRepository) {
        this.complaintRepository = complaintRepository;
    }

    public Complaint createComplaint(Complaint complaint) {
        complaint.setTitle(complaint.getTitle().trim());
        complaint.setCategory(complaint.getCategory().trim());
        complaint.setDescription(complaint.getDescription().trim());
        complaint.setVillage(complaint.getVillage().trim());

        return complaintRepository.save(complaint);
    }

    public List<Complaint> getAllComplaints() {
        return complaintRepository.findAll();
    }

    public Optional<Complaint> getComplaintById(Long id) {
        return complaintRepository.findById(id);
    }

    public Optional<Complaint> updateComplaintStatus(
            Long id, String status) {

        Optional<Complaint> optionalComplaint =
                complaintRepository.findById(id);

        if (optionalComplaint.isEmpty()) {
            return Optional.empty();
        }

        Complaint complaint = optionalComplaint.get();
        complaint.setStatus(status);

        Complaint updatedComplaint =
                complaintRepository.save(complaint);

        return Optional.of(updatedComplaint);
    }
}
