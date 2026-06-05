package com.Nova_Tech_solution.Gestion_Xav_Design.repository;

import com.Nova_Tech_solution.Gestion_Xav_Design.model.MouvementStock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface MouvementStockRepository extends JpaRepository<MouvementStock, Long> {
    List<MouvementStock> findByProduitId(Long produitId);
    List<MouvementStock> findByProduitIdOrderByDateDesc(Long produitId);
    List<MouvementStock> findByProduitIdAndDateBetween(Long produitId, LocalDateTime debut, LocalDateTime fin);
    List<MouvementStock> findByType(MouvementStock.TypeMouvement type);
    List<MouvementStock> findByDateBetween(LocalDateTime debut, LocalDateTime fin);
    boolean existsByMotifContaining(String motif);

    // Stats par produit : stock_initial, quantite_vendue, montant_ventes
    @Query(value = """
            SELECT
                p.id                                                                AS produit_id,
                p.type                                                              AS produit_type,
                p.format                                                            AS format,
                p.grammage                                                          AS grammage,
                p.prix_unitaire                                                     AS prix_unitaire,
                p.quantite_stock                                                    AS stock_actuel,
                COALESCE(SUM(CASE WHEN m.type='ENTREE' THEN m.quantite ELSE 0 END),0) AS stock_initial,
                COALESCE(SUM(CASE WHEN m.type='SORTIE' THEN m.quantite ELSE 0 END),0) AS quantite_vendue,
                COALESCE((SELECT SUM(lf.montant) FROM lignes_facture lf
                           JOIN factures f ON lf.facture_id = f.id
                           WHERE lf.produit_id = p.id AND f.statut = 'PAYEE'), 0)  AS montant_ventes
            FROM produits p
            LEFT JOIN mouvements_stock m ON m.produit_id = p.id
            GROUP BY p.id, p.type, p.format, p.grammage, p.prix_unitaire, p.quantite_stock
            ORDER BY p.type
            """, nativeQuery = true)
    List<Object[]> statsStockParProduit();

    @Query("SELECT COUNT(m) FROM MouvementStock m WHERE m.type = 'ENTREE' AND m.date >= :debut")
    Long countEntreesDepuis(LocalDateTime debut);

    @Query("SELECT COUNT(m) FROM MouvementStock m WHERE m.type = 'SORTIE' AND m.date >= :debut")
    Long countSortiesDepuis(LocalDateTime debut);
}
