package com.Nova_Tech_solution.Gestion_Xav_Design.mapper;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.FournisseurRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.FournisseurResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Fournisseur;
import org.springframework.stereotype.Component;

@Component
public class FournisseurMapper {

    public Fournisseur toEntity(FournisseurRequest req) {
        return Fournisseur.builder()
                .raisonSociale(req.getRaisonSociale())
                .contact(req.getContact())
                .adresse(req.getAdresse())
                .build();
    }

    public FournisseurResponse toResponse(Fournisseur fournisseur) {
        return FournisseurResponse.builder()
                .id(fournisseur.getId())
                .raisonSociale(fournisseur.getRaisonSociale())
                .contact(fournisseur.getContact())
                .adresse(fournisseur.getAdresse())
                .build();
    }

    public void updateEntity(Fournisseur fournisseur, FournisseurRequest req) {
        fournisseur.setRaisonSociale(req.getRaisonSociale());
        fournisseur.setContact(req.getContact());
        fournisseur.setAdresse(req.getAdresse());
    }
}
