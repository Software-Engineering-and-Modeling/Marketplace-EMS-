package com.ernandesventura.marketplace.dto;

import com.ernandesventura.marketplace.model.Notificacao;

import java.time.LocalDateTime;

// O que a API devolve. Não inclui o Usuario inteiro (email, senha...):
// o destinatário é sempre quem está logado, então nem precisa aparecer.
public record NotificacaoResponse(Long id, String mensagem, boolean lida, LocalDateTime dataCriacao) {

    public static NotificacaoResponse fromEntity(Notificacao notificacao) {
        return new NotificacaoResponse(
                notificacao.getId(),
                notificacao.getMensagem(),
                notificacao.isLida(),
                notificacao.getDataCriacao()
        );
    }
}
