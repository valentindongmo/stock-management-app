package com.Nova_Tech_solution.Gestion_Xav_Design.mapper;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.UtilisateurResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Utilisateur;
import org.springframework.stereotype.Component;

@Component
public class UtilisateurMapper {

    public UtilisateurResponse toResponse(Utilisateur utilisateur) {
        return UtilisateurResponse.builder()
                .id(utilisateur.getId())
                .nom(utilisateur.getNom())
                .prenom(utilisateur.getPrenom())
                .tel(utilisateur.getTel())
                .email(utilisateur.getEmail())
                .roleNom(utilisateur.getRole() != null ? utilisateur.getRole().getNom() : null)
                .build();
    }
}
