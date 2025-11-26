import { Type } from '@google/genai';

export type Persona = 'Strategic Advisor' | 'Strict but Fair' | 'Empathetic Listener';

export type ToneOption =
  | "BIFF"
  | "Grey Rock"
  | "Friendly Assertive"
  | "Professional (for Lawyers)"
  | "Passive (not recommended)"
  | "Passive-Aggressive (not recommended)"
  | "Aggressive (not recommended)";

export interface JargonItem {
  term: string;
  context: string;
}

export interface EmailAnalysis {
    tone: string;
    summary: string;
    key_demands: string[];
    legal_jargon: JargonItem[];
}
  
export interface EmailDrafts {
    biff: string;
    greyRock: string;
    friendlyAssertive: string;
}
  
export interface EmailBuddyResponse {
    analysis: EmailAnalysis;
    drafts: EmailDrafts;
}

export interface CaseAnalysisReport {
    documentTypes: { type: string; source: string; }[];
    summary: string;
    keyClauses: { clause: string; explanation: string; source: string; }[];
    discrepancies: { description: string; sources: string[]; }[];
    legalJargon: { term: string; explanation: string; }[];
    actionItems: { item: string; deadline?: string; source: string; }[];
    suggestedNextSteps: string;
    strategicCommunication?: {
        recommendation: string;
        draftEmail: string;
    };
    disclaimer: string;
}

export type IncidentCategory = 
    | 'Communication Issue'
    | 'Schedule Violation'
    | 'Financial Dispute'
    | 'Child Safety Concern'
    | 'Parental Alienation'
    | 'Legal/Court Matter'
    | 'Other';

export interface IncidentData {
    narrative: string;
    jurisdiction: string;
    incidentDate: string;
    otherPartiesInvolved: string[];
    childrenPresent: string[];
    location: string;
}

export interface IncidentReport {
    title: string;
    category: IncidentCategory;
    severity: 'Low' | 'Medium' | 'High';
    severityJustification: string;
    professionalSummary: string;
    observedImpact: string;
    legalInsights: string;
    sources: string[];
    aiNotes: string;
}


// --- Gemini Response Schemas ---

export const CaseAnalysisReportSchema = {
    type: Type.OBJECT,
    description: "A comprehensive analysis of legal and quasi-legal documents for a family law case.",
    properties: {
        documentTypes: { type: Type.ARRAY, description: "List of identified document types and their source filenames.", items: { type: Type.OBJECT, properties: { type: { type: Type.STRING }, source: { type: Type.STRING } } } },
        summary: { type: Type.STRING, description: "A concise, plain English summary of the documents' main purpose." },
        keyClauses: { type: Type.ARRAY, description: "Critical obligations or rules extracted from the documents.", items: { type: Type.OBJECT, properties: { clause: { type: Type.STRING }, explanation: { type: Type.STRING }, source: { type: Type.STRING } } } },
        discrepancies: { type: Type.ARRAY, description: "Conflicts or inconsistencies found between the provided documents.", items: { type: Type.OBJECT, properties: { description: { type: Type.STRING }, sources: { type: Type.ARRAY, items: { type: Type.STRING } } } } },
        legalJargon: { type: Type.ARRAY, description: "Legal terms identified in the text and their simple explanations.", items: { type: Type.OBJECT, properties: { term: { type: Type.STRING }, explanation: { type: Type.STRING } } } },
        actionItems: { type: Type.ARRAY, description: "A list of deadlines or required actions for the user.", items: { type: Type.OBJECT, properties: { item: { type: Type.STRING }, deadline: { type: Type.STRING }, source: { type: Type.STRING } } } },
        suggestedNextSteps: { type: Type.STRING, description: "Actionable next steps for the user based on the analysis." },
        strategicCommunication: { type: Type.OBJECT, description: "A recommended BIFF-style email to send for clarification if needed. Omit if not necessary.", properties: { recommendation: { type: Type.STRING }, draftEmail: { type: Type.STRING } } },
        disclaimer: { type: Type.STRING, description: "The mandatory legal disclaimer." }
    }
};

export const EmailBuddyResponseSchema = {
    type: Type.OBJECT,
    description: "Analysis of a high-conflict email and three generated draft responses.",
    properties: {
        analysis: { type: Type.OBJECT, properties: {
            tone: { type: Type.STRING, description: "A brief, descriptive label for the overall tone." },
            summary: { type: Type.STRING, description: "A one-sentence summary of the email's main purpose." },
            key_demands: { type: Type.ARRAY, description: "A list of clear, actionable demands or questions made in the email.", items: { type: Type.STRING } },
            legal_jargon: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { term: { type: Type.STRING }, context: { type: Type.STRING } } } }
        }},
        drafts: { type: Type.OBJECT, properties: {
            biff: { type: Type.STRING, description: "A draft written following the BIFF method (Brief, Informative, Friendly, Firm)." },
            greyRock: { type: Type.STRING, description: "A draft written following the Grey Rock method (brief, factual, non-engaging)." },
            friendlyAssertive: { type: Type.STRING, description: "A draft written in a polite but firm tone." }
        }}
    }
};

export const JargonExplanationSchema = {
    type: Type.OBJECT,
    description: "A simple explanation of a legal term and a suggested question to ask for clarification.",
    properties: {
        explanation: { type: Type.STRING, description: "A clear, simple explanation of the legal term." },
        suggested_question: { type: Type.STRING, description: "A polite, BIFF-style question the user can send to ask for clarification." }
    }
};

export const IncidentReportSchema = {
    type: Type.OBJECT,
    description: "A structured, objective report generated from a user's narrative of a co-parenting incident.",
    properties: {
        title: { type: Type.STRING, description: "A brief, descriptive, and neutral title for the incident." },
        category: { type: Type.STRING, description: "The most fitting category for the incident." },
        severity: { type: Type.STRING, description: "A severity rating of 'Low', 'Medium', or 'High'." },
        severityJustification: { type: Type.STRING, description: "A concise explanation for the severity rating." },
        professionalSummary: { type: Type.STRING, description: "An objective summary of the incident, removing emotional language." },
        observedImpact: { type: Type.STRING, description: "Analysis of the potential or observed impact on the children involved." },
        legalInsights: { type: Type.STRING, description: "Informational insights referencing relevant family law principles for the specified jurisdiction." },
        sources: { type: Type.ARRAY, description: "A list of credible legal or informational websites relevant to the jurisdiction.", items: { type: Type.STRING } },
        aiNotes: { type: Type.STRING, description: "Actionable recommendations for the user on what to document further." }
    }
};