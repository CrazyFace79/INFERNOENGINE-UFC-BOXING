# Frequently Asked Questions (FAQ)

### Q: What is the Deadpool Betting Engine?

**A:** It's a sophisticated sports analytics platform designed to help users make data-driven betting decisions. It uses AI models to analyze upcoming events, calculate probabilities, and identify value in the betting market. It is built as a modern web application using React and Supabase.

---

### Q: Is this a real betting platform? Can I place bets with it?

**A:** No. The Deadpool Betting Engine is an **analytics tool only**. It does not connect to any bookmakers and you cannot place bets through it. It is designed to provide information and analysis to help you make your own decisions on external betting platforms.

---

### Qp: Why is the app in "Simulation Mode"?

**A:** Simulation Mode is the default state of the application. It means the app is running on pre-packaged **mock data** instead of live data from real-time APIs. This allows developers to run and test the application without needing to subscribe to expensive sports data APIs. To use live data, you must set up your own API keys and Edge Functions as described in the **[API Keys Setup Guide](./API_KEYS_SETUP.md)**.

---

### Q: Why is my prediction history not saving?

**A:** The application requires user authentication to save personal data like prediction history and user settings. If you are not logged in, or if the authentication system has been disabled, these features will not be available.

---

### Qp: What is "God Mode"?

**A:** "God Mode" is the name for the advanced analytics suite. While the basic analyzer pages provide a quick prediction, God Mode allows you to see the full breakdown of the analysis, including the calculated Expected Value (EV), Kelly Criterion stake sizing, risk assessment, and more. It's a premium feature designed for serious analysts.

---

### Q: How is the "Data Quality" score calculated?

**A:** The Data Quality score is a percentage representing how complete the data is for a given event. The system checks if all required data points (e.g., fighter stats, team form) are present. If data is missing, the system attempts to fill it using fallback sources or statistical inference, and the quality score is lowered to reflect this. A score of 100% means all primary data was available.

---

### Q: How can I contribute to the project?

**A:** We welcome contributions! Please read our **[Contributing Guide](./CONTRIBUTING.md)** for details on how to report bugs, suggest features, and submit pull requests.