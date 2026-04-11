# 🧪 Guia de Testes - API CoWorking Management

## ✅ Pré-requisitos
- Servidor rodando: `npm run dev`
- MongoDB Atlas conectado
- Postman, Insomnia ou cURL instalado

---

## 📋 Opções de Teste

### Opção 1: POSTMAN (Recomendado)
1. Baixe o [Postman](https://www.postman.com/downloads/)
2. Abra Postman
3. **File** → **Import** → Selecione `postman_collection.json`
4. Clique em cada requisição e execute (**Send**)
5. Para requisições autenticadas: defina `{{token}}` após fazer login

**Como definir token no Postman:**
1. Faça requisição **Auth - Login**
2. Copie o token da resposta
3. Vá para **Environments** → crie uma nova
4. Token: `{{token}}`
5. Cole o token do login

---

### Opção 2: INSOMNIA (Alternativa)
1. Baixe [Insomnia](https://insomnia.rest/)
2. **File** → **Import** → Selecione `postman_collection.json`
3. Teste conforme acima

---


**Exemplo:**
```bash
curl -X GET http://localhost:5000/health
```

---

### Opção 4: Thunder Client (VS Code)
1. Instale extensão "Thunder Client" no VS Code
2. Importe `postman_collection.json`
3. Teste dentro do editor

---

## 🔍 Testando se os Dados São Salvos

### Método 1: Verificar Resposta da API
Se receber um JSON com `id` após POST/CREATE → **dados foram salvos** ✅

Exemplo resposta bem-sucedida:
```json
{
  "id": "507f1f77bcf86cd799439011",
  "name": "João Silva",
  "email": "joao@example.com",
  "role": "member",
  "createdAt": "2026-04-11T10:30:00Z"
}
```

### Método 2: MongoDB Atlas (Verificação Definitiva)
1. Abra [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Login com credenciais: `{usuario} / {senha}`
3. Clusters → Cluster0 → Collections
4. Veja os dados salvos em tempo real:
   - `User` - usuários registrados
   - `Membership` - planos criados
   - `Resource` - recursos registrados
   - `Booking` - reservas feitas

### Método 3: Logs do Servidor
1. Veja o terminal onde rodou `npm run dev`
2. Procure por:
   - ✅ `POST /api/auth/register 200` - Sucesso
   - ✅ Query logs (se debug habilitado)
   - ❌ `POST /api/auth/register 500` - Erro no servidor

---

## 🧪 Sequência de Testes Recomendada

1. **Health Check** → Verifica se servidor está online
2. **Register** → Cria novo usuário (salva em `User`)
3. **Login** → Obtém token JWT
4. **Get Current User** → Confirma autenticação
5. **Create Membership** → Admin cria plano (salva em `Membership`)
6. **Get All Memberships** → Lista planos salvos
7. **Create Resource** → Admin cria recurso (salva em `Resource`)
8. **Get All Resources** → Lista recursos salvos
9. **Directory Members** → Lista de usuários cadastrados

---

## 🐛 Solucionando Problemas

| Erro | Causa | Solução |
|------|-------|--------|
| `Connection refused` | Servidor não está rodando | Execute `npm run dev` |
| `401 Unauthorized` | Token inválido/expirado | Faça login novamente |
| `403 Forbidden` | Usuário não tem permissão | Use conta admin |
| `404 Not Found` | Rota não existe | Verifique URL e método HTTP |
| `500 Internal Server Error` | Erro no servidor | Verifique logs e BD |
| `ValidationError` | Dados inválidos | Confira formato dos dados |

---

## 📊 Verificar Dados no MongoDB

```bash
# Via MongoDB Compass
URI: mongodb+srv://dsm3:robs123@cluster0.mtnov5a.mongodb.net/coworking

# Via Mongo Shell
mongosh "mongodb+srv://dsm3:robs123@cluster0.mtnov5a.mongodb.net/coworking" --apiVersion 1
db.User.find()
db.Membership.find()
db.Resource.find()
db.Booking.find()
```

---

## ✨ Dicas Finais

- **Sempre comece com Health Check** para confirmar conectividade
- **Salve tokens** para reutilizar em testes posteriores
- **Use IDs gerados** em operações de GET/:id ou DELETE
- **Teste com dados realistas** para validação funcional

---

**Pronto para testar? Comece com as requisições do Postman! 🚀**
