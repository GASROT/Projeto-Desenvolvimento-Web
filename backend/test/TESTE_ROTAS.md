# ⚡ THUNDER CLIENT - Guia COMPLETO de 30 Testes

## 📥 Como Importar

1. **Instale Thunder Client no VS Code**
2. **Abra Thunder Client** (⚡)
3. **Collections → Import**
4. **Selecione: `thunder-client.json`**

---

## 🔑 Variáveis (Salve para reutilizar)

```
token = Token do usuário
admin_token = Token do admin
user_id = ID do usuário
admin_id = ID do admin
resource_id = ID do recurso
membership_id = ID do membership
booking_id = ID do booking
invoice_id = ID da invoice
```

---

# 🧪 30 TESTES COMPLETOS

## ✅ TESTE 1: Health Check
```
GET http://localhost:5000/health
Status: 200
```

---

## ✅ TESTE 2: Register - Criar Usuário
```
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "João Silva",
  "email": "joao@example.com",
  "password": "senha123"
}

✅ SALVA: User Collection
📝 Copie o token para {{token}}
```

---

## ✅ TESTE 3: Login - Obter Token
```
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "joao@example.com",
  "password": "senha123"
}

📝 Salve {{token}}
```

---

## ✅ TESTE 4: Get Current User
```
GET http://localhost:5000/api/auth/me
Authorization: Bearer {{token}}
```

---

## ✅ TESTE 5: Update Current User
```
PUT http://localhost:5000/api/auth/me
Authorization: Bearer {{token}}
Content-Type: application/json

{
  "name": "João Silva Updated",
  "phone": "11 98765-4321"
}

✅ SALVA: User (atualizado)
```

---

## ✅ TESTE 6: Get All Memberships (Público)
```
GET http://localhost:5000/api/memberships

✅ Salve {{membership_id}} da resposta
```

---

## ✅ TESTE 7: Get Single Membership
```
GET http://localhost:5000/api/memberships/{{membership_id}}
```

---

## ✅ TESTE 8: Create Membership (Admin)
```
POST http://localhost:5000/api/memberships
Authorization: Bearer {{admin_token}}
Content-Type: application/json

{
  "name": "Private Office",
  "description": "Escritório privado",
  "price": 1500.00,
  "billingCycle": "monthly",
  "resourceType": "private_office",
  "bookingHoursPerMonth": 160,
  "amenities": ["WiFi", "Telefone", "Ar Condicionado"]
}

✅ SALVA: Membership Collection
```

---

## ✅ TESTE 9: Update Membership (Admin)
```
PUT http://localhost:5000/api/memberships/{{membership_id}}
Authorization: Bearer {{eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5ZDlkYTczYmFhYTg4YTE4MDQ5OTcxZSIsImlhdCI6MTc3NTg4ODg2MCwiZXhwIjoxNzc2NDkzNjYwfQ.xx-kvpL8-VQBLqaksYI8whoLgBqvaccsRggf7uDqlm8}}
Content-Type: application/json

{
  "price": 1399.99,
  "description": "Renovado com mais benefícios"
}

✅ SALVA: Membership (atualizado)
```

---

## ✅ TESTE 10: Delete/Deactivate Membership (Admin)
```
DELETE http://localhost:5000/api/memberships/{{membership_id}}
Authorization: Bearer {{admin_token}}

✅ ATUALIZA: Membership (isActive=false)
```

---

## ✅ TESTE 11: Assign Membership to User (Admin)
```
PATCH http://localhost:5000/api/memberships/assign
Authorization: Bearer {{admin_token}}
Content-Type: application/json

{
  "userId": "{{user_id}}",
  "membershipId": "{{membership_id}}",
  "startDate": "2026-04-11"
}

✅ SALVA: User com membership
```

---

## ✅ TESTE 12: Get All Resources (Público)
```
GET http://localhost:5000/api/resources

✅ Salve {{resource_id}} da resposta
```

---

## ✅ TESTE 13: Get Single Resource
```
GET http://localhost:5000/api/resources/{{resource_id}}
```

---

## ✅ TESTE 14: Create Resource (Admin)
```
POST http://localhost:5000/api/resources
Authorization: Bearer {{admin_token}}
Content-Type: application/json

{
  "name": "Sala de Reunião - Zona B",
  "type": "meeting_room",
  "description": "Sala com capacidade para 6 pessoas",
  "capacity": 6,
  "floor": 2,
  "locationLabel": "Zona B - Sala 1",
  "hourlyRate": 150.00,
  "dailyRate": 600.00,
  "amenities": ["Projetor", "Whiteboard", "Conferência"]
}

✅ SALVA: Resource Collection
```

---

## ✅ TESTE 15: Update Resource (Admin)
```
PUT http://localhost:5000/api/resources/{{resource_id}}
Authorization: Bearer {{admin_token}}
Content-Type: application/json

{
  "status": "maintenance",
  "hourlyRate": 155.00
}

✅ SALVA: Resource (atualizado)
```

---

## ✅ TESTE 16: Delete/Deactivate Resource (Admin)
```
DELETE http://localhost:5000/api/resources/{{resource_id}}
Authorization: Bearer {{admin_token}}

✅ ATUALIZA: Resource (isActive=false)
```

---

## ✅ TESTE 17: Get All Bookings
```
GET http://localhost:5000/api/bookings
Authorization: Bearer {{token}}

✅ Salve {{booking_id}} da resposta
```

---

## ✅ TESTE 18: Get Single Booking
```
GET http://localhost:5000/api/bookings/69d9e4cd27ad10edde4dac4c
Authorization: Bearer {{token}}
```

---

## ✅ TESTE 19: Create Booking
```
POST http://localhost:5000/api/bookings
Authorization: Bearer {{token}}
Content-Type: application/json

{
  "resourceId": "{{resource_id}}",
  "startTime": "2026-04-12T09:00:00Z",
  "endTime": "2026-04-12T17:00:00Z",
  "notes": "Reunião com equipe",
  "services": []
}

✅ SALVA: Booking Collection
```

---

## ✅ TESTE 20: Cancel Booking
```
PATCH http://localhost:5000/api/bookings/{{booking_id}}/cancel
Authorization: Bearer {{token}}

✅ ATUALIZA: Booking (status=cancelled)
```

---

## ✅ TESTE 21: Update Booking Status (Admin)
```
PATCH http://localhost:5000/api/bookings/{{booking_id}}/status
Authorization: Bearer {{admin_token}}
Content-Type: application/json

{
  "status": "confirmed"
}

✅ ATUALIZA: Booking (status=confirmed)
```

---

## ✅ TESTE 22: Get All Members (Admin)
```
GET http://localhost:5000/api/members
Authorization: Bearer {{admin_token}}

✅ Salve {{user_id}} da resposta
```

---

## ✅ TESTE 23: Get Member Directory (Autenticado)
```
GET http://localhost:5000/api/members/directory
Authorization: Bearer {{token}}
```

---

## ✅ TESTE 24: Get Single Member (Admin)
```
GET http://localhost:5000/api/members/{{user_id}}
Authorization: Bearer {{admin_token}}
```

---

## ✅ TESTE 25: Update Member (Admin)
```
PUT http://localhost:5000/api/members/{{user_id}}
Authorization: Bearer {{admin_token}}
Content-Type: application/json

{
  "name": "João Silva Updated",
  "phone": "11 99999-8888"
}

✅ SALVA: User (atualizado)
```

---

## ✅ TESTE 26: Toggle Member Status (Admin)
```
PATCH http://localhost:5000/api/members/{{user_id}}/toggle-status
Authorization: Bearer {{admin_token}}

✅ ATUALIZA: User (isActive alterado)
```

---

## ✅ TESTE 27: Get All Invoices
```
GET http://localhost:5000/api/billing
Authorization: Bearer {{token}}

✅ Salve {{invoice_id}} da resposta
```

---

## ✅ TESTE 28: Get Single Invoice
```
GET http://localhost:5000/api/billing/{{invoice_id}}
Authorization: Bearer {{token}}
```

---

## ✅ TESTE 29: Create Invoice (Admin)
```
POST http://localhost:5000/api/billing
Authorization: Bearer {{admin_token}}
Content-Type: application/json

{
  "member": "{{user_id}}",
  "type": "booking",
  "items": [
    {
      "description": "Hot Desk - 12/04/2026",
      "quantity": 1,
      "unitPrice": 400.00
    }
  ],
  "tax": 20,
  "dueDate": "2026-05-12",
  "notes": "Fatura por booking"
}

✅ SALVA: Invoice Collection
```

---

## ✅ TESTE 30: Mark Invoice as Paid (Admin)
```
PATCH http://localhost:5000/api/billing/{{invoice_id}}/pay
Authorization: Bearer {{admin_token}}
Content-Type: application/json

{
  "paymentMethod": "credit_card"
}

✅ ATUALIZA: Invoice (status=paid)
```

---

## ✅ TESTE 31: Update Invoice Status (Admin)
```
PATCH http://localhost:5000/api/billing/{{invoice_id}}/status
Authorization: Bearer {{admin_token}}
Content-Type: application/json

{
  "status": "sent"
}

✅ ATUALIZA: Invoice (status=sent)
```

---

# 📊 RESUMO - 31 TESTES (Todas rotas citadas aqui estão funcionando!)

| # | Método | Rota | Auth | Salva |
|---|--------|------|------|-------|
| 1 | GET | /health | - | - |
| 2 | POST | /api/auth/register | ❌ | User |
| 3 | POST | /api/auth/login | ❌ | - |
| 4 | GET | /api/auth/me | ✅ | - |
| 5 | PUT | /api/auth/me | ✅ | User |
| 6 | GET | /api/memberships | ❌ | - |
| 7 | GET | /api/memberships/:id | ❌ | - |
| 8 | POST | /api/memberships | ✅ Admin | Membership |
| 9 | PUT | /api/memberships/:id | ✅ Admin | Membership |
| 10 | DELETE | /api/memberships/:id | ✅ Admin | Membership |
| 11 | PATCH | /api/memberships/assign | ✅ Admin | User |
| 12 | GET | /api/resources | ❌ | - |
| 13 | GET | /api/resources/:id | ❌ | - |
| 14 | POST | /api/resources | ✅ Admin | Resource |
| 15 | PUT | /api/resources/:id | ✅ Admin | Resource |
| 16 | DELETE | /api/resources/:id | ✅ Admin | Resource |
| 17 | GET | /api/bookings | ✅ | - |
| 18 | GET | /api/bookings/:id | ✅ | - |
| 19 | POST | /api/bookings | ✅ | Booking |
| 20 | PATCH | /api/bookings/:id/cancel | ✅ | Booking |
| 21 | PATCH | /api/bookings/:id/status | ✅ Admin | Booking |
| 22 | GET | /api/members | ✅ Admin | - |
| 23 | GET | /api/members/directory | ✅ | - |
| 24 | GET | /api/members/:id | ✅ Admin | - |
| 25 | PUT | /api/members/:id | ✅ Admin | User |
| 26 | PATCH | /api/members/:id/toggle-status | ✅ Admin | User |
| 27 | GET | /api/billing | ✅ | - |
| 28 | GET | /api/billing/:id | ✅ | - |
| 29 | POST | /api/billing | ✅ Admin | Invoice |
| 30 | PATCH | /api/billing/:id/pay | ✅ Admin | Invoice |
| 31 | PATCH | /api/billing/:id/status | ✅ Admin | Invoice |

---

# ✅ FLUXO RECOMENDADO

```
1 → 2 → 3 → 4 → 5
       ↓
6 → 7 → 8 → 9 → 10 → 11
       ↓
12 → 13 → 14 → 15 → 16
       ↓
17 → 18 → 19 → 20 → 21
       ↓
22 → 23 → 24 → 25 → 26
       ↓
27 → 28 → 29 → 30 → 31
```

---

# 🎯 DICAS

✅ **Comece sempre com teste 1 (Health Check)**
✅ **Salve tokens e IDs das respostas**
✅ **Use {{variable}} para substituir valores**
✅ **Se "success": true → está funcionando!**
✅ **Dados são salvos no MongoDB em tempo real**

**Pronto? Testing! 🚀**
