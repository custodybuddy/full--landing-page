Report An Incident feature. This feature is designed to allow users to input a raw, emotional narrative of a co-parenting incident and convert it into a professional, objective, court-ready document using AI.
1. The Core UI Components (components/report-incident/)
These components handle the visual interface and user interaction.
ReportAnIncident.tsx (The Input Form)
This is the entry point for the modal. It manages the form where the user inputs raw data.
Dynamic Form Handling: It captures the Narrative, Jurisdiction, Date, and Location.
Party Management: It features a sophisticated selection system for "Other Parties Involved" and "Children Present." It includes predefined checkboxes (e.g., "Ex-spouse", "Child A") but also allows users to type and add custom names dynamically.
Validation: It ensures required fields (Narrative, Jurisdiction, Date, Parties) are filled before enabling the "Generate" button.
State Connection: It pushes all user inputs directly to the IncidentReportContext via the useIncidentReportActions hook.
Conditional Rendering: If a report has been successfully generated (reportResponse exists), it hides the form and renders <ReportResult /> instead.
ReportResult.tsx (The Output Display)
This component renders the AI-generated JSON data into a readable, styled report.
Severity Styling: It dynamically changes colors (Green/Yellow/Red) based on the AI-determined severity rating (Low/Medium/High).
Feature Rich Toolbar:
Text-to-Speech: Uses useTextToSpeech to read the report aloud to the user.
Text Sizing: Uses useTextSizer to improve readability for visually impaired users.
Export Options: Includes functionality to export the report as a PDF (using html2canvas + jspdf) or a raw Text File (.txt).
Markdown Rendering: Uses markdownParser to safely render the HTML/Markdown content returned by the AI (e.g., bolding legal terms, lists).
TagInput.tsx
Function: A reusable component designed to handle "tag" style inputs (typing text and pressing Enter to create a chip/tag).
Usage: While present in the folder, the current version of ReportAnIncident.tsx implements its own custom logic for adding parties/children rather than importing this component directly. It appears to be a utility component available for future refactoring or other parts of the app.
2. State Management (contexts/ & hooks/)
The app uses the Context API to manage state, ensuring the form data persists even if the user closes and re-opens the modal (until they explicitly reset).
IncidentReportContext.tsx
State: Holds the incidentData (the form inputs), isLoading status, error messages, and the final reportResponse.
Actions:
handleGenerateReport: This is the bridge between the UI and the AI. It validates inputs, sets the loading state, calls the API, and updates the state with the result.
reset: Clears the form and results to start fresh.
useIncidentReporter.ts
Function: A custom hook that exposes the Context state and actions. It prevents the need to import useContext and the Context object in every component, providing a cleaner API (useIncidentReportState, useIncidentReportActions).
3. The AI Logic (services/, prompts.ts, types/)
This is the "brain" of the feature.
prompts.ts (incidentReportSystemPrompt)
This file contains the specific instructions sent to the Gemini model. It instructs the AI to:
Act as a legal documentation specialist.
Objective Tone: Strip out emotional language from the user's narrative.
Severity Assessment: Analyze the facts to assign a severity rating (Low/Medium/High) and justify it.
Legal Insights: Provide general legal context based on the specific Jurisdiction provided by the user.
services/geminiService.ts (generateIncidentReport)
Data Preparation: It constructs a text prompt combining the structured data (Date, Location, Parties) with the unstructured User Narrative.
API Call: It calls ai.models.generateContent using the gemini-2.5-flash model.
Structured Output: It enforces responseMimeType: "application/json" and passes the IncidentReportSchema to ensure the AI returns valid JSON, not just plain text.
types/ai.ts
Defines the TypeScript interfaces (IncidentData, IncidentReport) and the Gemini Schema (IncidentReportSchema) to ensure type safety throughout the data flow.
Summary of Data Flow
User opens the modal and types a story into ReportAnIncident.tsx.
Data is stored in IncidentReportContext.
User clicks "Generate Report".
handleGenerateReport calls geminiService.generateIncidentReport.
Gemini AI processes the narrative against incidentReportSystemPrompt.
JSON Response is returned and stored in Context.
UI switches to ReportResult.tsx to display the professional report.
User can then export (PDF/TXT) or listen to the report.
