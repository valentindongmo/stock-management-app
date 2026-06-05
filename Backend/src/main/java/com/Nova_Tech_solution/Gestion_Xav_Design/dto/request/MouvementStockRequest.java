package com.Nova_Tech_solution.Gestion_Xav_Design.dto.request;

import com.Nova_Tech_solution.Gestion_Xav_Design.model.MouvementStock.TypeMouvement;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class MouvementStockRequest {
    @NotNull private TypeMouvement type;
    @NotNull @Positive private Integer quantite;
    private String motif;
    @NotNull private Long produitId;
}
