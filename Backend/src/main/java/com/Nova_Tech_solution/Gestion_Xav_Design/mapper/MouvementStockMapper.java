package com.Nova_Tech_solution.Gestion_Xav_Design.mapper;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.MouvementStockResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.MouvementStock;
import org.springframework.stereotype.Component;

@Component
public class MouvementStockMapper {

    public MouvementStockResponse toResponse(MouvementStock mouvement) {
        return MouvementStockResponse.builder()
                .id(mouvement.getId())
                .type(mouvement.getType())
                .quantite(mouvement.getQuantite())
                .date(mouvement.getDate())
                .motif(mouvement.getMotif())
                .produitId(mouvement.getProduit().getId())
                .produitType(mouvement.getProduit().getType())
                .build();
    }
}
