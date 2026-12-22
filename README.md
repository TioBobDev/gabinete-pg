# Gabinete PG

Sistema do Gabinete do Procurador-Geral do Estado de Mato Grosso (PGE-MT) para acompanhar as metas das Subprocuradorias, a agenda, as reuniões do Colégio de Procuradores, os informes e as determinações.

Feito em **Laravel 13** com **MySQL**, rodando em Apache e PHP 8.4.

## Módulos

| Módulo | O que faz | Onde está no código |
|---|---|---|
| **Painel do PG** | Visão geral: o que decidir, o que saber, o que exige atenção, agenda do dia | `public/js/gabinete.js` (função `painel`) |
| **Metas (Quadro)** | Metas das Subs por etapa, andamentos, validação pelo gabinete | `app/Models/Objetivo.php`, `Andamento.php`, `app/Policies/ObjetivoPolicy.php` |
| **Agenda** | Agenda do PG e de cada Sub, prazos das metas, Colégio e Google Agenda | `app/Models/Evento.php`, `app/Policies/EventoPolicy.php` |
| **Google Agenda** | Lê a agenda do Google pelo endereço secreto iCal | `app/Services/AgendaIcs.php`, `app/Http/Controllers/Api/GoogleAgendaController.php` |
| **Pedido de reunião** | A Sub pede reunião ao PG; confirmada, entra nas duas agendas | `app/Models/PedidoReuniao.php`, `app/Http/Controllers/Api/PedidoReuniaoController.php` |
| **Obsidian** | Vincula o cofre do Obsidian do computador, abre notas e cria notas novas | `public/js/gabinete.js` (função `obsidian`) |
| **Ferramentas PDF** | Juntar, dividir, extrair, remover, organizar, girar, comprimir, converter (imagem ↔ PDF, PDF → texto), numerar, marca d’água, proteger e desbloquear. Tudo roda no navegador; os arquivos não vão ao servidor | `public/js/pdf-ferramentas.js`, bibliotecas em `public/vendor/pdf/` |
| **Histórico** | Metas cumpridas, tempo na Sub e comparativo das Subs | `public/js/gabinete.js` (função `historico`) |
| **Resoluções e Enunciados** | Botão no Colégio: Resoluções do CPPGE, Enunciados (EJAJ e EJCA) e Orientações, lidos da planilha oficial do Google, com busca e filtros | `app/Http/Controllers/Api/NormasColegioController.php`, `public/js/normas-colegio.js` |
| **Contratos** | Contratos com objeto, empresa, valor, vigência (aviso de vencimento em 90 e 30 dias), aditivos, gestor e fiscal. O Gabinete cadastra; a Sub consulta os seus | `app/Models/Contrato.php`, `app/Http/Controllers/Api/ContratoController.php`, `public/js/gabinete.js` (função `contratos`) |
| **Pareceres do SPA** (dentro de Contratos) | Busca no SPA os pareceres de procurador e as homologações da Sub (Consultivo, Processo Administrativo e SGAC) pela extensão `extensao-spa`, que usa o SPA logado no Chrome de quem usa o Gabinete. Cada parecer se liga sozinho ao contrato pelo nº do processo, ou à mão | `extensao-spa/`, `public/js/spa-pareceres.js`, `app/Models/ParecerSpa.php`, `public/js/gabinete.js` (função `spaV`) |
| **Colégio de Procuradores** | Reuniões ordinárias, pauta e relatoria | `app/Models/Reuniao.php`, `ItemPauta.php` |
| **Informes e determinações** | Acontecimentos e pedidos de decisão das Subs; determinações do gabinete | `app/Models/Informe.php`, `Determinacao.php` |
| **Usuários** | Perfis Gabinete e Subprocuradoria, senha com bcrypt | `app/Http/Controllers/Api/UsuarioController.php` |

As telas ficam em `resources/views/gabinete.blade.php`, `public/js/gabinete.js` e `public/css/gabinete.css`. A comunicação com o servidor fica em `public/js/api.js` e nas rotas de `routes/web.php`.

## Permissões

- **Gabinete:** vê e altera tudo.
- **Subprocuradoria:** vê e altera só o que é da própria unidade. As regras ficam em `app/Policies` e valem no servidor.

## Instalação

1. Copie o projeto e rode `composer install`.
2. Copie `.env.example` para `.env`, ajuste o banco e rode `php artisan key:generate`.
3. Rode `php artisan migrate --seed`.
4. Crie o primeiro usuário do Gabinete com `php artisan gabinete:usuario <login>`.

A pasta `instalacao/` tem o roteiro que instala Apache, PHP e MySQL no Windows e os atalhos `.bat` para atualizar o banco e criar ou apagar os dados de exemplo.

## Atualização

Depois de copiar uma versão nova, rode `instalacao/ATUALIZAR-BANCO.bat` (ou `php artisan migrate --force`) e recarregue o navegador com Ctrl+F5.

## Dados de exemplo

- `php artisan gabinete:exemplos-historico` cria metas cumpridas de exemplo.
- `php artisan gabinete:exemplos-historico --remover` apaga essas metas.

## Testes

```
php artisan test
```


