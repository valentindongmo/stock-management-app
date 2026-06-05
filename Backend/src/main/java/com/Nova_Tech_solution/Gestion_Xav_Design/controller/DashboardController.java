package com.Nova_Tech_solution.Gestion_Xav_Design.controller;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ApiResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.DashboardStatsResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> getStats() {
        return ResponseEntity.ok(ApiResponse.success(dashboardService.getStats(), "Statistiques récupérées"));
    }
}
