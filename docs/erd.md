# Entity Relationship Diagram (ERD)

This document maps all database models and relationships configured in Prisma.

```mermaid
erDiagram
    User ||--o| Employee : "has profile"
    User ||--o{ Sale : "registers"
    User ||--o{ AuditLog : "creates"
    Customer ||--o{ Sale : "places"
    Category ||--o{ Product : "contains"
    Supplier ||--o{ Product : "supplies"
    Product ||--o| Inventory : "has stock"
    Product ||--o{ SaleItem : "part of"
    Sale ||--o{ SaleItem : "contains"
    Sale ||--o| Invoice : "generates"
    Invoice ||--o{ Payment : "tracks"
    
    User {
        Int id PK
        String email
        String passwordHash
        Role role
        DateTime createdAt
    }
    
    Employee {
        Int id PK
        Int userId FK
        String name
        String email
        String position
        Float salary
        String status
    }
    
    Customer {
        Int id PK
        String name
        String email
        String phone
        String address
    }
    
    Category {
        Int id PK
        String name
        String description
    }
    
    Supplier {
        Int id PK
        String name
        String contactPerson
        String email
    }
    
    Product {
        Int id PK
        String name
        String sku
        Float price
        Float cost
        Int categoryId FK
        Int supplierId FK
    }
    
    Inventory {
        Int id PK
        Int productId FK
        Int quantity
        Int minStockLevel
        Int maxStockLevel
        String location
    }
    
    Sale {
        Int id PK
        Int customerId FK
        Int userId FK
        Float totalAmount
        Float tax
        Float discount
        PaymentStatus paymentStatus
    }
    
    SaleItem {
        Int id PK
        Int saleId FK
        Int productId FK
        Int quantity
        Float unitPrice
    }
    
    Invoice {
        Int id PK
        Int saleId FK
        String invoiceNumber
        InvoiceStatus status
        DateTime dueDate
    }
    
    Payment {
        Int id PK
        Int invoiceId FK
        Float amount
        String paymentMethod
        String transactionRef
    }
    
    Expense {
        Int id PK
        String category
        Float amount
        String description
        ExpenseStatus status
        DateTime date
    }
    
    Notification {
        Int id PK
        String message
        String type
        Boolean isRead
        DateTime createdAt
    }
    
    AILog {
        Int id PK
        String prompt
        String response
        String moduleContext
        DateTime createdAt
    }
    
    AuditLog {
        Int id PK
        Int userId FK
        String action
        String tableName
        Int recordId
    }
    
    Settings {
        Int id PK
        String key
        String value
    }
```
