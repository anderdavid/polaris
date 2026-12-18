import Resolver from "@forge/resolver";
import { GoogleGenAI } from "@google/genai";
import api, { route } from "@forge/api";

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
   - Pon en parentesis el role al final de cada tarea.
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

resolver.define("createErDiagramPage", async ({ payload }) => {
  const { spaceId, projectKey, mermaidDiagramText } = payload;
  const pageTitle = `Modelo Entidad-Relación - ${projectKey}`;

  const cleanedMermaid = mermaidDiagramText
    .replace(/",\s*"error":\s*""\s*\}?$/g, "")
    .replace(/^"/, "")
    .replace(/\\n/g, "\n")
    .trim();

  const base64 = btoa(unescape(encodeURIComponent(cleanedMermaid)));
  const diagramUrl = `https://mermaid.ink/svg/${base64}?bgColor=FFFFFF`;
  //console.log("diagramUrl", diagramUrl);

  const storageBody = `
  <p>
    <ac:image ac:layout="wide" ac:align="center" ac:alt="Diagrama Entidad-Relación">
      <ri:url ri:value="${diagramUrl}" />
    </ac:image>
  </p>
  <ac:structured-macro ac:name="expand">
    <ac:parameter ac:name="title">Ver código fuente Mermaid</ac:parameter>
    <ac:rich-text-body>
      <ac:structured-macro ac:name="code">
        <ac:parameter ac:name="language">mermaid</ac:parameter>
        <ac:plain-text-body><![CDATA[${mermaidDiagramText}]]></ac:plain-text-body>
      </ac:structured-macro>
    </ac:rich-text-body>
  </ac:structured-macro>
`;

  const response = await api
    .asApp()
    .requestConfluence(route`/wiki/api/v2/pages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        spaceId: spaceId,
        status: "current",
        title: pageTitle,
        body: {
          representation: "storage",
          value: storageBody,
        },
      }),
    });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Error Confluence: ${errText}`);
  }

  return await response.json();
});

export const handler = resolver.getDefinitions();
