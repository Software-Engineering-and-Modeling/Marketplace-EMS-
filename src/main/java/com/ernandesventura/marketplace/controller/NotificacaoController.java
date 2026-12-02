package com.ernandesventura.marketplace.controller;

import com.ernandesventura.marketplace.dto.NotificacaoResponse;
import com.ernandesventura.marketplace.service.NotificacaoService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

// As duas rotas exigem token: o SecurityConfig já bloqueia tudo que não está
// na lista de permitAll, então nenhuma configuração nova foi necessária.
@RestController
@RequestMapping("/notificacoes")
public class NotificacaoController {

    private final NotificacaoService notificacaoService;

    public NotificacaoController(NotificacaoService notificacaoService) {
        this.notificacaoService = notificacaoService;
    }

    // GET /notificacoes → avisos do usuário logado, do mais novo para o mais antigo
    @GetMapping
    public ResponseEntity<List<NotificacaoResponse>> listarMinhas(@AuthenticationPrincipal Jwt jwt) {
        Long usuarioLogadoId = Long.valueOf(jwt.getSubject()); // id vem do token, não da URL
        return ResponseEntity.ok(notificacaoService.listarDoUsuario(usuarioLogadoId));
    }

    // PATCH /notificacoes/{id}/lida → marca um aviso como lido.
    // PATCH (e não PUT) porque muda só um campo, não o recurso inteiro.
    @PatchMapping("/{id}/lida")
    public ResponseEntity<NotificacaoResponse> marcarComoLida(@PathVariable Long id,
                                                              @AuthenticationPrincipal Jwt jwt) {
        Long usuarioLogadoId = Long.valueOf(jwt.getSubject());
        return ResponseEntity.ok(notificacaoService.marcarComoLida(id, usuarioLogadoId));
    }
}
