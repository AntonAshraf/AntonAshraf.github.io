---
title: ManageHub
year: 2023
type: Web and software
summary: "A desktop platform for running a shop: customers, products, brands, categories, orders and transactions in one place."
why: "Catalog, stock, customers and sales stay in one database instead of separate spreadsheets."
links:
  - { icon: image, label: Screenshots, url: "https://github.com/AntonAshraf/ManageHub#screenshots" }
  - { icon: layers, label: Database diagram, url: "https://github.com/AntonAshraf/ManageHub#database-schema" }
repo: https://github.com/AntonAshraf/ManageHub
role: Developer
highlights:
  - { icon: server, value: "6 tables", label: "linked by foreign keys" }
  - { icon: layers, value: "6 screens", label: "for products, people and sales" }
  - { icon: code, value: "3,250 lines", label: "of Java" }
prints:
  - title: "The database, from Create_data.sql"
    text: |
      category_details ─┐
      brand_details ────┴─> product_details ──┐
                                              ├─> orderdproducts
      customer_details ───> order_details ────┘
tech:
  Java: Application logic
  Java Swing: Desktop interface
  MySQL: Relational database, accessed through JDBC
---

Staff sign in, manage the catalog and stock, take an order for a customer, and see it recorded in the transaction history. Destructive actions ask for confirmation first.

It was built for a database systems course, so the focus is the relational design behind the screens. The repository has screenshots of every one.

**The database.** Six tables linked by foreign keys. Deleting a category or brand also removes its products, and deleting a customer removes their orders, so nothing is left pointing at a missing record.
