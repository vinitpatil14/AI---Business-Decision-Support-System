# Business Operations Flow Chart

This diagram illustrates how sales checkout, stock level checks, notification alerts, and AI triggers interact.

```mermaid
flowchart TD
    Start([Cashier records sale in POS]) --> Cart{Cart Empty?}
    Cart -- Yes --> Start
    Cart -- No --> StockCheck{Stock Available?}
    
    StockCheck -- No --> Alert[Show Insufficient Stock Error] --> Start
    StockCheck -- Yes --> Transact[Deduct stock levels in DB]
    
    Transact --> CreateInvoice[Generate Invoice Record]
    CreateInvoice --> CheckThreshold{Stock <= Min Level?}
    
    CheckThreshold -- Yes --> PushAlert[Create Low Stock Notification]
    CheckThreshold -- No --> CompleteSale[Invoice PDF Ready for Export]
    PushAlert --> CompleteSale
    
    CompleteSale --> RunAI{Manager Triggers AI Audit?}
    RunAI -- Yes --> FetchTrends[Fetch Sales/Expense History]
    FetchTrends --> OllamaQuery{Ollama Server Online?}
    
    OllamaQuery -- Yes --> LlmProcess[Llama3.1 generates report]
    OllamaQuery -- No --> FallbackProcess[Analytical fallback generates report]
    
    LlmProcess --> ShowReport[Display AI Insight Card]
    FallbackProcess --> ShowReport
    
    ShowReport --> End([Operational Cycle Complete])
    RunAI -- No --> End
```
