package com.Nova_Tech_solution.Gestion_Xav_Design.service.impl;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.CategorieRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.CategorieResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.exception.ResourceNotFoundException;
import com.Nova_Tech_solution.Gestion_Xav_Design.mapper.CategorieMapper;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Categorie;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.CategorieRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.CategorieService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CategorieServiceImpl implements CategorieService {

    private final CategorieRepository categorieRepository;
    private final CategorieMapper categorieMapper;

    @Override
    public List<CategorieResponse> findAll() {
        return categorieRepository.findAll().stream()
                .map(categorieMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public CategorieResponse findById(Long id) {
        Categorie categorie = categorieRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Catégorie", "id", id));
        return categorieMapper.toResponse(categorie);
    }

    @Override
    public CategorieResponse create(CategorieRequest request) {
        if (categorieRepository.existsByLibelle(request.getLibelle())) {
            throw new IllegalArgumentException("Une catégorie avec ce libellé existe déjà");
        }
        Categorie categorie = categorieMapper.toEntity(request);
        return categorieMapper.toResponse(categorieRepository.save(categorie));
    }

    @Override
    public CategorieResponse update(Long id, CategorieRequest request) {
        Categorie categorie = categorieRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Catégorie", "id", id));
        categorieMapper.updateEntity(categorie, request);
        return categorieMapper.toResponse(categorieRepository.save(categorie));
    }

    @Override
    public void delete(Long id) {
        if (!categorieRepository.existsById(id)) {
            throw new ResourceNotFoundException("Catégorie", "id", id);
        }
        categorieRepository.deleteById(id);
    }
}
