import { GoogleGenAI, Type } from "@google/genai";
import { ExtractedData } from '../types';

const fileToGenerativePart = (base64Data: string, mimeType: string) => {
  return {
    inlineData: {
      data: base64Data,
      mimeType,
    },
  };
};

export async function extractDataFromFile(base64Data: string, mimeType: string): Promise<ExtractedData[]> {
  if (!process.env.API_KEY) {
    throw new Error("API key is missing. Please set the API_KEY environment variable.");
  }
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const filePart = fileToGenerativePart(base64Data, mimeType);

  const prompt = `You are an expert data extraction AI. Analyze the provided document. It is a daily sighting report that contains multiple sections, each with a table and a corresponding 'Observações e comentários' paragraph. Your task is to extract specific pieces of information from EACH section and return them as a JSON array.

For each section, find:
1.  **Data**: The date from the table.
2.  **Hora Inicial**: The initial time from the table.
3.  **Hora Final**: The final time from the table.
4.  **Tempo Monitoramento**: The total monitoring time from the table.
5.  **Latitude**: Found within the 'Observações e comentários' text, formatted like '25° 34.50' S'.
6.  **Longitude**: Found within the 'Observações e comentários' text, formatted like '043° 30.79' W'.

The final output MUST be a JSON array of objects, strictly adhering to the provided schema. Do not include any explanatory text or markdown formatting, just the raw JSON.`;

  const schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        data: { type: Type.STRING, description: "Date of observation, e.g., 22/09/2024" },
        horaInicial: { type: Type.STRING, description: "Start time, e.g., 6:10" },
        horaFinal: { type: Type.STRING, description: "End time, e.g., 8:10" },
        tempoMonitoramento: { type: Type.STRING, description: "Total monitoring time, e.g., 2:00 horas" },
        latitude: { type: Type.STRING, description: "Latitude coordinate, e.g., 25° 34.50' S" },
        longitude: { type: Type.STRING, description: "Longitude coordinate, e.g., 043° 30.79' W" },
      },
      required: ['data', 'horaInicial', 'horaFinal', 'tempoMonitoramento', 'latitude', 'longitude'],
    },
  };

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      parts: [filePart, { text: prompt }]
    },
    config: {
      responseMimeType: 'application/json',
      responseSchema: schema,
    },
  });

  try {
    const jsonText = response.text.trim();
    const data = JSON.parse(jsonText);
    return data as ExtractedData[];
  } catch (e) {
    console.error("Failed to parse JSON response:", response.text);
    throw new Error("The model returned an invalid data format. Please try again.");
  }
}
