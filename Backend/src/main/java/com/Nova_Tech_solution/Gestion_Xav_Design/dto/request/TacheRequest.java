package com.Nova_Tech_solution.Gestion_Xav_Design.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;

@Data
public class TacheRequest {
    @NotBlank private String libelle;
    private String description;
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private Integer progression;
    @NotNull private Long utilisateurId;
}
