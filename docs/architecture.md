# AI Business Decision Support System (BDSS) Architecture

This document details the software architecture, showing data flow and deployment endpoints.

## System Components

```mermaid
graph TD
    Client[React Frontend - Vite + Tailwind] <-->|HTTP REST / JSON / JWT| API[Node.js Express Server]
    API <-->|Prisma ORM| DB[(PostgreSQL Database - Supabase)]
    API <-->|Local Host Loopback / API| Ollama[Ollama AI Engine - llama3.1]
    
    subgraph Frontend Services
        Client
    end
    
    subgraph Backend Engine
        API
        Ollama
    end
    
    subgraph Data Tier
        DB
    end
```

## Data Flow Diagram

1. **User Authentication**:
   - The User inputs credentials on the frontend page.
   - The Frontend sends a `POST /api/auth/login` request.
   - The Backend hashes the inputs, compares with Database hashes, signs a **JWT token**, and returns it.
   
2. **Sales transaction billing**:
   - Cashier records sales in POS interface.
   - Frontend sends transaction payload to `POST /api/sales`.
   - Backend opens a database transaction:
     - Deducts inventory quantities.
     - Creates sale, invoice, and payment logs.
     - Triggers low-stock alerts if count goes below minimum levels.
   
3. **AI Decision Analysis**:
   - Manager goes to the AI workspace page and triggers an audit (e.g. Sales Forecast).
   - Backend queries sales trends, aggregates historical values, and drafts a prompt.
   - Backend sends prompt to Ollama (`http://localhost:11434/api/generate`).
   - If Ollama is down, backend triggers local rule-based fallback and returns a formatted report.
