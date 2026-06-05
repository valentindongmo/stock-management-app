package com.Nova_Tech_solution.Gestion_Xav_Design.service.impl;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.ProduitRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ProduitResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.exception.ResourceNotFoundException;
import com.Nova_Tech_solution.Gestion_Xav_Design.mapper.ProduitMapper;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Argence;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Categorie;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Fournisseur;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.MouvementStock;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.MouvementStock.TypeMouvement;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Produit;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.ArgenceRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.CategorieRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.FournisseurRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.MouvementStockRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.ProduitRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.ProduitService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class ProduitServiceImpl implements ProduitService {

    private final ProduitRepository produitRepository;
    private final CategorieRepository categorieRepository;
    private final FournisseurRepository fournisseurRepository;
    private final ArgenceRepository argenceRepository;
    private final MouvementStockRepository mouvementStockRepository;
    private final ProduitMapper produitMapper;

    @Override
    public List<ProduitResponse> findAll() {
        return produitRepository.findAll().stream()
                .map(produitMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public ProduitResponse findById(Long id) {
        Produit produit = produitRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Produit", "id", id));
        return produitMapper.toResponse(produit);
    }

    @Override
    public ProduitResponse create(ProduitRequest request) {
        Produit produit = buildProduitFromRequest(new Produit(), request);
        produit = produitRepository.save(produit);

        // Mouvement ENTREE automatique si stock initial > 0
        if (produit.getQuantiteStock() != null && produit.getQuantiteStock() > 0) {
            enregistrerMouvement(produit, TypeMouvement.ENTREE, produit.getQuantiteStock(),
                    "Entrée initiale en stock");
        }
        return produitMapper.toResponse(produit);
    }

    @Override
    public ProduitResponse update(Long id, ProduitRequest request) {
        Produit produit = produitRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Produit", "id", id));

        int ancienStock = produit.getQuantiteStock() != null ? produit.getQuantiteStock() : 0;
        buildProduitFromRequest(produit, request);
        produit = produitRepository.save(produit);

        int delta = produit.getQuantiteStock() - ancienStock;
        if (delta > 0) {
            enregistrerMouvement(produit, TypeMouvement.ENTREE, delta, "Réapprovisionnement stock");
        } else if (delta < 0) {
            enregistrerMouvement(produit, TypeMouvement.SORTIE, Math.abs(delta), "Ajustement stock");
        }
        return produitMapper.toResponse(produit);
    }

    @Override
    public void delete(Long id) {
        if (!produitRepository.existsById(id)) {
            throw new ResourceNotFoundException("Produit", "id", id);
        }
        produitRepository.deleteById(id);
    }

    @Override
    public List<ProduitResponse> findByCategorie(Long categorieId) {
        return produitRepository.findByCategorieId(categorieId).stream()
                .map(produitMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ProduitResponse> findByFournisseur(Long fournisseurId) {
        return produitRepository.findByFournisseurId(fournisseurId).stream()
                .map(produitMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ProduitResponse> findByAgence(Long agenceId) {
        return produitRepository.findByAgenceId(agenceId).stream()
                .map(produitMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ProduitResponse> findStockFaible(Integer seuil) {
        return produitRepository.findByQuantiteStockLessThanEqual(seuil).stream()
                .map(produitMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ProduitResponse> search(String type) {
        return produitRepository.findByTypeContainingIgnoreCase(type).stream()
                .map(produitMapper::toResponse)
                .collect(Collectors.toList());
    }

    private void enregistrerMouvement(Produit produit, TypeMouvement type, int quantite, String motif) {
        mouvementStockRepository.save(MouvementStock.builder()
                .type(type)
                .quantite(quantite)
                .motif(motif)
                .produit(produit)
                .build());
    }

    private Produit buildProduitFromRequest(Produit produit, ProduitRequest req) {
        produit.setType(req.getType());
        produit.setFormat(req.getFormat());
        produit.setGrammage(req.getGrammage());
        produit.setPrixUnitaire(req.getPrixUnitaire());
        produit.setQuantiteStock(req.getQuantiteStock());

        if (req.getCategorieId() != null) {
            Categorie categorie = categorieRepository.findById(req.getCategorieId())
                    .orElseThrow(() -> new ResourceNotFoundException("Catégorie", "id", req.getCategorieId()));
            produit.setCategorie(categorie);
        }
        if (req.getFournisseurId() != null) {
            Fournisseur fournisseur = fournisseurRepository.findById(req.getFournisseurId())
                    .orElseThrow(() -> new ResourceNotFoundException("Fournisseur", "id", req.getFournisseurId()));
            produit.setFournisseur(fournisseur);
        }
        if (req.getAgenceId() != null) {
            Argence agence = argenceRepository.findById(req.getAgenceId())
                    .orElseThrow(() -> new ResourceNotFoundException("Agence", "id", req.getAgenceId()));
            produit.setAgence(agence);
        }
        return produit;
    }
}
