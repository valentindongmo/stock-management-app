package com.Nova_Tech_solution.Gestion_Xav_Design.repository;

import com.Nova_Tech_solution.Gestion_Xav_Design.model.LigneFacture;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface LigneFactureRepository extends JpaRepository<LigneFacture, Long> {

    List<LigneFacture> findByFactureId(Long factureId);
    List<LigneFacture> findByProduitId(Long produitId);

    // date | nb_produits | nb_factures | montant_total
    @Query(value = """
            SELECT f.date,
                   COALESCE(SUM(lf.quantite), 0)       AS nb_produits,
                   COUNT(DISTINCT f.id)                AS nb_factures,
                   COALESCE(SUM(lf.montant), 0)        AS montant_total
            FROM lignes_facture lf
            JOIN factures f ON lf.facture_id = f.id
            WHERE f.statut = 'PAYEE'
            GROUP BY f.date
            ORDER BY f.date DESC
            """, nativeQuery = true)
    List<Object[]> statsVentesParJour();

    // date | nb_produits | nb_factures | montant_total  (filtre période)
    @Query(value = """
            SELECT f.date,
                   COALESCE(SUM(lf.quantite), 0)       AS nb_produits,
                   COUNT(DISTINCT f.id)                AS nb_factures,
                   COALESCE(SUM(lf.montant), 0)        AS montant_total
            FROM lignes_facture lf
            JOIN factures f ON lf.facture_id = f.id
            WHERE f.statut = 'PAYEE'
              AND f.date BETWEEN :debut AND :fin
            GROUP BY f.date
            ORDER BY f.date DESC
            """, nativeQuery = true)
    List<Object[]> statsVentesParJourPeriode(@Param("debut") LocalDate debut, @Param("fin") LocalDate fin);

    // annee | semaine | debut_semaine | nb_produits | montant_total
    @Query(value = """
            SELECT EXTRACT(YEAR FROM f.date)::integer     AS annee,
                   EXTRACT(WEEK FROM f.date)::integer     AS semaine,
                   DATE_TRUNC('week', f.date)::date       AS debut_semaine,
                   COALESCE(SUM(lf.quantite), 0)         AS nb_produits,
                   COALESCE(SUM(lf.montant), 0)          AS montant_total
            FROM lignes_facture lf
            JOIN factures f ON lf.facture_id = f.id
            WHERE f.statut = 'PAYEE'
            GROUP BY EXTRACT(YEAR FROM f.date),
                     EXTRACT(WEEK FROM f.date),
                     DATE_TRUNC('week', f.date)
            ORDER BY annee DESC, semaine DESC
            """, nativeQuery = true)
    List<Object[]> statsVentesParSemaine();

    // annee | mois | nb_produits | montant_total
    @Query(value = """
            SELECT EXTRACT(YEAR  FROM f.date)::integer    AS annee,
                   EXTRACT(MONTH FROM f.date)::integer    AS mois,
                   COALESCE(SUM(lf.quantite), 0)         AS nb_produits,
                   COALESCE(SUM(lf.montant), 0)          AS montant_total
            FROM lignes_facture lf
            JOIN factures f ON lf.facture_id = f.id
            WHERE f.statut = 'PAYEE'
            GROUP BY EXTRACT(YEAR FROM f.date),
                     EXTRACT(MONTH FROM f.date)
            ORDER BY annee DESC, mois DESC
            """, nativeQuery = true)
    List<Object[]> statsVentesParMois();

    // annee | nb_produits | nb_factures | montant_total
    @Query(value = """
            SELECT EXTRACT(YEAR FROM f.date)::integer     AS annee,
                   COALESCE(SUM(lf.quantite), 0)         AS nb_produits,
                   COUNT(DISTINCT f.id)                  AS nb_factures,
                   COALESCE(SUM(lf.montant), 0)          AS montant_total
            FROM lignes_facture lf
            JOIN factures f ON lf.facture_id = f.id
            WHERE f.statut = 'PAYEE'
            GROUP BY EXTRACT(YEAR FROM f.date)
            ORDER BY annee DESC
            """, nativeQuery = true)
    List<Object[]> statsVentesParAnnee();
}
