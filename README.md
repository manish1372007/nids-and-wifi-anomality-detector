# NIDS - Security Operations Center

**AI and Machine Learning-Based Synthetic Cybersecurity Decision Support System**

## Table of Contents

- [Project Overview](#1-project-overview)
- [Problem Statement](#2-problem-statement)
- [Objectives](#3-objectives)
- [Main Modules](#4-main-modules)
- [Fake Wi-Fi Detection](#fake-wi-fi-detection)
- [Machine Learning Component](#5-machine-learning-component)
- [Rule-Based Risk Analysis](#6-rule-based-risk-analysis)
- [System Workflow](#7-system-workflow)
- [Technology Stack](#8-technology-stack)
- [Installation and Setup](#installation-and-setup)
- [Project Structure](#project-structure)
- [Testing](#9-testing)
- [Security and Ethical Considerations](#10-security-and-ethical-considerations)
- [Limitations](#11-limitations)
- [Future Enhancements](#12-future-enhancements)
- [Deployment](#13-deployment)
- [Academic Scope](#14-academic-scope)
- [Conclusion](#15-conclusion)

## 1. Project Overview

NIDS is a web-based cybersecurity decision-support system designed to assist security analysts in detecting potential threats, assessing security risks, and selecting appropriate defensive responses.

The system combines:

Rule-based cybersecurity analysis
Risk scoring
A TensorFlow.js neural-network classifier
Synthetic cybersecurity threat generation
Risk analysis
Defensive mitigation recommendations
Security event history
AI-assisted security explanations

The system is designed as an academic cybersecurity simulation and decision-support prototype. It does not perform real-world network attacks or automatically modify external systems.

2. Problem Statement

Modern cybersecurity environments generate large numbers of security events. Manually examining every event can make it difficult for analysts to quickly identify potentially dangerous activity.

This project addresses the problem by providing a centralized system that can:

Analyze security events.
Calculate a risk score.
Classify events using a machine-learning model.
Identify important risk factors.
Provide defensive mitigation recommendations.
Maintain a history of analyzed events.
Present security information through an interactive dashboard.
3. Objectives

The main objectives are:

Detect potential cybersecurity threats.
Calculate a numerical risk score for detected events.
Classify events as normal or anomalous using machine learning.
Generate synthetic cybersecurity scenarios for testing.
Provide security analysts with decision-support information.
Recommend defensive responses.
Visualize security activity through a dashboard.
Demonstrate the application of AI/ML techniques in cybersecurity.
4. Main Modules
Dashboard

Provides an overview of the security environment, including:

Active threats
Threats blocked
Average risk score
Resolved events
Threat activity
Recent security events
Threat Detection

Accepts security-event information such as:

Event type
Source IP
Destination IP
Ports
Failed login attempts
Event frequency
Asset criticality
Event description

The system then performs rule-based analysis and ML classification.

Risk Analysis

Provides:

Overall risk score
Severity level
Threat category
Risk factors
Confidence
ML classification
Anomaly probability
Recommended response
Mitigation Center

Displays defensive recommendations based on the detected threat.

The mitigation functionality is simulation/decision support only and does not perform real network or system modifications.

AI Security Assistant

Provides a concise explanation of the current security analysis, including the detected threat, risk score, ML result, and recommended defensive action.

Synthetic Threat Generator

Generates simulated cybersecurity events such as:

Brute-force attacks
Port scanning
Phishing
Malware
Suspicious network activity
SQL injection

These scenarios are used for testing and demonstration.

Event History

Maintains recently analyzed security events during the current application session.

## Fake Wi-Fi Detection

The Fake Wi-Fi Detection module provides a separate sidebar option for demonstrating rogue wireless access-point detection.

It can:

- Display fictional Wi-Fi networks and signal details.
- Assign synthetic signal strength, channel, encryption, BSSID, and risk values.
- Detect open or suspicious fake access points.
- Automatically change fake signals to a simulated blocked status.
- Publish detection alerts to the floating NIDS voice assistant.
- Speak fake Wi-Fi detection and blocking alerts using browser text-to-speech.
- Allow the alert to remain visible when simulated auto-blocking is disabled.

This feature does not scan real nearby networks, detect real rogue access points, disconnect devices, or control a Wi-Fi adapter. All signals and blocking actions are generated inside the application for safe demonstration.

5. Machine Learning Component

NIDS uses TensorFlow.js to run a neural-network classifier directly in the web application.

The model uses four main input features:

Failed login attempts
Event frequency
Destination port
Asset criticality

The features are normalized before being passed to the neural network.

The model contains:

Input layer
Dense hidden layer with 12 neurons
Dense hidden layer with 8 neurons
Sigmoid output layer

The output represents the probability that an event belongs to the anomalous class.

ML Training Data

The project uses synthetically generated cybersecurity examples consisting of normal and anomalous examples.

This makes the system suitable for academic demonstration without requiring access to confidential or operational cybersecurity data.

Important Limitation

The ML model is a supervised neural-network classifier trained on synthetic cybersecurity data.

Its evaluation results should therefore be interpreted as synthetic test performance, not as evidence of real-world cybersecurity detection accuracy.

6. Rule-Based Risk Analysis

The system also uses a rule-based scoring engine.

Risk assessment considers factors such as:

Threat severity
Failed login attempts
Event frequency
Asset criticality
Threat confidence
Suspicious activity indicators

The resulting score is converted into a severity classification such as:

Low
Moderate
Medium
High
Critical

Using both rule-based analysis and ML classification allows the system to present multiple indicators to support cybersecurity decision-making.

7. System Workflow
User / Security Analyst
          ↓
    Security Event
          ↓
   Threat Detection
          ↓
 ┌────────┴────────┐
 ↓                 ↓
Rule-Based       ML Model
Analysis         (TensorFlow.js)
 ↓                 ↓
Risk Score       ML Classification
 └────────┬────────┘
          ↓
     Risk Analysis
          ↓
  Decision Support
          ↓
 ┌────────┼─────────┐
 ↓        ↓         ↓
Mitigation AI       Event
Center   Assistant  History
          ↓
       Dashboard
8. Technology Stack
Frontend
React
TypeScript
Vite
Tailwind CSS
Lucide React
Machine Learning
TensorFlow.js
Neural-network classification
Synthetic training data
Development
Node.js
npm
Git
GitHub
Deployment
Vercel
9. Testing

The system was tested using different synthetic cybersecurity scenarios.

Example: Brute Force

High-risk input containing repeated failed login attempts, high event frequency, SSH destination port, and critical asset classification produces a high/critical risk result and anomalous ML classification.

Example: Normal HTTPS Traffic

A low-frequency HTTPS event with minimal failed login attempts and low asset criticality produces a low-risk result and normal ML classification.

Example: SQL Injection

A simulated database attack scenario can be used to test the SQL injection detection and risk-analysis workflow.

10. Security and Ethical Considerations

NIDS is designed for defensive cybersecurity education and decision support.

The system:

Uses synthetic security events.
Does not perform real attacks.
Does not attempt to compromise systems.
Does not automatically modify external infrastructure.
Provides simulated defensive recommendations.

This makes the project suitable for academic demonstration and cybersecurity learning.

11. Limitations

The current prototype has several limitations:

ML training data is synthetic.
The ML model has not been validated against a large real-world cybersecurity dataset.
The application does not directly collect live network traffic.
Fake Wi-Fi Detection generates fictional wireless signals and does not control real networks or adapters.
Mitigation actions are simulated recommendations rather than real infrastructure changes.
Event history is session-based rather than backed by a production database.
The ML classifier should not be treated as a production-grade intrusion detection system.
12. Future Enhancements

Potential future improvements include:

Integration with real cybersecurity datasets.
Real-time network-event ingestion.
Database-backed event storage.
Real wireless adapter integration and validated rogue access-point detection.
User authentication and role-based access.
Advanced anomaly detection models.
Explainable AI techniques.
Integration with SIEM platforms.
Real-time alert notifications.
Production-grade security monitoring.
13. Deployment

The application is deployed using Vercel.

The source code is maintained in GitHub, while Vercel provides the publicly accessible web deployment.

The deployment workflow is:

Developer
    ↓
GitHub Repository
    ↓
Vercel
    ↓
Production Web Application
14. Academic Scope

NIDS demonstrates how software engineering, cybersecurity, risk assessment, artificial intelligence, and machine learning can be combined into a single decision-support application.

The project focuses on demonstrating the complete workflow from:

Threat Detection → Risk Assessment → ML Classification → Decision Support → Defensive Recommendation

rather than replacing professional cybersecurity monitoring systems.

## Installation and Setup

### Prerequisites

- Node.js
- npm
- A modern web browser

### Steps

```bash
npm install
npm run dev
```

Open the local URL displayed by Vite, usually `http://localhost:5173`.

### Available Scripts

```bash
npm run dev       # Start the development server
npm run build     # Create a production build
npm run preview   # Preview the production build
npm run lint      # Run ESLint
npm run typecheck # Run TypeScript type checking
```

## Project Structure

```text
src/
├── App.tsx                     # Application navigation and shared state
├── components/
│   ├── charts/                 # Dashboard charts
│   ├── layout/                 # Sidebar and top bar
│   ├── risk/                   # Risk display components
│   ├── synthetic/              # Threat generator visuals
│   ├── threats/                # Threat analysis components
│   └── ui/                     # Reusable interface components
├── context/                    # Shared analysis context
├── data/                       # Demo and dashboard data
├── pages/                      # Main application pages
├── services/
│   ├── csvExport.ts
│   ├── mlAnomalyDetector.ts
│   ├── riskAssessment.ts
│   ├── syntheticGenerator.ts
│   └── threatAnalysis.ts
└── types/                      # TypeScript interfaces and types
```

## 15. Conclusion

NIDS provides an interactive cybersecurity decision-support environment that combines rule-based threat analysis with a TensorFlow.js machine-learning classifier.

By using synthetic cybersecurity scenarios, the system demonstrates how AI and machine learning can assist with threat classification, risk assessment, and defensive decision-making in a safe academic environment.