import { GoogleGenAI, Part } from "@google/genai";
import { blobToBase64, pdfToText } from '../utils/fileUtils';
import {
    caseAnalysisSystemPrompt,
    emailAnalyzerAndDrafterSystemPrompt,
    jargonExplanationSystemPrompt,
    incidentReportSystemPrompt
} from '../prompts';
import { 
    CaseAnalysisReport, 
    EmailBuddyResponse, 
    IncidentReport, 
    IncidentData,
    CaseAnalysisReportSchema,
    EmailBuddyResponseSchema,
    JargonExplanationSchema,
    IncidentReportSchema
} from '../types/ai';

// 1. Client Initialization
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// 2. Core Function
/**
 * A generic function to call the Gemini API and parse the JSON response.
 * @param systemInstruction The system-level instruction for the AI.
 * @param userPrompt The user's prompt, can be text or rich content parts.
 * @param responseSchema The schema to enforce for the JSON response.
 * @returns The parsed JSON response.
 */
const generateAndParseJson = async <T>(
    systemInstruction: string,
    userPrompt: string | Part[],
    responseSchema: any
): Promise<T> => {
    try {
        const model = 'gemini-2.5-flash';
        const parts = Array.isArray(userPrompt) ? userPrompt : [{ text: userPrompt }];

        const response = await ai.models.generateContent({
            model: model,
            contents: { role: 'user', parts: parts },
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            },
        });

        const jsonStr = response.text.trim();
        if (!jsonStr) {
            throw new Error("AI returned an empty response.");
        }
        
        return JSON.parse(jsonStr) as T;

    } catch (error: any) {
        console.error("Gemini API call failed:", error);
        // Check for specific Gemini-related errors if possible, otherwise generalize.
        if (error.message.includes('JSON')) {
             throw new Error("AI returned an invalid response format. Please try again.");
        }
        if (error.message.includes('quota')) {
            throw new Error('The AI service has reached its usage limit. Please try again later.');
        }
        throw new Error(`AI service error: ${error.message}`);
    }
};

// 3. Feature Implementations

// --- Case Analysis Tool ---

/**
 * Prepares content parts from files and text for the Gemini API.
 * Converts images to base64 and extracts text from PDFs.
 */
export const prepareContentParts = async (files: File[], text: string): Promise<Part[]> => {
    const parts: Part[] = [];

    for (const file of files) {
        if (file.type.startsWith('image/')) {
            parts.push({ text: `--- START OF DOCUMENT: ${file.name} ---` });
            const base64Data = await blobToBase64(file);
            parts.push({
                inlineData: {
                    mimeType: file.type,
                    data: base64Data
                }
            });
            parts.push({ text: `--- END OF DOCUMENT: ${file.name} ---` });
        } else if (file.type === 'application/pdf') {
            const pdfText = await pdfToText(file);
            parts.push({ text: `--- START OF DOCUMENT: ${file.name} ---\n${pdfText}\n--- END OF DOCUMENT: ${file.name} ---` });
        }
    }

    if (text.trim()) {
        parts.push({ text: `--- START OF PASTED TEXT ---\n${text}\n--- END OF PASTED TEXT ---` });
    }

    return parts;
};

/**
 * Calls the Gemini API to analyze case documents.
 */
export const analyzeCaseDocuments = async (contentParts: Part[], systemInstruction: string): Promise<CaseAnalysisReport> => {
    return generateAndParseJson<CaseAnalysisReport>(systemInstruction, contentParts, CaseAnalysisReportSchema);
};

// --- Email Law Buddy ---

/**
 * Calls the Gemini API to analyze an email and draft responses.
 */
export const analyzeAndDraftEmailResponses = (receivedEmail: string): Promise<EmailBuddyResponse> => {
    return generateAndParseJson<EmailBuddyResponse>(
        emailAnalyzerAndDrafterSystemPrompt, 
        receivedEmail,
        EmailBuddyResponseSchema
    );
};

/**
 * Calls the Gemini API to explain a legal term.
 */
export const explainJargon = (term: string, context: string): Promise<{ explanation: string; suggested_question: string; }> => {
    const prompt = `Term: "${term}"\nContext: "${context}"`;
    return generateAndParseJson<{ explanation: string; suggested_question: string; }>(
        jargonExplanationSystemPrompt, 
        prompt,
        JargonExplanationSchema
    );
};

// --- Incident Reporter ---

/**
 * Calls the Gemini API to generate an incident report.
 */
export const generateIncidentReport = (data: IncidentData): Promise<IncidentReport> => {
    const prompt = `
        **Jurisdiction:** ${data.jurisdiction}
        **Incident Date:** ${data.incidentDate}
        **Location:** ${data.location || 'Not specified'}
        **Other Parties Involved:** ${data.otherPartiesInvolved.join(', ') || 'None specified'}
        **Children Present/Affected:** ${data.childrenPresent.join(', ') || 'None specified'}

        **User's Narrative:**
        ${data.narrative}
    `;

    return generateAndParseJson<IncidentReport>(
        incidentReportSystemPrompt,
        prompt,
        IncidentReportSchema
    );
};
