package com.Nova_Tech_solution.Gestion_Xav_Design.service;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.ClientRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ClientResponse;

import java.util.List;

public interface ClientService {
    List<ClientResponse> findAll();
    ClientResponse findById(Long id);
    ClientResponse create(ClientRequest request);
    ClientResponse update(Long id, ClientRequest request);
    void delete(Long id);
    List<ClientResponse> search(String nom);
    List<ClientResponse> findByUtilisateur(Long utilisateurId);
}
