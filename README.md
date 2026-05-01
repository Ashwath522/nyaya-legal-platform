# NYAYA — Indian Legal AI Platform

Nyaya is a comprehensive Indian legal assistant platform designed to empower citizens with high-quality legal knowledge. It features an AI-driven chatbot for guided consultations, a specialized acts search engine, and an AI-powered case summarizer with precedent matching.

---

## 🔒 Security Infrastructure
- **Zero-Key Frontend**: No API keys are exposed to the browser. All AI processing is proxied through the secure Java backend.
- **Environment Isolation**: Sensitive credentials are stored in an encrypted `.env` file that is excluded from version control via `.gitignore`.
- **System Prompt Hardening**: The AI is strictly instructed to only discuss Indian Civil and Criminal laws.

---

## ⚡ How to Run the Program

### 1. Backend Service (Spring Boot)
Ensure you have **Java 17+** and **Maven** installed.
1. Navigate to the backend directory:
   ```bash
   cd nyaya-backend
   ```
2. Create/Check the `.env` file:
   Ensure a `.env` file exists in the root of `nyaya-backend` with the following content:
   ```env
   GOOGLE_API_KEY=your_gemini_api_key_here
   ```
3. Run the backend:
   ```bash
   ./mvnw spring-boot:run
   ```
   *The backend will start on `http://localhost:8080`.*

### 2. Frontend Application
You can use any local web server. We recommend `http-server`:
1. Navigate to the root folder:
   ```bash
   cd ..
   ```
2. Start the frontend:
   ```bash
   npx http-server . -p 3000
   ```
   *Open your browser at `http://localhost:3000` to access the platform.*

---

## 🏛️ Platform Features
- **AI Chatbot**: Context-aware legal guide with 24-hour persistent history.
- **Acts Search**: Dynamic search for Indian Statutes (IPC, CrPC, BNS) with AI-powered simplified explanations.
- **Case Summarizer**: Enter a Case ID or topic to get a deep-dive summary, lawyer matching, and embedded YouTube legal analyses.
- **Role-Based AI**: Dedicated AI personas for common citizens, lawyers, and automated summarization.

---

## 💡 Betterment Suggestions (Roadmap)
For future development and higher production value:
1. **User Authentication**: Replace the current `sessionStorage` with a secure JWT-based auth system and MySQL database for persistent user profiles.
2. **Document OCR**: Implement an upload feature where users can scan physical legal notices/papers and have the AI parse them instantly.
3. **Lawyer Appointment Booking**: Integrate a live calendar system (like Calendly API) so citizens can book consultation slots directly from the lawyer search page.
4. **Voice Interaction**: Add a Web Speech API to the Chatbot so rural citizens can simply speak their legal issue in their native Indian language.
5. **Real-time Kanoon API**: Replace mock trending acts with a live connection to the *Indian Kanoon* or *SCC Online* APIs for real-time supreme court updates.

---
*Created with ❤️ for Justice.*
