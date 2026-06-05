package com.Nova_Tech_solution.Gestion_Xav_Design.mapper;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.FactureResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.LigneFactureResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Facture;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.LigneFacture;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Component
public class FactureMapper {

    public FactureResponse toResponse(Facture facture) {
        List<LigneFactureResponse> lignes = facture.getLignesFacture() != null
                ? facture.getLignesFacture().stream().map(this::toLigneResponse).collect(Collectors.toList())
                : Collections.emptyList();

        return FactureResponse.builder()
                .id(facture.getId())
                .numero(facture.getNumero())
                .date(facture.getDate())
                .statut(facture.getStatut())
                .montant(facture.getMontant())
                .modePaiement(facture.getModePaiement())
                .clientId(facture.getClient().getId())
                .clientNom(facture.getClient().getNom())
                .lignes(lignes)
                .build();
    }

    public LigneFactureResponse toLigneResponse(LigneFacture ligne) {
        return LigneFactureResponse.builder()
                .id(ligne.getId())
                .produitId(ligne.getProduit().getId())
                .produitType(ligne.getProduit().getType())
                .quantite(ligne.getQuantite())
                .prixUnitaire(ligne.getPrixUnitaire())
                .montant(ligne.getMontant())
                .build();
    }
}
