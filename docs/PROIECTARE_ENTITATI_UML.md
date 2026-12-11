# PPAW - Laborator 1: Proiectare aplicatie (7 tabele - dns_sub_db)

## Entitati principale (7 tabele)
1. users: id, email, full_name, created_at
2. plans: plan_code, name, max_zones, max_monthly_changes, price
3. subscriptions: id, user_id, plan_code, status, due_date, expires_at, monthly_changes_used
4. invoices: id, subscription_id, amount, status, issued_at, paid_at
5. dns_zones: id, user_id, domain_name, status, created_at
6. dns_records: id, zone_id, record_type, host_name, record_value, ttl
7. dns_audit_logs: id, user_id, zone_id, action, details, created_at

## Cazuri de utilizare UML
### UC1: Adaugare / modificare inregistrare DNS
- Actor: Utilizator autentificat
- Flux: Verifica abonamentul (subscriptions + plans), verifica facturile/scadenta (invoices), aplica modificarea in dns_records, incrementeaza monthly_changes_used si scrie o intrare in dns_audit_logs.

### UC2: Verificare abonament si facturi
- Actor: Utilizator / Administrator
- Flux: Se citesc utilizatorii (users), abonamentele (subscriptions), planurile (plans) si facturile (invoices) pentru a determina starea contului.
