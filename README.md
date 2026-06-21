# Trao AI Travel Control Platform

Trao AI Travel Control is a production-ready, secure, full-stack multi-user AI Travel Itinerary Orchestrator built using Next.js (App Router Layout), Express.js, Node.js, and MongoDB Atlas. 

The platform enables users to securely authenticate, generate schema-compliant comprehensive travel schedules via the Google Gemini LLM engine, track live budget metrics across financial ledgers, and interact with a dynamic, weather-aware packing assistant framework.

---

## Tech Stack & Architectural Justifications

- **Frontend Interface:** Built using **Next.js** styled with **Tailwind CSS** and managed with **TypeScript**. The App Router paradigm was implemented to ensure rapid page transitions and lean, component-driven client architecture.
- **Backend Infrastructure:** A modular **Node.js** application built over **Express.js**. Separation of concerns is heavily enforced across specific configurations, authentication wrappers, database models, business logic controllers, and mount routers.
- **Database Architecture:** Hosted via a cloud-based **MongoDB Atlas** cluster interacted with via the **Mongoose ODM**. Nested schema arrays optimize sub-document manipulation speeds.
- **AI Core Orchestrator:** Powered by Google's **Gemini 2.5 Flash** model via Google AI Studio. It was chosen for its rapid token processing speed and consistent structural adherence to complex application/json MIME layouts.

---

## Security & Strict Data Isolation Approach

Data isolation is a hard requirement for this system to prevent cross-tenant information leaks:
1. **Stateless Sessions:** User onboarding is handled via hashed passwords using `bcryptjs` and verified session keys distributed via **JSON Web Tokens (JWT)**.
2. **Relational Enclave Checks:** The `Trip` database schema enforces relational binding by requiring a strict Mongoose `ObjectId` reference to a unique `User` profile. 
3. **Protected Middleware Passports:** Private routes route through a custom verification middleware (`auth.js`). This layer extracts the verified session token, decodes the encrypted user identity payload, and binds it straight into the active request framework as `req.user.id`.
4. **Isolating Queries:** Database queries look up documents *only* when the owner matching condition is met:
   ```javascript
   // Absolute isolation enforcement example
   const updatedTrip = await Trip.findOneAndUpdate(
     { _id: req.params.id, userId: req.user.id }, // Must match BOTH conditions
     req.body,
     { new: true }
   );


## Creative Feature: Weather-Aware Packing Assistant

Why Was It Built?
Travelers consistently face analytical friction when mapping personal gear lists against the seasonal climate variances of their targets and specific scheduled itinerary activities.

Problem Solved & Engineering Implementation:
This custom engine utilizes system-engineered prompts to direct the Gemini API to analyze target destination climates alongside traveler duration metrics. It outputs a structured, responsive grid segment array split across:

Documents (Passports, Visas, Enclave papers)

Clothing (Climate-specific apparel matching the local environment variables)

Gear (Universal adapters, technical charging bricks, specific outdoor tools)

Travelers can explicitly interact with individual gear check-boxes. This actions instant array mutations that update sub-document field variables live in MongoDB, keeping client and database state consistent.

## Local Installation & Configuration Setup
1. Backend Engine Configuration
    Change into the backend workspace directory: cd backend
    Install production dependency matrices: npm install
    Initialize a .env deployment credential vault file in the root of the /backend folder containing:
        PORT=5000
        MONGO_URI=your_mongodb_atlas_connection_string
        JWT_SECRET=your_randomly_generated_secure_jwt_string
        GEMINI_API_KEY=your_google_ai_studio_api_token
    Fire up the development environment live daemon: npm run dev

2. Frontend Interface Configuration
    Change into the frontend workspace directory: cd ../frontend
    Install client modules: npm install
    Compile and execute the local development page routing engine: npm run dev
    Open your web browser and target: http://localhost:3000

## Key Validation & Testing Check-points
To guarantee full architectural integrity before submitting, ensure the following integration milestones pass:

Route Protection (HTTP 401): Point a client request directly to http://localhost:5000/api/trips without injecting an Authorization Bearer header. The system must block access and return a malformed token error payload.

LLM JSON Stability: Submit complex destination requests. The implementation strips away any potential markdown wrappers (```json tags) to prevent JSON parse breakdown crashes.

Responsive Layout Check: Resize your browser viewport to verify that Tailwind's flexible parameters cleanly scale the financial costs matrix grid and dual control columns for complete mobile interface compatibility.


