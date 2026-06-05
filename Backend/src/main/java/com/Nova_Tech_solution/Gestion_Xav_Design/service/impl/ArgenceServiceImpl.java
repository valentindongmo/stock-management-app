package com.Nova_Tech_solution.Gestion_Xav_Design.service.impl;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.ArgenceRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ArgenceResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.exception.ResourceNotFoundException;
import com.Nova_Tech_solution.Gestion_Xav_Design.mapper.ArgenceMapper;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Argence;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.ArgenceRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.ArgenceService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ArgenceServiceImpl implements ArgenceService {

    private final ArgenceRepository argenceRepository;
    private final ArgenceMapper argenceMapper;

    @Override
    public List<ArgenceResponse> findAll() {
        return argenceRepository.findAll().stream()
                .map(argenceMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public ArgenceResponse findById(Long id) {
        Argence argence = argenceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Agence", "id", id));
        return argenceMapper.toResponse(argence);
    }

    @Override
    public ArgenceResponse create(ArgenceRequest request) {
        Argence argence = argenceMapper.toEntity(request);
        return argenceMapper.toResponse(argenceRepository.save(argence));
    }

    @Override
    public ArgenceResponse update(Long id, ArgenceRequest request) {
        Argence argence = argenceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Agence", "id", id));
        argenceMapper.updateEntity(argence, request);
        return argenceMapper.toResponse(argenceRepository.save(argence));
    }

    @Override
    public void delete(Long id) {
        if (!argenceRepository.existsById(id)) {
            throw new ResourceNotFoundException("Agence", "id", id);
        }
        argenceRepository.deleteById(id);
    }

    @Override
    public List<ArgenceResponse> findByVille(String ville) {
        return argenceRepository.findByVille(ville).stream()
                .map(argenceMapper::toResponse)
                .collect(Collectors.toList());
    }
}
