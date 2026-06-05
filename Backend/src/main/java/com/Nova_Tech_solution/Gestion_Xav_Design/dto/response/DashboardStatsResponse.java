package com.Nova_Tech_solution.Gestion_Xav_Design.dto.response;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data @Builder
public class DashboardStatsResponse {
    private Long totalProduits;
    private Long totalClients;
    private Long totalFournisseurs;
    private BigDecimal chiffreAffaires;
    private Long facturesEnAttente;
    private Long stockFaible;
    private Long totalTaches;
    private Long totalStagaires;
    private List<Map<String, Object>> mouvementsMensuels;
    private List<Map<String, Object>> topProduits;
    private List<Map<String, Object>> facturesRecentes;
}
