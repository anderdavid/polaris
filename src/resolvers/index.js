import Resolver from "@forge/resolver";
import { GoogleGenAI } from "@google/genai";

const resolver = new Resolver();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

resolver.define("getText", (req) => {
  console.log(req);
  return "Hello, world!";
});

resolver.define("generateProjectTasks", async ({ payload }) => {
  const prompt = `
Eres un arquitecto de software.

Analiza el siguiente RFP y genera las tareas
Identifica tareas de devops, frontend y backend.
ten en cuenta el stack de la empresa docker, nest, postgresql, react. puedes generar tambien el diagrama entidad relacion, agrega el diagrama en 
un json con la siguiente estructura {"tasks":[{"task":task,"role":role}],"diagram":diagrama,"error":error}, si el documento esta fuera de
contexto envia el error dentro del json. error y diagrama son strings

Sin markdown, sin texto adicional.   

RFP:
${payload}
  `.trim();

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    const rawText = response.text;

    const sanitizedResponse = rawText
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const tasksArray = JSON.parse(sanitizedResponse);

    return {
      success: true,
      tasks: tasksArray,
    };
  } catch (error) {
    console.error("Error procesando las tareas:", error);

    return {
      success: false,
      error: error.message,
    };
  }
});

export const handler = resolver.getDefinitions();
