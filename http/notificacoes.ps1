# ============================================================
# TESTE DE NOTIFICACOES PELO TERMINAL (PowerShell, Windows)
# Pre-requisito: banco e API rodando (docker compose up -d  +  .\mvnw.cmd spring-boot:run)
# Como rodar, na pasta do projeto:
#   powershell -ExecutionPolicy Bypass -File http\notificacoes.ps1
# Cada rodada cria usuarios com email novo, entao pode repetir a vontade.
# ============================================================

$api = "http://localhost:8080"
$sufixo = Get-Date -Format "HHmmss"   # deixa o email unico a cada execucao

# Funcao auxiliar: faz a requisicao e mostra status + corpo, mesmo quando da erro (4xx)
function Chamar($titulo, $metodo, $rota, $corpo = $null, $token = $null) {
    Write-Host "`n### $titulo" -ForegroundColor Cyan
    $headers = @{}
    if ($token) { $headers["Authorization"] = "Bearer $token" }
    $json = $null
    if ($corpo) { $json = $corpo | ConvertTo-Json -Depth 5 }
    try {
        $resposta = Invoke-RestMethod -Method $metodo -Uri "$api$rota" -Headers $headers `
            -ContentType "application/json; charset=utf-8" -Body $json
        Write-Host "OK" -ForegroundColor Green
        $resposta | ConvertTo-Json -Depth 5 | Write-Host
        return $resposta
    } catch {
        $status = [int]$_.Exception.Response.StatusCode
        Write-Host "HTTP $status" -ForegroundColor Yellow
        Write-Host $_.ErrorDetails.Message
        return $null
    }
}

# --- 1. Cadastro e login (rotas que ja existiam) ---
$emailVendedor  = "vendedor$sufixo@teste.com"
$emailComprador = "comprador$sufixo@teste.com"
Chamar "1. Cadastrar vendedor"  POST "/usuarios" @{ nome = "Vendedor Teste";  email = $emailVendedor;  senha = "senha123" } | Out-Null
Chamar "2. Cadastrar comprador" POST "/usuarios" @{ nome = "Comprador Teste"; email = $emailComprador; senha = "senha123" } | Out-Null

$tokenVendedor  = (Chamar "3. Login do vendedor"  POST "/auth/login" @{ email = $emailVendedor;  senha = "senha123" }).token
$tokenComprador = (Chamar "4. Login do comprador" POST "/auth/login" @{ email = $emailComprador; senha = "senha123" }).token

# --- 2. Validacao do login (UC011, fluxo 2a) - esperado 400 ---
Chamar "5. Login sem email e sem senha - esperado 400" POST "/auth/login" @{ email = ""; senha = "" } | Out-Null
Chamar "6. Login com email mal formatado - esperado 400" POST "/auth/login" @{ email = "naoeumemail"; senha = "senha123" } | Out-Null
Chamar "7. Login com senha errada - esperado 401" POST "/auth/login" @{ email = $emailComprador; senha = "errada" } | Out-Null

# --- 3. Pedido gera as notificacoes ---
$teclado = Chamar "8. Vendedor cria Teclado" POST "/produtos" @{ nome = "Teclado"; descricao = "Teclado mecanico"; preco = 150.00; quantidadeEstoque = 10 } $tokenVendedor
Chamar "9. Comprador faz pedido de 2 Teclados - esperado 201, total 300" POST "/pedidos" @{ itens = @(@{ produtoId = $teclado.id; quantidade = 2 }) } $tokenComprador | Out-Null

# --- 4. Rotas novas de notificacao ---
$doComprador = Chamar "10. Notificacoes do comprador - esperado 'Pedido #N confirmado', lida=false" GET "/notificacoes" $null $tokenComprador
Chamar "11. Notificacoes do vendedor - esperado 'Voce vendeu 2x Teclado'" GET "/notificacoes" $null $tokenVendedor | Out-Null
Chamar "12. Sem token - esperado 401" GET "/notificacoes" | Out-Null

$idNotificacao = @($doComprador)[0].id
Chamar "13. Comprador marca a dele como lida - esperado lida=true" PATCH "/notificacoes/$idNotificacao/lida" $null $tokenComprador | Out-Null
Chamar "14. Vendedor tenta marcar a do comprador - esperado 404" PATCH "/notificacoes/$idNotificacao/lida" $null $tokenVendedor | Out-Null
