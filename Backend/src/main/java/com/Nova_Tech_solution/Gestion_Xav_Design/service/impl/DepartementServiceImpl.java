package com.Nova_Tech_solution.Gestion_Xav_Design.service.impl;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.DepartementRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.DepartementResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.exception.ResourceNotFoundException;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Departement;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.DepartementRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.DepartementService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class DepartementServiceImpl implements DepartementService {

    private final DepartementRepository departementRepository;

    @Override
    public List<DepartementResponse> findAll() {
        return departementRepository.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    public DepartementResponse findById(Long id) {
        return toResponse(departementRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Departement", "id", id)));
    }

    @Override
    public DepartementResponse create(DepartementRequest request) {
        Departement d = Departement.builder().nom(request.getNom()).description(request.getDescription()).build();
        return toResponse(departementRepository.save(d));
    }

    @Override
    public DepartementResponse update(Long id, DepartementRequest request) {
        Departement d = departementRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Departement", "id", id));
        d.setNom(request.getNom());
        d.setDescription(request.getDescription());
        return toResponse(departementRepository.save(d));
    }

    @Override
    public void delete(Long id) {
        if (!departementRepository.existsById(id)) throw new ResourceNotFoundException("Departement", "id", id);
        departementRepository.deleteById(id);
    }

    private DepartementResponse toResponse(Departement d) {
        return DepartementResponse.builder()
                .id(d.getId()).nom(d.getNom()).description(d.getDescription())
                .nbStagiaires(departementRepository.countStagiaires(d.getId()))
                .build();
    }
}
