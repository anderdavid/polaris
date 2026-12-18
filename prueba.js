const mermaidCode = `erDiagram
    USERS ||--o{ SERVICE_ORDERS : "requests (customer)"
    USERS ||--o{ SERVICE_ORDERS : "assigned to (technician)"
    USERS ||--o{ TECHNICIAN_INVENTORY : "carries kit"
    USERS ||--o{ NOTIFICATIONS : "receives"
    
    ZONES ||--o{ SERVICE_ORDERS : "located in"
    SERVICE_TYPES ||--o{ SERVICE_ORDERS : "categorizes"
    
    SERVICE_ORDERS ||--o{ PAYMENTS : "has"
    SERVICE_ORDERS ||--o{ ORDER_PHOTOS : "documents"
    SERVICE_ORDERS ||--o{ ORDER_SPARE_PARTS : "consumes"
    SERVICE_ORDERS ||--o{ REVIEWS : "rated by"
    SERVICE_ORDERS ||--o{ NOTIFICATIONS : "triggers"
    
    SPARE_PARTS ||--o{ ORDER_SPARE_PARTS : "used in"
    SPARE_PARTS ||--o{ TECHNICIAN_INVENTORY : "stocked in"

    USERS {
        int id PK
        string role "Customer, Technician, Admin"
        string full_name
        string email
        string phone
        string password_hash
        boolean is_active
    }

    ZONES {
        int id PK
        string name
        string geographic_boundaries
    }

    SERVICE_TYPES {
        int id PK
        string name "Fault / Equipment type"
        string description
        decimal base_price
        int estimated_duration_min
    }

    SERVICE_ORDERS {
        int id PK
        int customer_id FK
        int technician_id FK
        int service_type_id FK
        int zone_id FK
        string address
        datetime scheduled_start
        datetime scheduled_end
        int route_order
        string status "Scheduled, On the way, Under inspection, Completed"
        datetime actual_arrival_time
        datetime actual_start_time
        datetime actual_end_time
        string customer_signature_url
        decimal total_amount
        decimal balance_due
        datetime created_at
    }

    PAYMENTS {
        int id PK
        int order_id FK
        string payment_type "Deposit, Full, Balance"
        decimal amount
        string status "Pending, Completed, Refunded"
        string invoice_url
        datetime paid_at
    }

    ORDER_PHOTOS {
        int id PK
        int order_id FK
        string photo_type "Before, After"
        string image_url
        datetime uploaded_at
    }

    SPARE_PARTS {
        int id PK
        string sku
        string name
        decimal unit_price
        int central_warehouse_stock
        int min_threshold
    }

    TECHNICIAN_INVENTORY {
        int id PK
        int technician_id FK
        int spare_part_id FK
        int current_stock
        int min_threshold
    }

    ORDER_SPARE_PARTS {
        int id PK
        int order_id FK
        int spare_part_id FK
        int quantity_used
        decimal unit_price_at_use
    }

    REVIEWS {
        int id PK
        int order_id FK
        int rating "1-5"
        string comment
        datetime created_at
    }

    NOTIFICATIONS {
        int id PK
        int user_id FK
        int order_id FK
        string channel "Email, Messaging"
        string notification_type "24h_Reminder, Status_Update, Low_Stock"
        string status "Pending, Sent, Failed"
        datetime scheduled_for
        datetime sent_at
    }`;

const rawInput =
  "erDiagram\n    USER ||--o{ APPOINTMENT : books\n    TECHNICIAN ||--o{ APPOINTMENT : performs\n    APPOINTMENT ||--|{ SERVICE_ITEM : includes\n    APPOINTMENT ||--o| PAYMENT : generates\n    APPOINTMENT ||--o| REVIEW : receives\n    WAREHOUSE ||--o{ INVENTORY_STOCK : contains\n    TECHNICIAN ||--o{ TOOLKIT_STOCK : manages\n    INVENTORY_STOCK ||--o{ SPARE_PART : defines\n    TOOLKIT_STOCK ||--o{ SPARE_PART : contains\n\n    USER {\n        int id PK\n        string name\n        string email\n        string phone\n        string role\n    }\n\n    TECHNICIAN {\n        int id PK\n        int user_id FK\n        string zone\n        string status\n    }\n\n    APPOINTMENT {\n        int id PK\n        int client_id FK\n        int technician_id FK\n        datetime scheduled_date\n        string status\n        string address\n    }\n\n    SERVICE_ITEM {\n        int id PK\n        int appointment_id FK\n        string appliance_type\n        string fault_description\n        float price\n    }\n\n    PAYMENT {\n        int id PK\n        int appointment_id FK\n        float amount\n        string status\n        string payment_method\n    }\n\n    REVIEW {\n        int id PK\n        int appointment_id FK\n        int rating\n        string comments\n    }\n\n    SPARE_PART {\n        int id PK\n        string name\n        string sku\n        float unit_cost\n    }\n\n    INVENTORY_STOCK {\n        int id PK\n        int spare_part_id FK\n        int quantity\n        int min_threshold\n    }\n\n    TOOLKIT_STOCK {\n        int id PK\n        int technician_id FK\n        int spare_part_id FK\n        int quantity\n    }";
const cleanedMermaid = rawInput
  .replace(/",\s*"error":\s*""\s*\}?$/g, "")
  .replace(/^"/, "")
  .replace(/\\n/g, "\n")
  .trim();

/* const base64 = btoa(unescape(encodeURIComponent(mermaidCode)));
console.log(`https://mermaid.ink/svg/${base64}`); */

const base64 = btoa(unescape(encodeURIComponent(cleanedMermaid)));
console.log(`https://mermaid.ink/svg/${base64}`);
