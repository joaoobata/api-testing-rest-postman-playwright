export const userCreatedSchema = {
  type: 'object',
  required: ['message', '_id'],
  properties: {
    message: { type: 'string', const: 'Cadastro realizado com sucesso' },
    _id: { type: 'string', minLength: 8 }
  },
  additionalProperties: false
};

export const loginSuccessSchema = {
  type: 'object',
  required: ['message', 'authorization'],
  properties: {
    message: { type: 'string', const: 'Login realizado com sucesso' },
    authorization: { type: 'string', pattern: '^Bearer\\s.+' }
  },
  additionalProperties: false
};

export const productSchema = {
  type: 'object',
  required: ['nome', 'preco', 'descricao', 'quantidade', '_id'],
  properties: {
    nome: { type: 'string', minLength: 1 },
    preco: { type: 'integer', minimum: 1 },
    descricao: { type: 'string' },
    quantidade: { type: 'integer', minimum: 0 },
    _id: { type: 'string', minLength: 8 },
    imagem: { type: 'string' }
  },
  additionalProperties: true
};

export const productListSchema = {
  type: 'object',
  required: ['quantidade', 'produtos'],
  properties: {
    quantidade: { type: 'integer', minimum: 0 },
    produtos: {
      type: 'array',
      items: productSchema
    }
  },
  additionalProperties: false
};
