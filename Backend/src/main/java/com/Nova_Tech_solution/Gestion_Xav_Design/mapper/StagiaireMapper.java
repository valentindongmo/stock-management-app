package com.Nova_Tech_solution.Gestion_Xav_Design.mapper;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.StagiaireRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.StagiaireResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Stagaire;
import org.springframework.stereotype.Component;

@Component
public class StagiaireMapper {

    public StagiaireResponse toResponse(Stagaire stagaire) {
        return StagiaireResponse.builder()
                .id(stagaire.getId())
                .ecole(stagaire.getEcole())
                .niveau(stagaire.getNiveau())
                .dateDebut(stagaire.getDateDebut())
                .dateFin(stagaire.getDateFin())
                .roleId(stagaire.getRole().getId())
                .roleNom(stagaire.getRole().getNom())
                .departementId(stagaire.getDepartement() != null ? stagaire.getDepartement().getId() : null)
                .departementNom(stagaire.getDepartement() != null ? stagaire.getDepartement().getNom() : null)
                .build();
    }

    public Stagaire toEntity(StagiaireRequest req) {
        return Stagaire.builder()
                .ecole(req.getEcole())
                .niveau(req.getNiveau())
                .dateDebut(req.getDateDebut())
                .dateFin(req.getDateFin())
                .build();
    }

    public void updateEntity(Stagaire stagaire, StagiaireRequest req) {
        stagaire.setEcole(req.getEcole());
        stagaire.setNiveau(req.getNiveau());
        stagaire.setDateDebut(req.getDateDebut());
        stagaire.setDateFin(req.getDateFin());
    }
}
