# Pasi Backup - dns_sub_db (7 tabele, PPAW Lab 2)

## 1. Backup logic (pg_dump)
- Baza de date: dns_sub_db (PostgreSQL 18)
- Tabele (7): users, plans, subscriptions, invoices, dns_zones, dns_records, dns_audit_logs
- Comanda: pg_dump -U postgres -h localhost -p 5432 -d dns_sub_db --inserts -f backup_logic_dns_sub_db.sql
- Rezultat: fisierul backup_logic_dns_sub_db.sql actualizat cu structura si datele.

## 2. Backup fizic (pg_basebackup)
- Comanda: pg_basebackup -U postgres -h localhost -p 5432 -D .\backup_fizic_dns_sub_db -Ft -z -P
- Rezultat: folderul backup_fizic_dns_sub_db refacut cu arhivele fizice actualizate.
