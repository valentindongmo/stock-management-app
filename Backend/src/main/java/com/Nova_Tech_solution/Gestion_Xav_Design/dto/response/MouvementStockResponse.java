package com.Nova_Tech_solution.Gestion_Xav_Design.dto.response;

import com.Nova_Tech_solution.Gestion_Xav_Design.model.MouvementStock.TypeMouvement;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class MouvementStockResponse {
    private Long id;
    private TypeMouvement type;
    private Integer quantite;
    private LocalDateTime date;
    private String motif;
    private Long produitId;
    private String produitType;
}
