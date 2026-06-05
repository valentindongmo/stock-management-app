package com.Nova_Tech_solution.Gestion_Xav_Design.mapper;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.TacheRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.TacheResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Tache;
import org.springframework.stereotype.Component;

@Component
public class TacheMapper {

    public TacheResponse toResponse(Tache tache) {
        return TacheResponse.builder()
                .id(tache.getId())
                .libelle(tache.getLibelle())
                .description(tache.getDescription())
                .dateDebut(tache.getDateDebut())
                .dateFin(tache.getDateFin())
                .progression(tache.getProgression())
                .utilisateurId(tache.getUtilisateur().getId())
                .utilisateurNom(tache.getUtilisateur().getNom() + " " + tache.getUtilisateur().getPrenom())
                .build();
    }

    public Tache toEntity(TacheRequest req) {
        return Tache.builder()
                .libelle(req.getLibelle())
                .description(req.getDescription())
                .dateDebut(req.getDateDebut())
                .dateFin(req.getDateFin())
                .progression(req.getProgression() != null ? req.getProgression() : 0)
                .build();
    }

    public void updateEntity(Tache tache, TacheRequest req) {
        tache.setLibelle(req.getLibelle());
        tache.setDescription(req.getDescription());
        tache.setDateDebut(req.getDateDebut());
        tache.setDateFin(req.getDateFin());
        if (req.getProgression() != null) {
            tache.setProgression(req.getProgression());
        }
    }
}
