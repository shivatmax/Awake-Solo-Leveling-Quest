# ⚡ Awaken: The System

<div align="center">
  <img src="public/pwa-512x512.png" alt="Awaken Logo" width="200" height="200" />
  
## 🖥️ System Interface Analysis

### 📊 The Dashboard (Status Window)
**Feature:** Real-time Player Stats & Growth Tracking
The centralized hub where you track your progression. The **Radar Chart** visualizes your attribute distribution (Strength, Agility, Intelligence, etc.), while the status bars show your current XP and HP.
<div align="center">
  <img src="public/screenshot/image copy 2.png" alt="Status Window" width="80%" />
</div>

### ⚔️ Quest Management System
**Feature:** Gamified Task Lists (Ranked E-S)
Turn your daily to-do list into a Quest Board. The AI analyzes each task and assigns a **Rank** (E, D, C, B, A, S) based on difficulty and relevance to your goals. Higher ranks yield greater XP and Gold rewards.
<div align="center">
  <img src="public/screenshot/image copy.png" alt="Quest Board" width="80%" />
</div>

### 🤖 System Chat (Gemini Live)
**Feature:** Voice-Activated AI Assistant
Interact with "The System" naturally. Using **Gemini 2.0 Flash**, the system can hear your voice commands to create quests, read your emails, or verify your calendar schedule. It provides a real-time log of all interactions.
<div align="center">
  <img src="public/screenshot/image copy 3.png" alt="System Chat" width="80%" />
</div>

### 🎒 Inventory & Shop Economy
**Feature:** Gold & Reward Management
Spend your hard-earned Gold on real-life rewards. The **Shopkeeper AI** appraises your custom rewards (e.g., "Buy a new game") and sets a price based on "luxury tax" and your current level to prevent inflation.
<div align="center">
  <img src="public/screenshot/image copy 4.png" alt="Inventory" width="80%" />
</div>

### 🧠 Logic & Intelligence
**Feature:** AI Quest Analysis
Behind the scenes, the AI evaluates every input. It determines which stat constitutes the "primary attribute" for a task and assigns rewards accordingly.
<div align="center">
  <img src="public/screenshot/image.png" alt="Logic Analysis" width="80%" />
</div>

### 📱 Mobile Experience
**Feature:** Responsive "System" UI
The application is fully responsive, designed to look and feel like a native app on mobile devices.
<div align="center">
  <img src="public/screenshot/image copy 5.png" alt="Mobile Light" width="45%" />
  <img src="public/screenshot/image copy 6.png" alt="Mobile Dark" width="45%" />
</div>

  <br />

  ![Version](https://img.shields.io/badge/Version-1.0.0-purple?style=for-the-badge)
  ![Status](https://img.shields.io/badge/Status-ONLINE-green?style=for-the-badge&animate=pulse)
  ![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)
  ![Tech](https://img.shields.io/badge/Stack-React%20%7C%20Supabase%20%7C%20Gemini-orange?style=for-the-badge)
</div>

> *"The System will help you grow."*

**Awaken: The System** is a next-generation gamified productivity application inspired by *Solo Leveling*. It transforms your daily life into a Role-Playing Game, turning mundane tasks into **Quests**, emails into **Intel**, and habits into **Stats**.

Powered by **React 19**, **Supabase**, and **Google Gemini AI**, this isn't just a todo list—it's an immersive interface designed to help you become the main character of your own story.

---

## 🚀 Key Features

### 🎮 Core Gamification
*   **Player Stats:** Visualize your growth with a dynamic Radar Chart tracking *Strength, Agility, Intelligence*, and more.
*   **Ranking System:** Tasks are ranked **E** (Trivial) to **S** (Life-Changing).
*   **Class System:** Choose your path—*Necromancer, Assassin, Mage, Tank,* or *Healer*—each with unique stat bonuses.
*   **Economy:** Earn Gold by completing quests. Create custom rewards in the **Item Shop** (e.g., "Watch a Movie").
*   **Visual Feedback:** High-end glassmorphism UI, SFX for leveling up, and "Shadow Monarch" aesthetics.

### 🧠 AI Integration (Gemini 2.0 Flash)
*   **Quest Analysis:** The AI evaluates your task input, assigns a difficulty Rank, and determines which Stat receives a buff.
*   **Shopkeeper:** The AI acts as a strict shopkeeper, appraising your custom rewards and assigning a Gold cost based on real-world luxury value.
*   **Intel Analysis:** Summarizes your Gmail inbox to distinguish "Signals" (Important) from "Noise".
*   **Gemini Live Voice:** Talk to "The System" naturally via microphone. It can create quests, read your calendar, and analyze your performance in real-time.

### 🔗 Google Workspace Sync
*   **Calendar Sync:** Bi-directional sync. Events appear as timed quests.
*   **Tasks Integration:** System quests are pushed to Google Tasks for mobile tracking.
*   **Gmail Signals:** Reads unread emails and alerts you to urgent communications.

---

## 🛠️ Technical Stack

### Frontend
*   **Framework:** React 19 (Vite)
*   **Styling:** Tailwind CSS (Custom "System Purple" Theme)
*   **Visualization:** Recharts (Radar/Bar Charts)
*   **Icons:** Lucide React
*   **PWA:** Progressive Web App capable

### Backend & Services
*   **Database & Auth:** Supabase (PostgreSQL, Row Level Security)
*   **AI Engine:** Google Gemini API (`@google/genai`)
*   **Integrations:** Google Calendar API, Tasks API, Gmail API

---

## ⚙️ Installation & Setup

### Prerequisites
1.  **Node.js** (v18 or higher)
2.  **Supabase Account**: Create a new project.
3.  **Google Cloud Project**: Enable Calendar, Tasks, and Gmail APIs. Create OAuth credentials.
4.  **Gemini API Key**: Get one from Google AI Studio.

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/awaken-system.git
cd awaken-system
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
Rename the example environment file and fill in your keys:
```bash
cp .env.example .env
```
Open `.env` and fill in the following:
*   `VITE_GEMINI_API_KEY`: Your Gemini API Key.
*   `VITE_GROQ_API_KEY`: (Optional) Fallback AI key.
*   `VITE_SUPABASE_URL`: Your Supabase Project URL.
*   `VITE_SUPABASE_ANON_KEY`: Your Supabase Public Anon Key.

### 4. Database Setup
1.  Go to your Supabase Project Dashboard.
2.  Navigate to the **SQL Editor**.
3.  Open the `db_schema.sql` file from this repository.
4.  Copy its contents and run functionality in the SQL query editor to set up tables and RLS policies.

### 5. Run Locally
Start the development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

### 6. Build for Production
To create a production-ready build:
```bash
npm run build
```
The output will be in the `dist` folder.

---

## 🚀 Deployment

### Deploy to Vercel

The easiest way to deploy this app is with [Vercel](https://vercel.com).

1.  **Push your code to GitHub.**
2.  **Log in to Vercel** and click **"Add New Project"**.
3.  **Import your repository.**
4.  **Configure Environment Variables:**
    In the "Environment Variables" section of the import step (or in Settings later), add these keys:
    *   `VITE_GEMINI_API_KEY`
    *   `VITE_GROQ_API_KEY`
    *   `VITE_SUPABASE_URL`
    *   `VITE_SUPABASE_ANON_KEY`
5.  **Click Deploy.** Vercel will automatically detect the Vite configuration and build the application.

---

## 📄 License

This project is open source and available under the **MIT License**.

```text
MIT License

Copyright (c) 2024 Level Up System Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

<div align="center">
  <sub>Built with 💜 by The System Architects</sub>
</div>