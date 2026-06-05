package com.Nova_Tech_solution.Gestion_Xav_Design.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;

@Data
public class StagiaireRequest {
    @NotBlank private String ecole;
    @NotBlank private String niveau;
    @NotNull  private LocalDate dateDebut;
    @NotNull  private LocalDate dateFin;
    @NotNull  private Long roleId;
    private Long departementId;
}
