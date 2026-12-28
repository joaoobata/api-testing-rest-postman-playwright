# API REST Testing Suite — Postman, Newman, Playwright API & JSON Schema

Projeto prático de **Testes Automatizados de API REST** cobrindo autenticação JWT (`Bearer`), validação rigorosa de **Contratos (JSON Schema via AJV)**, ciclo completo de **CRUD**, testes negativos (`400`, `401`, `404`), validação de SLA de tempo de resposta e limpeza automática de massa de dados (teardown), executável tanto via **Playwright API** quanto via **Postman / Newman CLI**.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-João%20Obata-0A66C2?style=flat&logo=linkedin)](https://www.linkedin.com/in/joao-obata/)
[![Portfólio Principal](https://img.shields.io/badge/Portfólio-QA%20Hub-181717?style=flat&logo=github)](https://github.com/joaoobata/qa-portfolio)

---

## Estrutura do Projeto

```text
api-testing-rest-postman-playwright/
├── postman/
│   ├── ServeRest-API-Suite.postman_collection.json   # Collection Postman v2.1 com scripts pré/pós-requisição
│   └── ServeRest-Prod.postman_environment.json       # Variáveis de ambiente encadeadas
├── schemas/
│   └── serverest.schemas.ts                          # Contratos JSON Schema (AJV) para usuário, login e produto
├── tests/
│   └── serverest-contract-and-crud.spec.ts           # Suíte Playwright API (8 cenários + teardown automático)
├── playwright.config.ts
└── package.json
```

---

## O que esta suíte valida

- **Validação de Contratos (JSON Schema / AJV):** garante tipagem, campos obrigatórios, ausência de propriedades inesperadas (`additionalProperties: false`) e formato de token `Bearer`.
- **Segurança & Autenticação:** bloqueio de criação de produto sem token (`401 Unauthorized`) e rejeição de credenciais incorretas (`401`).
- **Regras de Negócio & Edge Cases:** bloqueio de e-mail duplicado (`400 Bad Request`), rejeição de preço negativo (`400`), consulta de ID inexistente (`400/404`).
- **Ciclo CRUD Completo com Teardown:** `POST` → `GET` → `PUT` → `GET (lista)` → `DELETE` de produto e exclusão do usuário de teste no `afterAll`.

---

## Como Executar

```bash
npm install

# Rodar testes de API + validação de contratos com Playwright
npm run test:playwright

# Rodar a Collection Postman via linha de comando com Newman
npm run test:newman

# Visualizar relatório HTML do Playwright
npm run report
```
