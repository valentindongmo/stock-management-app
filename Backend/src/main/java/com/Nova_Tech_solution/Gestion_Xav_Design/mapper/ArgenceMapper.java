package com.Nova_Tech_solution.Gestion_Xav_Design.mapper;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.ArgenceRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ArgenceResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Argence;
import org.springframework.stereotype.Component;

@Component
public class ArgenceMapper {

    public Argence toEntity(ArgenceRequest req) {
        return Argence.builder()
                .nom(req.getNom())
                .adresse(req.getAdresse())
                .ville(req.getVille())
                .build();
    }

    public ArgenceResponse toResponse(Argence argence) {
        return ArgenceResponse.builder()
                .id(argence.getId())
                .nom(argence.getNom())
                .adresse(argence.getAdresse())
                .ville(argence.getVille())
                .build();
    }

    public void updateEntity(Argence argence, ArgenceRequest req) {
        argence.setNom(req.getNom());
        argence.setAdresse(req.getAdresse());
        argence.setVille(req.getVille());
    }
}
