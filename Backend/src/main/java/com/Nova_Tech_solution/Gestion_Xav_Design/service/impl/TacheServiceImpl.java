package com.Nova_Tech_solution.Gestion_Xav_Design.service.impl;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.TacheRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.TacheResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.exception.ResourceNotFoundException;
import com.Nova_Tech_solution.Gestion_Xav_Design.mapper.TacheMapper;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Tache;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Utilisateur;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.TacheRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.UtilisateurRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.TacheService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class TacheServiceImpl implements TacheService {

    private final TacheRepository tacheRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final TacheMapper tacheMapper;

    @Override
    @Transactional(readOnly = true)
    public List<TacheResponse> findAll() {
        return tacheRepository.findAll().stream()
                .map(tacheMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public TacheResponse findById(Long id) {
        Tache tache = tacheRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tâche", "id", id));
        return tacheMapper.toResponse(tache);
    }

    @Override
    public TacheResponse create(TacheRequest request) {
        Utilisateur utilisateur = utilisateurRepository.findById(request.getUtilisateurId())
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", "id", request.getUtilisateurId()));

        Tache tache = tacheMapper.toEntity(request);
        tache.setUtilisateur(utilisateur);
        return tacheMapper.toResponse(tacheRepository.save(tache));
    }

    @Override
    public TacheResponse update(Long id, TacheRequest request) {
        Tache tache = tacheRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tâche", "id", id));

        tacheMapper.updateEntity(tache, request);

        if (request.getUtilisateurId() != null) {
            Utilisateur utilisateur = utilisateurRepository.findById(request.getUtilisateurId())
                    .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", "id", request.getUtilisateurId()));
            tache.setUtilisateur(utilisateur);
        }
        return tacheMapper.toResponse(tacheRepository.save(tache));
    }

    @Override
    public void delete(Long id) {
        if (!tacheRepository.existsById(id)) {
            throw new ResourceNotFoundException("Tâche", "id", id);
        }
        tacheRepository.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TacheResponse> findByUtilisateur(Long utilisateurId) {
        return tacheRepository.findByUtilisateurId(utilisateurId).stream()
                .map(tacheMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<TacheResponse> findEnCours() {
        return tacheRepository.findByProgressionLessThan(100).stream()
                .map(tacheMapper::toResponse)
                .collect(Collectors.toList());
    }
}
