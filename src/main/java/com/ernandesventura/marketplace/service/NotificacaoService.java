package com.ernandesventura.marketplace.service;

import com.ernandesventura.marketplace.dto.NotificacaoResponse;
import com.ernandesventura.marketplace.exception.RecursoNaoEncontradoException;
import com.ernandesventura.marketplace.model.Notificacao;
import com.ernandesventura.marketplace.model.Usuario;
import com.ernandesventura.marketplace.repository.NotificacaoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class NotificacaoService {

    private final NotificacaoRepository notificacaoRepository;

    public NotificacaoService(NotificacaoRepository notificacaoRepository) {
        this.notificacaoRepository = notificacaoRepository;
    }

    // Chamado por outros services (ex.: PedidoService), não por uma rota.
    // Não existe POST /notificacoes: só o sistema cria avisos.
    public void notificar(Usuario destinatario, String mensagem) {
        notificacaoRepository.save(new Notificacao(destinatario, mensagem));
    }

    @Transactional(readOnly = true)
    public List<NotificacaoResponse> listarDoUsuario(Long usuarioLogadoId) {
        List<Notificacao> notificacoes =
                notificacaoRepository.findByDestinatarioIdOrderByDataCriacaoDesc(usuarioLogadoId);

        List<NotificacaoResponse> resposta = new ArrayList<>();
        for (Notificacao notificacao : notificacoes) {
            resposta.add(NotificacaoResponse.fromEntity(notificacao));
        }
        return resposta;
    }

    @Transactional
    public NotificacaoResponse marcarComoLida(Long id, Long usuarioLogadoId) {
        // Busca pelo id E pelo dono. Notificação de outra pessoa responde 404,
        // igual a uma que não existe: assim ninguém descobre ids de avisos alheios.
        Notificacao notificacao = notificacaoRepository.findByIdAndDestinatarioId(id, usuarioLogadoId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Notificação não encontrada: " + id));

        notificacao.marcarComoLida();
        // Sem save(): dentro de @Transactional, o JPA percebe a mudança e faz o UPDATE sozinho
        return NotificacaoResponse.fromEntity(notificacao);
    }
}
