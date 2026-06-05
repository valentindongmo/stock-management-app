package com.Nova_Tech_solution.Gestion_Xav_Design.mapper;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.CategorieRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.CategorieResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Categorie;
import org.springframework.stereotype.Component;

@Component
public class CategorieMapper {

    public Categorie toEntity(CategorieRequest req) {
        return Categorie.builder()
                .libelle(req.getLibelle())
                .description(req.getDescription())
                .build();
    }

    public CategorieResponse toResponse(Categorie categorie) {
        return CategorieResponse.builder()
                .id(categorie.getId())
                .libelle(categorie.getLibelle())
                .description(categorie.getDescription())
                .build();
    }

    public void updateEntity(Categorie categorie, CategorieRequest req) {
        categorie.setLibelle(req.getLibelle());
        categorie.setDescription(req.getDescription());
    }
}
