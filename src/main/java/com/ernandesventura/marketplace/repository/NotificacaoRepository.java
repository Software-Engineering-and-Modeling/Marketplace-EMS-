package com.ernandesventura.marketplace.repository;

import com.ernandesventura.marketplace.model.Notificacao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

// Herda save, findById, findAll... de JpaRepository (slide 19, herança).
// O Spring gera o SQL a partir do NOME do método.
public interface NotificacaoRepository extends JpaRepository<Notificacao, Long> {

    // WHERE destinatario_id = ? ORDER BY data_criacao DESC  → mais nova primeiro
    List<Notificacao> findByDestinatarioIdOrderByDataCriacaoDesc(Long destinatarioId);

    // WHERE id = ? AND destinatario_id = ?  → só acha se a notificação for do usuário
    Optional<Notificacao> findByIdAndDestinatarioId(Long id, Long destinatarioId);
}
