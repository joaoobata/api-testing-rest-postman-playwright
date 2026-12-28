import { test, expect } from '@playwright/test';
import Ajv from 'ajv';
import {
  userCreatedSchema,
  loginSuccessSchema,
  productSchema,
  productListSchema
} from '../schemas/serverest.schemas';

const ajv = new Ajv({ allErrors: true });

test.describe.serial('API REST ServeRest — Contratos JSON Schema, JWT, CRUD & Edge Cases', () => {
  const uniqueId = `${Date.now()}_${Math.floor(Math.random() * 10000)}`;
  const adminEmail = `qa.obata.${uniqueId}@teste.com`;
  const adminPassword = 'QaPassword@2026';

  let userId = '';
  let authToken = '';
  let productId = '';

  test('1. POST /usuarios — deve cadastrar usuário administrador e validar contrato (201)', async ({ request }) => {
    const start = Date.now();
    const res = await request.post('/usuarios', {
      data: {
        nome: 'João Obata QA',
        email: adminEmail,
        password: adminPassword,
        administrador: 'true'
      }
    });
    const duration = Date.now() - start;

    expect(res.status()).toBe(201);
    expect(duration).toBeLessThan(3000);

    const body = await res.json();
    const validate = ajv.compile(userCreatedSchema);
    expect(validate(body), JSON.stringify(validate.errors)).toBe(true);

    userId = body._id;
  });

  test('2. POST /usuarios — deve impedir e-mail duplicado (400 Bad Request)', async ({ request }) => {
    const res = await request.post('/usuarios', {
      data: {
        nome: 'Usuário Duplicado',
        email: adminEmail,
        password: adminPassword,
        administrador: 'true'
      }
    });

    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(body.message).toBe('Este email já está sendo usado');
  });

  test('3. POST /login — deve rejeitar senha inválida (401 Unauthorized)', async ({ request }) => {
    const res = await request.post('/login', {
      data: {
        email: adminEmail,
        password: 'SenhaIncorreta123'
      }
    });

    expect(res.status()).toBe(401);
    const body = await res.json();
    expect(body.message).toBe('Email e/ou senha inválidos');
  });

  test('4. POST /login — deve autenticar e retornar Bearer JWT válido (200 OK)', async ({ request }) => {
    const res = await request.post('/login', {
      data: {
        email: adminEmail,
        password: adminPassword
      }
    });

    expect(res.status()).toBe(200);
    const body = await res.json();
    const validate = ajv.compile(loginSuccessSchema);
    expect(validate(body), JSON.stringify(validate.errors)).toBe(true);

    authToken = body.authorization;
  });

  test('5. POST /produtos — deve bloquear criação sem token Authorization (401)', async ({ request }) => {
    const res = await request.post('/produtos', {
      data: {
        nome: `Produto Sem Auth ${uniqueId}`,
        preco: 150,
        descricao: 'Tentativa sem token JWT',
        quantidade: 5
      }
    });

    expect(res.status()).toBe(401);
    const body = await res.json();
    expect(body.message).toContain('Token de acesso ausente');
  });

  test('6. POST /produtos — deve rejeitar payload com preço negativo (400 Edge Case)', async ({ request }) => {
    const res = await request.post('/produtos', {
      headers: { Authorization: authToken },
      data: {
        nome: `Produto Preço Negativo ${uniqueId}`,
        preco: -50,
        descricao: 'Edge case de validação numérica',
        quantidade: 10
      }
    });

    expect(res.status()).toBe(400);
  });

  test('7. CRUD Completo /produtos — POST -> GET -> PUT -> DELETE com validação de schema', async ({ request }) => {
    // CREATE
    const createRes = await request.post('/produtos', {
      headers: { Authorization: authToken },
      data: {
        nome: `Teclado Mecânico QA ${uniqueId}`,
        preco: 450,
        descricao: 'Produto criado pela suíte automatizada de API',
        quantidade: 15
      }
    });
    expect(createRes.status()).toBe(201);
    const created = await createRes.json();
    productId = created._id;

    // READ BY ID + JSON Schema Validation
    const getRes = await request.get(`/produtos/${productId}`);
    expect(getRes.status()).toBe(200);
    const product = await getRes.json();
    const validateProduct = ajv.compile(productSchema);
    expect(validateProduct(product), JSON.stringify(validateProduct.errors)).toBe(true);

    // UPDATE (PUT)
    const putRes = await request.put(`/produtos/${productId}`, {
      headers: { Authorization: authToken },
      data: {
        nome: `Teclado Mecânico QA Pro ${uniqueId}`,
        preco: 520,
        descricao: 'Atualizado no teste de contrato PUT',
        quantidade: 20
      }
    });
    expect(putRes.status()).toBe(200);

    // LIST + Schema Validation
    const listRes = await request.get('/produtos');
    expect(listRes.status()).toBe(200);
    const listBody = await listRes.json();
    const validateList = ajv.compile(productListSchema);
    expect(validateList(listBody), JSON.stringify(validateList.errors)).toBe(true);

    // DELETE (Teardown do produto)
    const delRes = await request.delete(`/produtos/${productId}`, {
      headers: { Authorization: authToken }
    });
    expect(delRes.status()).toBe(200);
  });

  test('8. GET /produtos/:id — deve retornar 400/404 para ID inexistente', async ({ request }) => {
    const res = await request.get('/produtos/idInexistente9999');
    expect([400, 404]).toContain(res.status());
  });

  test.afterAll(async ({ request }) => {
    if (userId) {
      await request.delete(`/usuarios/${userId}`);
    }
  });
});
