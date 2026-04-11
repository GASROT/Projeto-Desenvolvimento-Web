# CoWorking Management Platform - API Backend

> Sistema de gerenciamento de espaço de coworking com autenticação, booking de recursos, gestão de memberships e faturamento.

## 📋 Índice

- [Visão Geral](#visão-geral)
- [Pré-requisitos](#pré-requisitos)
- [Instalação](#instalação)
- [Configuração](#configuração)
- [Iniciar Servidor](#iniciar-servidor)
- [Autenticação](#autenticação)
- [Documentação da API](#documentação-da-api)
- [Testes](#testes)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Tecnologias](#tecnologias)
- [Troubleshooting](#troubleshooting)

---

## 🎯 Visão Geral

API RESTful para gerenciamento de espaço de coworking com recursos como:

- ✅ Autenticação de usuários (JWT)
- ✅ Gerenciamento de planos de membership
- ✅ Reserva de recursos (mesas, salas)
- ✅ Sistema de faturamento e invoices
- ✅ Controle de acesso por roles (admin/member)
- ✅ Persistência em MongoDB Atlas

---

## 📦 Pré-requisitos

- **Node.js** v18+
- **npm** v9+
- **MongoDB Atlas** (cluster configurado)
- **Thunder Client** ou **Postman** (para testes)

---

## 🚀 Instalação

### 1️⃣ Clone o Repositório
```bash
cd backend
```

### 2️⃣ Instale as Dependências
```bash
npm install
```

### 3️⃣ Configure o Arquivo `.env`

Crie o arquivo `.env` na raiz do backend:

```env
# MongoDB Connection
DATABASE_URL="mongodb+srv://usuario:senha@cluster0.mtnov5a.mongodb.net/nome-do-banco?retryWrites=true&w=majority"

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# Server Configuration
PORT=5000
NODE_ENV=development

# Optional: Stripe/Payment Gateway
STRIPE_SECRET_KEY=your-stripe-secret-key
STRIPE_PUBLISHABLE_KEY=your-stripe-publishable-key
```

### 4️⃣ Configure o Prisma

```bash
# Gerar cliente Prisma
npx prisma generate

# Sincronizar schema com banco
npx prisma db push
```

---

## ⚙️ Configuração

### MongoDB Atlas

1. Acesse [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Login: `usuario / senha`
3. Verifique a connection string no `.env`

### JWT Secret

Para produção, gere uma chave segura:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## ▶️ Iniciar Servidor

### Desenvolvimento (com nodemon)
```bash
npm run dev
```

### Produção
```bash
npm start
```

### Saída Esperada
```
Server running on port 5000
```

Verifique health check:
```bash
curl http://localhost:5000/health
```

---

## 🔐 Autenticação

### JWT Token

Todos os endpoints protegidos requerem um header:
```
Authorization: Bearer <token>
```

### Obter Token

**POST** `/api/auth/register` ou `/api/auth/login`

Resposta:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { "id": "...", "email": "...", "role": "member" }
}
```

### Roles de Acesso

| Role | Permissões |
|------|-----------|
| **admin** | Criar/Editar/Deletar memberships, recursos, invoices |
| **member** | Fazer bookings, ver resources, gerenciar próprio perfil |

### Criar Admin

```bash
node create-admin.js
```

Credenciais: `admin@example.com / admin123`

---

## 📚 Documentação da API

### Base URL
```
http://localhost:5000/api
```

### Respostas Padrão

**Sucesso:**
```json
{
  "success": true,
  "data": { ... }
}
```

**Erro:**
```json
{
  "success": false,
  "message": "Descrição do erro"
}
```

---

## 🧪 Testes

### Thunder Client (Recomendado)

1. Instale a extensão Thunder Client no VS Code
2. Abra Thunder Client (⚡ na sidebar)
3. **Collections → Import**
4. Selecione: `thunder-client-31-testes.json`
5. Execute os testes em ordem

**31 testes disponíveis:**
- ✅ Authentication (Register, Login, Get Me, Update)
- ✅ Memberships (CRUD + Assign)
- ✅ Resources (CRUD)
- ✅ Bookings (Create, Cancel, Update Status)
- ✅ Members (Get All, Directory, Update, Toggle)
- ✅ Billing (Create, Mark Paid, Update Status)

---

### Postman

1. Instale [Postman](https://www.postman.com/downloads/)
2. **File → Import**
3. Selecione: `postman_collection.json`
4. Configure variáveis de ambiente
5. Execute os testes

---

### cURL (Terminal)

```bash
# Health Check
curl http://localhost:5000/health

# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"João","email":"joao@example.com","password":"senha123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"joao@example.com","password":"senha123"}'
```

---

## 📊 Endpoints Principais

### Auth
| Método | Endpoint | Auth | Descrição |
|--------|----------|------|-----------|
| POST | `/auth/register` | ❌ | Registrar usuário |
| POST | `/auth/login` | ❌ | Login e obter token |
| GET | `/auth/me` | ✅ | Dados do usuário |
| PUT | `/auth/me` | ✅ | Atualizar perfil |

### Memberships
| Método | Endpoint | Auth | Descrição |
|--------|----------|------|-----------|
| GET | `/memberships` | ❌ | Listar memberships |
| GET | `/memberships/:id` | ❌ | Obter membership |
| POST | `/memberships` | ✅ Admin | Criar membership |
| PUT | `/memberships/:id` | ✅ Admin | Atualizar membership |
| DELETE | `/memberships/:id` | ✅ Admin | Deletar membership |
| PATCH | `/memberships/assign` | ✅ Admin | Atribuir membership |

### Resources
| Método | Endpoint | Auth | Descrição |
|--------|----------|------|-----------|
| GET | `/resources` | ❌ | Listar recursos |
| GET | `/resources/:id` | ❌ | Obter recurso |
| POST | `/resources` | ✅ Admin | Criar recurso |
| PUT | `/resources/:id` | ✅ Admin | Atualizar recurso |
| DELETE | `/resources/:id` | ✅ Admin | Deletar recurso |

### Bookings
| Método | Endpoint | Auth | Descrição |
|--------|----------|------|-----------|
| GET | `/bookings` | ✅ | Listar bookings |
| GET | `/bookings/:id` | ✅ | Obter booking |
| POST | `/bookings` | ✅ | Criar booking |
| PATCH | `/bookings/:id/cancel` | ✅ | Cancelar booking |
| PATCH | `/bookings/:id/status` | ✅ Admin | Atualizar status |

### Members
| Método | Endpoint | Auth | Descrição |
|--------|----------|------|-----------|
| GET | `/members` | ✅ Admin | Listar membros |
| GET | `/members/directory` | ✅ | Diretório público |
| GET | `/members/:id` | ✅ Admin | Obter membro |
| PUT | `/members/:id` | ✅ Admin | Atualizar membro |
| PATCH | `/members/:id/toggle-status` | ✅ Admin | Ativar/Desativar |

### Billing
| Método | Endpoint | Auth | Descrição |
|--------|----------|------|-----------|
| GET | `/billing` | ✅ | Listar invoices |
| GET | `/billing/:id` | ✅ | Obter invoice |
| POST | `/billing` | ✅ Admin | Criar invoice |
| PATCH | `/billing/:id/pay` | ✅ Admin | Marcar como pago |
| PATCH | `/billing/:id/status` | ✅ Admin | Atualizar status |

---

## 📁 Estrutura do Projeto

```
backend/
├── src/
│   ├── config/
│   │   └── prisma.js              # Configuração Prisma
│   ├── controllers/               # Lógica de negócio
│   │   ├── authController.js
│   │   ├── membershipController.js
│   │   ├── resourceController.js
│   │   ├── bookingController.js
│   │   ├── memberController.js
│   │   └── billingController.js
│   ├── middleware/
│   │   ├── auth.js               # JWT + Role authorization
│   │   └── errorHandler.js       # Tratamento de erros global
│   ├── routes/                   # Definição de rotas
│   │   ├── auth.js
│   │   ├── memberships.js
│   │   ├── resources.js
│   │   ├── bookings.js
│   │   ├── members.js
│   │   └── billing.js
├── prisma/
│   └── schema.prisma            # Schema do banco de dados
├── app.js                        # Aplicação principal (Express)
├── create-admin.js              # Script para criar usuário admin
├── .env                         # Variáveis de ambiente
├── .env.example                 # Exemplo de .env
├── package.json
├── README.md                    # Este arquivo
├── THUNDER_CLIENT_TESTES_COMPLETOS.md  # Guia de testes
└── postman_collection.json      # Coleção Postman
```

---

## 🔧 Tecnologias

| Tecnologia | Versão | Propósito |
|-----------|--------|----------|
| Node.js | 18+ | Runtime |
| Express | 5.2.1 | Framework web |
| Prisma | 6.19.3 | ORM |
| MongoDB | Atlas | Banco de dados |
| JWT | 9.0.3 | Autenticação |
| bcryptjs | 3.0.3 | Hash de senhas |
| Helmet | 8.1.0 | Segurança HTTP |
| CORS | 2.8.6 | Cross-origin |
| Morgan | 1.10.1 | Logging HTTP |
| express-validator | 7.3.1 | Validação |

---

## 📊 Modelo de Dados (MongoDB)

### Collections

**User**
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (member|admin),
  phone: String,
  avatar: String,
  membershipId: ObjectId (ref: Membership),
  membershipStartDate: Date,
  membershipEndDate: Date,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

**Membership**
```javascript
{
  _id: ObjectId,
  name: String (unique),
  description: String,
  price: Number,
  billingCycle: String (monthly|yearly),
  resourceType: String,
  bookingHoursPerMonth: Number,
  amenities: [String],
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

**Resource**
```javascript
{
  _id: ObjectId,
  name: String,
  type: String (hot_desk|dedicated_desk|private_office|meeting_room),
  capacity: Number,
  floor: Number,
  locationLabel: String,
  hourlyRate: Number,
  dailyRate: Number,
  amenities: [String],
  status: String (available|in_use|booked|maintenance),
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

**Booking**
```javascript
{
  _id: ObjectId,
  memberId: ObjectId (ref: User),
  resourceId: ObjectId (ref: Resource),
  startTime: Date,
  endTime: Date,
  status: String (pending|confirmed|cancelled|completed|no_show),
  totalPrice: Number,
  notes: String,
  invoiceId: ObjectId (ref: Invoice),
  createdAt: Date,
  updatedAt: Date
}
```

**Invoice**
```javascript
{
  _id: ObjectId,
  invoiceNumber: String (unique),
  memberId: ObjectId (ref: User),
  type: String (subscription|booking|service),
  subtotal: Number,
  tax: Number,
  total: Number,
  status: String (draft|sent|paid|overdue|cancelled),
  dueDate: Date,
  paidAt: Date,
  paymentMethod: String,
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🔒 Segurança

- ✅ JWT para autenticação stateless
- ✅ Senhas hashadas com bcryptjs (salt rounds: 10)
- ✅ Helmet para headers de segurança HTTP
- ✅ CORS configurado
- ✅ Validação de entrada com express-validator
- ✅ Erro handling global
- ✅ Role-based access control (RBAC)

**Recomendações para Produção:**
- [ ] Adicionar rate limiting (express-rate-limit)
- [ ] Usar HTTPS/SSL
- [ ] Configurar CORS para domínios específicos
- [ ] Implementar refresh tokens
- [ ] Adicionar logging centralizado
- [ ] Configurar backups automáticos MongoDB

---

## 🚨 Tratamento de Erros

Códigos HTTP utilizados:

| Código | Significado |
|--------|------------|
| **200** | OK - Sucesso |
| **201** | Created - Recurso criado |
| **400** | Bad Request - Dados inválidos |
| **401** | Unauthorized - Token inválido/expirado |
| **403** | Forbidden - Permissão insuficiente |
| **404** | Not Found - Recurso não encontrado |
| **409** | Conflict - Conflito (ex: email duplicado) |
| **500** | Internal Server Error - Erro no servidor |

### Exemplo de Resposta de Erro

```json
{
  "success": false,
  "message": "Email already in use."
}
```

---

## 🐛 Troubleshooting

### ❌ Conexão MongoDB falha

**Solução:**
```bash
# Verificar .env
cat .env | grep DATABASE_URL

# Testar conexão
npx prisma db push
```

**Checklist:**
- [ ] `DATABASE_URL` correto em `.env`
- [ ] Whitelist de IP configurado em MongoDB Atlas
- [ ] Credenciais corretas

---

### ❌ JWT_SECRET undefined

**Solução:**
1. Remover aspas: `JWT_SECRET=valor` (não `"valor"`)
2. Verificar `.env` está na raiz do `/backend`
3. Reiniciar servidor: `npm run dev`

---

### ❌ Erro 404 em rotas

**Solução:**
- Confirmar servidor rodando: `npm run dev`
- Verificar URL exata e método HTTP (GET/POST/PUT)
- Confirmar rota existe em `/src/routes/`

---

### ❌ Token inválido (401)

**Solução:**
1. Fazer login novamente: `POST /api/auth/login`
2. Copiar token completo (sem espaços)
3. Formato correto: `Authorization: Bearer <token>`

---

### ❌ Não consegue buscar por ID

**Solução:**
1. Obter ID real: `GET /api/memberships`
2. Copiar do campo `_id` da resposta
3. Substituir em: `GET /api/memberships/:id`

---

## 📝 Scripts Disponíveis

```json
{
  "start": "node app.js",
  "dev": "nodemon app.js",
  "prisma": "prisma",
  "prisma:generate": "prisma generate",
  "prisma:db": "prisma db push",
  "prisma:studio": "prisma studio"
}
```

**Executar:**
```bash
npm run dev              # Modo desenvolvimento
npm start               # Modo produção
npm run prisma:studio   # Interface Prisma Studio
npm run prisma:db       # Sincronizar BD
```

---

## 📞 Suporte

Para problemas ou dúvidas:

1. **Consulte a documentação** acima
2. **Verifique logs:** `npm run dev` e procure por erros
3. **Review MongoDB:** Acesse [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
4. **Teste a API:** Use Thunder Client ou Postman
5. **Verifique .env:** Confirme variáveis corretas

---

## 📄 Licença

ISC

---

## ✍️ Autor

Desenvolvido para FATEC 4º Semestre - Projeto Desenvolvimento Web

---

**Última atualização:** 11 de Abril de 2026  
**Versão:** 1.0.0
