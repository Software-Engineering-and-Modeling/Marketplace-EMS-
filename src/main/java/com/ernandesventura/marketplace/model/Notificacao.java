package com.ernandesventura.marketplace.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

// Aviso automático para um usuário (ex.: "Pedido #1 confirmado").
// Vira a tabela "notificacoes" no PostgreSQL (ddl-auto=update cria sozinho).
@Entity
@Table(name = "notificacoes")
public class Notificacao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Muitas notificações → 1 usuário (mesmo padrão de Pedido.comprador)
    @ManyToOne
    @JoinColumn(name = "destinatario_id", nullable = false)
    private Usuario destinatario;

    @Column(nullable = false)
    private String mensagem;

    // Toda notificação nasce como não lida
    @Column(nullable = false)
    private boolean lida = false;

    @Column(nullable = false)
    private LocalDateTime dataCriacao;

    // Construtor vazio: exigido pelo JPA para montar o objeto ao ler do banco
    public Notificacao() {
    }

    // Construtor usado pelo sistema: a data é preenchida aqui, nunca pelo cliente
    public Notificacao(Usuario destinatario, String mensagem) {
        this.destinatario = destinatario;
        this.mensagem = mensagem;
        this.dataCriacao = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public Usuario getDestinatario() {
        return destinatario;
    }

    public String getMensagem() {
        return mensagem;
    }

    public boolean isLida() {
        return lida;
    }

    public LocalDateTime getDataCriacao() {
        return dataCriacao;
    }

    // Único setter: a única coisa que muda depois de criada é "lida".
    // Sem setMensagem/setDestinatario, ninguém altera o aviso já enviado (encapsulamento).
    public void marcarComoLida() {
        this.lida = true;
    }
}
