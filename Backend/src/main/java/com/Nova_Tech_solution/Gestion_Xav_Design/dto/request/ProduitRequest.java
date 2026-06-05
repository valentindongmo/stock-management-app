package com.Nova_Tech_solution.Gestion_Xav_Design.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class ProduitRequest {
    @NotBlank private String type;
    private String format;
    private String grammage;
    @NotNull @Positive private BigDecimal prixUnitaire;
    @NotNull private Integer quantiteStock;
    private Long categorieId;
    private Long fournisseurId;
    private Long agenceId;
}
