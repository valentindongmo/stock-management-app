package com.Nova_Tech_solution.Gestion_Xav_Design.repository;

import com.Nova_Tech_solution.Gestion_Xav_Design.model.Produit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProduitRepository extends JpaRepository<Produit, Long> {
    List<Produit> findByCategorieId(Long categorieId);
    List<Produit> findByFournisseurId(Long fournisseurId);
    List<Produit> findByAgenceId(Long agenceId);
    List<Produit> findByQuantiteStockLessThanEqual(Integer seuil);
    List<Produit> findByTypeContainingIgnoreCase(String type);

    @Query("SELECT COUNT(p) FROM Produit p WHERE p.quantiteStock <= 5")
    Long countStockFaible();
}
