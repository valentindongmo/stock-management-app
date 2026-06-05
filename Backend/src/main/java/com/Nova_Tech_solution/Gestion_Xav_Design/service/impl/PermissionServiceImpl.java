package com.Nova_Tech_solution.Gestion_Xav_Design.service.impl;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.PermissionRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.PermissionResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.exception.ResourceNotFoundException;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Permission;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Utilisateur;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.PermissionRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.UtilisateurRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.PermissionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class PermissionServiceImpl implements PermissionService {

    private final PermissionRepository  permissionRepository;
    private final UtilisateurRepository utilisateurRepository;

    @Override
    @Transactional(readOnly = true)
    public List<PermissionResponse> getByUtilisateur(Long utilisateurId) {
        return permissionRepository.findByUtilisateurId(utilisateurId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    public List<PermissionResponse> saveAll(Long utilisateurId, PermissionRequest request) {
        Utilisateur utilisateur = utilisateurRepository.findById(utilisateurId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", "id", utilisateurId));

        // Remplacer toutes les permissions existantes
        permissionRepository.deleteByUtilisateurId(utilisateurId);
        permissionRepository.flush();

        List<Permission> saved = request.getPermissions().stream().map(p ->
            permissionRepository.save(Permission.builder()
                .utilisateur(utilisateur)
                .page(p.getPage())
                .peutVoir(p.isPeutVoir())
                .peutCreer(p.isPeutCreer())
                .peutModifier(p.isPeutModifier())
                .peutSupprimer(p.isPeutSupprimer())
                .build())
        ).collect(Collectors.toList());

        return saved.stream().map(this::toResponse).collect(Collectors.toList());
    }

    private PermissionResponse toResponse(Permission p) {
        return PermissionResponse.builder()
                .page(p.getPage())
                .peutVoir(p.isPeutVoir())
                .peutCreer(p.isPeutCreer())
                .peutModifier(p.isPeutModifier())
                .peutSupprimer(p.isPeutSupprimer())
                .build();
    }
}
