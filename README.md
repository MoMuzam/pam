
#Overview
<img width="2634" height="1630" alt="image" src="https://github.com/user-attachments/assets/4fb51a75-3a10-48c5-a06e-dd4ef9439e9b" />

PAM is a personal AI assistant with a HUD-style interface, built to explore what a fully local, always-available assistant could look like — inspired by JARVIS from Iron Man. It runs local LLMs via Ollama, speaks using macOS's native say command, and surfaces real system telemetry (CPU, RAM, battery) directly in the interface. Features HUD-style interface built in React, running in-browser (Safari) Local LLM inference via Ollama — no external API dependency Native voice output using macOS say (no browser TTS) Live system stats (CPU, RAM, battery) via the systeminformation package Express backend bridging the frontend to Ollama and system data

Tech Stack Layer Technology Frontend React (HUD interface) Backend Node.js + Express (port 3001) Inference Ollama Voice macOS say command System Info systeminformation npm package

Local models used: pam:latest, llama3.1:latest, dolphin-mistral:latest, qwen2.5-coder:7b, llama3.2:latest

Prerequisites macOS (uses the native say command for voice) Ollama installed, with the models above pulled Node.js Setup bash

#Clone the repo
git clone https://github.com/MoMuzam/pam.git cd pam

#Install dependencies
npm install

pull required Ollama models (if not already installed)
ollama pull llama3.1 ollama pull dolphin-mistral ollama pull qwen2.5-coder:7b ollama pull llama3.2

#Start PAM

# PAM (Polymathic AI Model)
# Overview
PAM is a personal AI assistant with a HUD-style interface, built to explore what a fully local, always-available assistant could look like — inspired by JARVIS from Iron Man. It runs local LLMs via Ollama, speaks using macOS's native say command, and surfaces real system telemetry (CPU, RAM, battery) directly in the interface.
Features
🖥️ HUD-style interface built in React, running in-browser (Safari)
🧠 Local LLM inference via Ollama — no external API dependency
🗣️ Native voice output using macOS say (no browser TTS)
📊 Live system stats (CPU, RAM, battery) via the systeminformation package
🔌 Express backend bridging the frontend to Ollama and system data
<!-- Add new bullet(s) here once the ML feature (e.g. intent classification / embeddings search) ships -->
Tech Stack
Layer	Technology
Frontend	React (HUD interface)
Backend	Node.js + Express (port 3001)
Inference	Ollama
Voice	macOS say command
System Info	systeminformation npm package

Local models used: pam:latest, llama3.1:latest, dolphin-mistral:latest, qwen2.5-coder:7b, llama3.2:latest

Prerequisites
macOS (uses the native say command for voice)
Ollama installed, with the models above pulled
Node.js
Setup
bash
# Clone the repo
git clone https://github.com/MoMuzam/pam.git
cd pam

# Install dependencies
npm install

# pull required Ollama models (if not already installed)
ollama pull llama3.1
ollama pull dolphin-mistral
ollama pull qwen2.5-coder:7b
ollama pull llama3.2

# Start PAM

./StartPAM.command

Then open Safari and go to http://localhost:3000.

Roadmap Add ML-based intent classification for smarter command routing Explore local embeddings search over personal notes/files (RAG)

#Why PAM?

Built as a hands-on project to learn full-stack development and applied AI/ML — going from "chatting with an AI" to actually building and shipping one.

Roadmap
 Add ML-based intent classification for smarter command routing
 Explore local embeddings search over personal notes/files (RAG)
 
Why PAM?

Built as a hands-on project to learn full-stack development and applied AI/ML — going from "chatting with an AI" to actually building and shipping one.
