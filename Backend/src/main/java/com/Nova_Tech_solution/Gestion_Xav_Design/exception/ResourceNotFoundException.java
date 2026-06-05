package com.Nova_Tech_solution.Gestion_Xav_Design.exception;

public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }
    public ResourceNotFoundException(String resource, Long id) {
        super(resource + " introuvable avec l'ID : " + id);
    }
    public ResourceNotFoundException(String resource, String field, Object value) {
        super(resource + " introuvable avec " + field + " : " + value);
    }
}
