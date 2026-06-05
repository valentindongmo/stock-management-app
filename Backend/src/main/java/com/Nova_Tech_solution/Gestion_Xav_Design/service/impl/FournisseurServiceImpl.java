package com.Nova_Tech_solution.Gestion_Xav_Design.service.impl;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.FournisseurRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.FournisseurResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.exception.ResourceNotFoundException;
import com.Nova_Tech_solution.Gestion_Xav_Design.mapper.FournisseurMapper;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Fournisseur;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.FournisseurRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.FournisseurService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FournisseurServiceImpl implements FournisseurService {

    private final FournisseurRepository fournisseurRepository;
    private final FournisseurMapper fournisseurMapper;

    @Override
    public List<FournisseurResponse> findAll() {
        return fournisseurRepository.findAll().stream()
                .map(fournisseurMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public FournisseurResponse findById(Long id) {
        Fournisseur fournisseur = fournisseurRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Fournisseur", "id", id));
        return fournisseurMapper.toResponse(fournisseur);
    }

    @Override
    public FournisseurResponse create(FournisseurRequest request) {
        Fournisseur fournisseur = fournisseurMapper.toEntity(request);
        return fournisseurMapper.toResponse(fournisseurRepository.save(fournisseur));
    }

    @Override
    public FournisseurResponse update(Long id, FournisseurRequest request) {
        Fournisseur fournisseur = fournisseurRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Fournisseur", "id", id));
        fournisseurMapper.updateEntity(fournisseur, request);
        return fournisseurMapper.toResponse(fournisseurRepository.save(fournisseur));
    }

    @Override
    public void delete(Long id) {
        if (!fournisseurRepository.existsById(id)) {
            throw new ResourceNotFoundException("Fournisseur", "id", id);
        }
        fournisseurRepository.deleteById(id);
    }

    @Override
    public List<FournisseurResponse> search(String raisonSociale) {
        return fournisseurRepository.findByRaisonSocialeContainingIgnoreCase(raisonSociale).stream()
                .map(fournisseurMapper::toResponse)
                .collect(Collectors.toList());
    }
}
