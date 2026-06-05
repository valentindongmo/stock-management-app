package com.Nova_Tech_solution.Gestion_Xav_Design.dto.response;

import lombok.Builder;
import lombok.Data;

@Data @Builder
public class DepartementResponse {
    private Long   id;
    private String nom;
    private String description;
    private long   nbStagiaires;
}
