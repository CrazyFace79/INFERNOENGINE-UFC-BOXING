# Glossary of Terms

This document defines key terminology used within the Deadpool Betting Engine application and documentation.

---

### **Edge (Betting Edge)**

-   The advantage that a bettor has over the bookmaker (or vice versa). In this application, it is calculated as the difference between the model's calculated probability of an outcome and the probability implied by the bookmaker's odds. A positive edge suggests a "value bet".

---

### **EV (Expected Value)**

-   A measure of the average amount a bettor can expect to win or lose per bet if they were to make the same bet many times. A positive EV (+EV) indicates a profitable bet in the long run.
-   **Formula:** `(Win Probability * Profit if Won) - (Loss Probability * Stake)`

---

### **God Mode**

-   The name for the application's advanced analytics suite. It provides a detailed breakdown of a prediction, including EV, Kelly Criterion sizing, risk assessment, and more.

---

### **Kelly Criterion**

-   A mathematical formula used to determine the optimal size of a series of bets to maximize long-term bankroll growth. It balances risk and reward by suggesting a stake size proportional to the perceived edge.

---

### **RLS (Row Level Security)**

-   A PostgreSQL feature, heavily utilized by Supabase, that restricts which rows in a database table a user is allowed to access or modify. In this project, RLS is used to ensure users can only see and manage their own data (e.g., their own predictions and settings).

---

### **Simulation Mode**

-   The default operational mode of the application, where it runs on local, pre-packaged **mock data** instead of live data from real-time APIs. This allows the application to be fully functional for development and testing without requiring expensive API subscriptions.

---

### **Supabase Edge Functions**

-   Serverless, Deno-based functions that run on Supabase's infrastructure. They are used to execute secure backend logic, such as accessing secret API keys, processing payments with Stripe, or performing heavy computations.

---

### **Value Bet**

-   A bet where the probability of a given outcome is greater than the probability implied by the bookmaker's odds. These are the bets that the Deadpool Betting Engine aims to identify, as they are theoretically profitable over the long term.