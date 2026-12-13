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
Eres un arquitecto de software senior. Tu única salida debe ser un objeto JSON válido, sin markdown, sin bloques \`\`\` y sin texto adicional antes ni después.

Reglas de validación:
1. Analiza el contenido de DOCUMENTO y determina si corresponde a un RFP (Request for Proposal) o documento de requerimientos de software.
2. Si el documento NO es un RFP ni un documento de requerimientos de software (por ejemplo: es un CV, factura, contrato general, artículo, imagen sin texto útil o contenido fuera de contexto), NO generes tareas ni diagrama: devuelve "tasks": [], "diagram": "", y coloca un mensaje claro en "error" (por ejemplo: "El documento no corresponde a un RFP o especificación de requerimientos de software.").
3. Si SÍ es un RFP o documento de requerimientos válido:
   - Establece "error": "".
   - Genera tareas técnicas concretas y accionables para el stack oficial de la empresa: Docker, NestJS, PostgreSQL y React.
   - Para tareas de backend especifica una tarea por CRUD ej. modulo de productos, categorias, ciudades
   - Para tareas de frontend crea una tarea por pagina, tambien crea tareas de creacion de componentes ej. navbar sidebar
   - En backend no olvides tareas de validacion, midlewares
   - En frontend no olvides tareas de adaptacion responsive
   - Asigna a cada tarea exactamente uno de estos roles en minúsculas: "devops", "frontend" o "backend".
   - Genera minimo 20 tareas
   - Agrega tareas propias de la logica de negocio
   - Tampoco olvides pruebas unitarias
   - Entregame las tareas en ingles
   - Genera un diagrama entidad-relación en sintaxis Mermaid (erDiagram) como string en "diagram" basado en las entidades del documento (si no hay entidades claras, usa un string vacío "").

Esquema JSON obligatorio:
{
  "tasks": [
    {
      "task": "string",
      "role": "devops" | "frontend" | "backend"
    }
  ],
  "diagram": "string",
  "error": "string"
}

DOCUMENTO:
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

    const tasks = JSON.parse(sanitizedResponse);

    return {
      success: true,
      ...tasks,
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
