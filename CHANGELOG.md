# Changelog

Todas as mudanças relevantes do front do Jumper Guard ficam registradas aqui.
O projeto segue o [Versionamento Semântico](https://semver.org/lang/pt-BR/):
correção sobe o último número, funcionalidade nova sobe o do meio e mudança que quebra compatibilidade sobe o primeiro.

## [1.0.0] - 2026-12-18

Primeira versão publicada.

### Adicionado
- Login com a API, sessão mantida entre recargas, sair e sair em todas as abas.
- Cadastro com validação de senha e CPF.
- Home com saldo, opção de ocultar o saldo (lembrada entre recargas) e dados reais da conta.
- Depósito.
- Pix com análise de risco: baixo risco segue para confirmação; alto risco entra na Pausa Preventiva.
- Central de Segurança para aprovar ou cancelar Pix em verificação, com o status do Pix atualizado depois da decisão.
- Modo e horário de proteção integrados com a API.
- Extrato e histórico de segurança.
- Assistente virtual com conversas separadas por cliente e perguntas sugeridas visíveis durante a conversa.
- Aviso enquanto a API do servidor está acordando.
- Tratamento de erros: sessão expirada (401) e páginas de erro.
- CI com checagem de tipos, lint e build a cada PR e push.

### Problemas conhecidos
- O isolamento dos dados entre clientes depende do backend, que hoje confia no ID enviado pelo front. Correção prevista no backend.
