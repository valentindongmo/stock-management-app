package com.Nova_Tech_solution.Gestion_Xav_Design.controller;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ApiResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.RoleResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.RoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/roles")
@RequiredArgsConstructor
public class RoleController {

    private final RoleRepository roleRepository;

    @GetMapping
    public ResponseEntity<ApiResponse<List<RoleResponse>>> findAll() {
        List<RoleResponse> roles = roleRepository.findAll().stream()
                .map(r -> RoleResponse.builder().id(r.getId()).nom(r.getNom()).build())
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(roles, "Rôles récupérés"));
    }
}
