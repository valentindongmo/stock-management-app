package com.Nova_Tech_solution.Gestion_Xav_Design.mapper;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.ClientRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ClientResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Client;
import org.springframework.stereotype.Component;

@Component
public class ClientMapper {

    public Client toEntity(ClientRequest req) {
        return Client.builder()
                .nom(req.getNom())
                .type(req.getType())
                .adresse(req.getAdresse())
                .tel(req.getTel())
                .email(req.getEmail())
                .build();
    }

    public ClientResponse toResponse(Client client) {
        return ClientResponse.builder()
                .id(client.getId())
                .nom(client.getNom())
                .type(client.getType())
                .adresse(client.getAdresse())
                .tel(client.getTel())
                .email(client.getEmail())
                .utilisateurId(client.getUtilisateur() != null ? client.getUtilisateur().getId() : null)
                .utilisateurNom(client.getUtilisateur() != null
                        ? client.getUtilisateur().getNom() + " " + client.getUtilisateur().getPrenom()
                        : null)
                .build();
    }

    public void updateEntity(Client client, ClientRequest req) {
        client.setNom(req.getNom());
        client.setType(req.getType());
        client.setAdresse(req.getAdresse());
        client.setTel(req.getTel());
        client.setEmail(req.getEmail());
    }
}
