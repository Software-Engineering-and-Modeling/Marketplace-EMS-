package com.ernandesventura.marketplace.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

// UC011, fluxo alternativo 2a: campos obrigatórios e formato do e-mail.
// As anotações só valem quando o controller usa @Valid no @RequestBody.
public record LoginRequest(
        @NotBlank(message = "Informe o email")
        @Email(message = "Email em formato inválido")
        String email,

        @NotBlank(message = "Informe a senha")
        String senha) {
}
