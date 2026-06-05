package com.Nova_Tech_solution.Gestion_Xav_Design.mapper;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ProduitResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Produit;
import org.springframework.stereotype.Component;

@Component
public class ProduitMapper {

    public ProduitResponse toResponse(Produit produit) {
        return ProduitResponse.builder()
                .id(produit.getId())
                .type(produit.getType())
                .format(produit.getFormat())
                .grammage(produit.getGrammage())
                .prixUnitaire(produit.getPrixUnitaire())
                .quantiteStock(produit.getQuantiteStock())
                .categorieId(produit.getCategorie() != null ? produit.getCategorie().getId() : null)
                .categorieLibelle(produit.getCategorie() != null ? produit.getCategorie().getLibelle() : null)
                .fournisseurId(produit.getFournisseur() != null ? produit.getFournisseur().getId() : null)
                .fournisseurRaisonSociale(produit.getFournisseur() != null ? produit.getFournisseur().getRaisonSociale() : null)
                .agenceId(produit.getAgence() != null ? produit.getAgence().getId() : null)
                .agenceNom(produit.getAgence() != null ? produit.getAgence().getNom() : null)
                .build();
    }
}
