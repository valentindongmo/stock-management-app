package com.Nova_Tech_solution.Gestion_Xav_Design.service.impl;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.StagiaireRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.StagiaireResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.exception.ResourceNotFoundException;
import com.Nova_Tech_solution.Gestion_Xav_Design.mapper.StagiaireMapper;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Departement;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Role;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Stagaire;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.DepartementRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.RoleRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.StagiaireRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.StagiaireService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StagiaireServiceImpl implements StagiaireService {

    private final StagiaireRepository    stagiaireRepository;
    private final RoleRepository         roleRepository;
    private final DepartementRepository  departementRepository;
    private final StagiaireMapper        stagiaireMapper;

    @Override
    public List<StagiaireResponse> findAll() {
        return stagiaireRepository.findAll().stream()
                .map(stagiaireMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public StagiaireResponse findById(Long id) {
        Stagaire stagaire = stagiaireRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Stagiaire", "id", id));
        return stagiaireMapper.toResponse(stagaire);
    }

    @Override
    public StagiaireResponse create(StagiaireRequest request) {
        Role role = roleRepository.findById(request.getRoleId())
                .orElseThrow(() -> new ResourceNotFoundException("Role", "id", request.getRoleId()));

        Stagaire stagaire = stagiaireMapper.toEntity(request);
        stagaire.setRole(role);
        if (request.getDepartementId() != null) {
            Departement dep = departementRepository.findById(request.getDepartementId())
                    .orElseThrow(() -> new ResourceNotFoundException("Departement", "id", request.getDepartementId()));
            stagaire.setDepartement(dep);
        }
        return stagiaireMapper.toResponse(stagiaireRepository.save(stagaire));
    }

    @Override
    public StagiaireResponse update(Long id, StagiaireRequest request) {
        Stagaire stagaire = stagiaireRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Stagiaire", "id", id));

        stagiaireMapper.updateEntity(stagaire, request);

        if (request.getRoleId() != null) {
            Role role = roleRepository.findById(request.getRoleId())
                    .orElseThrow(() -> new ResourceNotFoundException("Role", "id", request.getRoleId()));
            stagaire.setRole(role);
        }
        if (request.getDepartementId() != null) {
            Departement dep = departementRepository.findById(request.getDepartementId())
                    .orElseThrow(() -> new ResourceNotFoundException("Departement", "id", request.getDepartementId()));
            stagaire.setDepartement(dep);
        } else {
            stagaire.setDepartement(null);
        }
        return stagiaireMapper.toResponse(stagiaireRepository.save(stagaire));
    }

    @Override
    public void delete(Long id) {
        if (!stagiaireRepository.existsById(id)) {
            throw new ResourceNotFoundException("Stagiaire", "id", id);
        }
        stagiaireRepository.deleteById(id);
    }
}
