import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { Transaction } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // This is a placeholder check. In a real environment, API_KEY is expected to be set.
  console.warn("API_KEY environment variable not set. Gemini API calls will fail.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const transactionSchema = {
    type: Type.OBJECT,
    properties: {
        id: { type: Type.STRING, description: 'A unique identifier for the transaction (e.g., uuid).' },
        date: { type: Type.STRING, description: 'The transaction date in ISO 8601 format (YYYY-MM-DD).' },
        tpeNumber: { type: Type.STRING, description: 'The TPE (Terminal de Paiement Électronique) number.' },
        invoiceNumber: { type: Type.STRING, description: 'The invoice or receipt number.' },
        stan: { type: Type.STRING, description: 'The STAN (System Trace Audit Number).' },
        cardType: { type: Type.STRING, description: 'The type of card used, "V" for Visa or "M" for Mastercard.' },
        localInternational: { type: Type.STRING, description: 'Indicates if the transaction is "L" (Local) or "I" (International).' },
        maskedCardNumber: { type: Type.STRING, description: 'The masked card number (e.g., 5555********1234).' },
        amountTTC: { type: Type.NUMBER, description: 'The total amount including tax (Toutes Taxes Comprises).' },
        commissionHT: { type: Type.NUMBER, description: 'The commission amount before tax (Hors Taxes).' },
        tvaCommission: { type: Type.NUMBER, description: 'The VAT on the commission (Taxe sur la Valeur Ajoutée).' },
        netAmount: { type: Type.NUMBER, description: 'The net amount received after deductions.' },
        status: { type: Type.STRING, description: 'The initial status of the transaction, should be "pending".' },
        extractedAt: { type: Type.STRING, description: 'The timestamp of extraction in ISO 8601 format.' },
    },
    required: [
        'id', 'date', 'tpeNumber', 'invoiceNumber', 'stan', 'cardType', 'localInternational', 
        'maskedCardNumber', 'amountTTC', 'commissionHT', 'tvaCommission', 'netAmount', 'status', 'extractedAt'
    ]
};

/**
 * A wrapper for the Gemini API call that includes a retry mechanism with exponential backoff.
 * This helps make the application more resilient to transient network errors.
 */
const generateContentWithRetry = async (
    payload: { model: string; contents: any; config: any; },
    maxRetries = 3
): Promise<GenerateContentResponse> => {
    let lastError: unknown;
    for (let attempt = 0; attempt < maxRetries; attempt++) {
        try {
            const response = await ai.models.generateContent(payload);
            return response; // Success
        } catch (error) {
            lastError = error;
            console.warn(`Attempt ${attempt + 1} of ${maxRetries} failed. Retrying in ${2 ** attempt}s...`, error);
            if (attempt < maxRetries - 1) {
                // Exponential backoff delay
                await new Promise(resolve => setTimeout(resolve, 1000 * (2 ** attempt)));
            }
        }
    }
    throw lastError; // All retries failed
};


export const extractTransactionsFromPDF = async (fileBase64: string, mimeType: string): Promise<Transaction[]> => {
  const prompt = `You are an expert financial data extraction tool specializing in CMI (Centre Monétique Interbancaire) statements from Morocco.
  Analyze the provided CMI financial statement PDF. Extract all individual transaction data precisely.
  For each transaction, populate all fields as described in the provided schema.
  - Generate a UUID for the 'id'.
  - Set the 'status' to 'pending'.
  - Set 'extractedAt' to the current ISO timestamp.
  - Ensure all monetary values are parsed as numbers, not strings.

  **CRITICAL JSON FORMATTING RULES:**
  - The entire output MUST be a single, valid JSON array of objects.
  - All string values must be enclosed in double quotes.
  - Any double quote character (") that is part of a string's content MUST be escaped with a backslash (e.g., "some \\"quoted\\" text").
  - Any backslash character (\\) that is part of a string's content MUST be escaped with another backslash (e.g., "C:\\\\path\\\\to\\\\file").
  - Do not use single quotes for strings.
  - Do not include comments, trailing commas, or any text/markdown outside of the main JSON array structure.
  The output must be only the raw JSON array.`;

  // Fix: Declare jsonText outside the try block so it's accessible in the catch block for error logging.
  let jsonText = '';
  try {
    const payload = {
        model: 'gemini-2.5-flash',
        contents: {
            parts: [
                { text: prompt },
                {
                    inlineData: {
                        data: fileBase64,
                        mimeType: mimeType,
                    },
                },
            ],
        },
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.ARRAY,
                items: transactionSchema
            },
        },
    };

    const response = await generateContentWithRetry(payload);

    jsonText = response.text.trim();
    
    // 1. Strip markdown code fences if they exist.
    if (jsonText.startsWith("```json")) {
      jsonText = jsonText.substring(7, jsonText.lastIndexOf("```")).trim();
    } else if (jsonText.startsWith("```")) {
       jsonText = jsonText.substring(3, jsonText.lastIndexOf("```")).trim();
    }

    // 2. Find the start of the main JSON array.
    const startIndex = jsonText.indexOf('[');
    if (startIndex === -1) {
        console.error("Malformed response from Gemini, could not find JSON array start boundary:", jsonText);
        throw new Error("The AI model's response did not contain a valid JSON array.");
    }

    // 3. Handle potentially truncated JSON by attempting to recover a partial but valid array.
    let endIndex = jsonText.lastIndexOf(']');
    if (endIndex === -1 || endIndex < startIndex) {
        console.warn("Response from Gemini appears to be truncated (missing ']'). Attempting to recover partial data.");
        
        const lastBraceIndex = jsonText.lastIndexOf('}');
        if (lastBraceIndex > startIndex) {
            // We have at least one complete object.
            let recoveredText = jsonText.substring(startIndex, lastBraceIndex + 1);
            
            // Check for balanced braces to ensure we have a set of complete objects.
            const openBraces = (recoveredText.match(/{/g) || []).length;
            const closedBraces = (recoveredText.match(/}/g) || []).length;

            if (openBraces > 0 && openBraces === closedBraces) {
                // The structure is valid up to this point. Manually close the array.
                jsonText = recoveredText + ']';
                console.log("Successfully recovered a partial JSON array from a truncated response.");
            } else {
                console.error("Failed to recover truncated JSON, unbalanced braces found.", recoveredText);
                throw new Error("The AI model's response was truncated mid-transaction and could not be recovered.");
            }
        } else {
             console.error("Truncated response contains no complete JSON objects:", jsonText);
             throw new Error("The AI model's response was truncated and no complete transaction data could be recovered.");
        }
    } else {
      // Normal case: we found a start and end bracket.
      jsonText = jsonText.substring(startIndex, endIndex + 1);
    }
    
    // 4. Before parsing, replace all newline characters to prevent "unterminated string" errors.
    jsonText = jsonText.replace(/(\r\n|\n|\r)/gm, " ");

    const data = JSON.parse(jsonText);
    
    if (!Array.isArray(data)) {
        throw new Error("API did not return a JSON array.");
    }
    
    // Basic validation
    if (data.length > 0 && !data[0].hasOwnProperty('amountTTC')) {
        throw new Error("The returned data does not match the expected transaction structure.");
    }

    return data as Transaction[];
  } catch (error) {
    console.error("Error extracting data from Gemini:", error);
    
    // Enhanced error message detection
    const errorMessage = JSON.stringify(error);
    if (errorMessage.includes('xhr error') || errorMessage.toLowerCase().includes('network')) {
        throw new Error(`A network error occurred while communicating with the AI. Please check your connection and try again.`);
    }

    if (error instanceof SyntaxError) {
      // This catches JSON.parse errors
      console.error("Failed to parse JSON response from Gemini. Raw text that caused the error:", jsonText);
      throw new Error(`Failed to process the document. The AI model returned a malformed data structure. Please try a different document or try again.`);
    }
    const detail = error instanceof Error ? error.message : JSON.stringify(error);
    throw new Error(`Failed to process the document. The AI model could not extract the data. Details: ${detail}`);
  }
};