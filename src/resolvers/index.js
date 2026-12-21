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
2. Si el documento NO es un RFP ni un documento de requerimientos de software (por ejemplo: es un CV, factura, contrato general, artículo, imagen sin texto útil o contenido fuera de contexto), NO generes tareas ni diagramas: devuelve "tasks": [], "diagram": "", "infrastructureDiagram": "", "pmiDependenciesDiagram": "", "stateDiagram": "", y coloca un mensaje claro en "error" (por ejemplo: "El documento no corresponde a un RFP o especificación de requerimientos de software.").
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
   - Genera un diagrama de arquitectura de infraestructura en sintaxis Mermaid (flowchart LR) como string en "infrastructureDiagram" usando ÚNICAMENTE el stack oficial de la empresa (React, NestJS, PostgreSQL, Docker / Docker Compose, Nginx como reverse proxy y servicios externos mínimos requeridos por el negocio como pasarela de pagos o mapas). NO incluyas servicios de AWS, GCP ni Azure.
   - Genera un diagrama de red de precedencias estilo PMI en sintaxis Mermaid (flowchart LR) como string en "pmiDependenciesDiagram" organizado por fases de entrega, mostrando dependencias Fin-a-Inicio (FS), hitos y diferenciando visualmente la ruta crítica con classDef.
   - Genera un diagrama de estados en sintaxis Mermaid (stateDiagram-v2) como string en "stateDiagram" que modele el ciclo de vida principal del proceso o servicio descrito en el documento.
   - Todos los diagramas deben ser strings válidos de Mermaid sin bloques \`\`\`mermaid, usando \\n para saltos de línea.
   - Todos los diagramas deben estar en ingles 

Esquema JSON obligatorio:
{
  "tasks": [
    {
      "task": "string",
      "role": "devops" | "frontend" | "backend"
    }
  ],
  "diagram": "string",
  "infrastructureDiagram": "string",
  "pmiDependenciesDiagram": "string",
  "stateDiagram": "string",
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
  const pageTitle = `Entity Relation Diagram - ${projectKey}`;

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

resolver.define("createInfrastructureDiagramPage", async ({ payload }) => {
  const { spaceId, projectKey, infrastructureDiagram } = payload;
  const pageTitle = `Infraestructure Diagram - ${projectKey}`;

  const cleanedMermaid = infrastructureDiagram
    .replace(/",\s*"error":\s*""\s*\}?$/g, "")
    .replace(/^"/, "")
    .replace(/\\n/g, "\n")
    .trim();

  const base64 = btoa(unescape(encodeURIComponent(cleanedMermaid)));
  const diagramUrl = `https://mermaid.ink/svg/${base64}?bgColor=FFFFFF`;

  const storageBody = `
  <p>
    <ac:image ac:layout="wide" ac:align="center" ac:alt="Diagrama de Infraestructura">
      <ri:url ri:value="${diagramUrl}" />
    </ac:image>
  </p>
  <ac:structured-macro ac:name="expand">
    <ac:parameter ac:name="title">Ver código fuente Mermaid</ac:parameter>
    <ac:rich-text-body>
      <ac:structured-macro ac:name="code">
        <ac:parameter ac:name="language">mermaid</ac:parameter>
        <ac:plain-text-body><![CDATA[${infrastructureDiagram}]]></ac:plain-text-body>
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

resolver.define("createPmiDependenciesDiagramPage", async ({ payload }) => {
  const { spaceId, projectKey, pmiDependenciesDiagram } = payload;
  const pageTitle = `PMI Dependencies Diagram - ${projectKey}`;

  const cleanedMermaid = pmiDependenciesDiagram
    .replace(/",\s*"error":\s*""\s*\}?$/g, "")
    .replace(/^"/, "")
    .replace(/\\n/g, "\n")
    .trim();

  const base64 = btoa(unescape(encodeURIComponent(cleanedMermaid)));
  const diagramUrl = `https://mermaid.ink/svg/${base64}?bgColor=FFFFFF`;

  const storageBody = `
  <p>
    <ac:image ac:layout="wide" ac:align="center" ac:alt="Diagrama de Dependencias PMI">
      <ri:url ri:value="${diagramUrl}" />
    </ac:image>
  </p>
  <ac:structured-macro ac:name="expand">
    <ac:parameter ac:name="title">Ver código fuente Mermaid</ac:parameter>
    <ac:rich-text-body>
      <ac:structured-macro ac:name="code">
        <ac:parameter ac:name="language">mermaid</ac:parameter>
        <ac:plain-text-body><![CDATA[${pmiDependenciesDiagram}]]></ac:plain-text-body>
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

resolver.define("createStateDiagramPage", async ({ payload }) => {
  const { spaceId, projectKey, stateDiagram } = payload;
  const pageTitle = `States Diagram - ${projectKey}`;

  const cleanedMermaid = stateDiagram
    .replace(/",\s*"error":\s*""\s*\}?$/g, "")
    .replace(/^"/, "")
    .replace(/\\n/g, "\n")
    .trim();

  const base64 = btoa(unescape(encodeURIComponent(cleanedMermaid)));
  const diagramUrl = `https://mermaid.ink/svg/${base64}?bgColor=FFFFFF`;

  const storageBody = `
  <p>
    <ac:image ac:layout="wide" ac:align="center" ac:alt="Diagrama de Estados">
      <ri:url ri:value="${diagramUrl}" />
    </ac:image>
  </p>
  <ac:structured-macro ac:name="expand">
    <ac:parameter ac:name="title">Ver código fuente Mermaid</ac:parameter>
    <ac:rich-text-body>
      <ac:structured-macro ac:name="code">
        <ac:parameter ac:name="language">mermaid</ac:parameter>
        <ac:plain-text-body><![CDATA[${stateDiagram}]]></ac:plain-text-body>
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

resolver.define("updateHomepageWithPdf", async ({ payload }) => {
  const { spaceId, projectKey, fileName, fileBase64 } = payload;
  const pageTitle = `Brief of project - ${projectKey}`;
  const safeFileName = fileName || `Documento-${projectKey}.pdf`;

  // 1. Obtener la página principal (homepageId) del espacio
  const spaceResponse = await api
    .asApp()
    .requestConfluence(route`/wiki/api/v2/spaces/${spaceId}`, {
      headers: { Accept: "application/json" },
    });

  if (!spaceResponse.ok) {
    const errorText = await spaceResponse.text();
    throw new Error(`Error obteniendo el espacio: ${errorText}`);
  }

  const spaceData = await spaceResponse.json();
  const homepageId = spaceData.homepageId;

  if (!homepageId) {
    throw new Error(
      "El espacio no tiene una página de bienvenida configurada.",
    );
  }

  const pageResponse = await api
    .asApp()
    .requestConfluence(route`/wiki/api/v2/pages/${homepageId}`, {
      headers: { Accept: "application/json" },
    });

  if (!pageResponse.ok) {
    const errorText = await pageResponse.text();
    throw new Error(`Error obteniendo la página principal: ${errorText}`);
  }

  const pageData = await pageResponse.json();
  const currentVersion = pageData.version?.number || 1;

  const storageBody = `
    <p>Document of the project <strong>${projectKey}</strong>:</p>
    <p>
      <ac:structured-macro ac:name="view-file">
        <ac:parameter ac:name="name">
          <ri:attachment ri:filename="${safeFileName}" />
        </ac:parameter>
        <ac:parameter ac:name="height">750</ac:parameter>
      </ac:structured-macro>
    </p>
    <p>
      <ac:link>
        <ri:attachment ri:filename="${safeFileName}" />
        <ac:plain-text-link-body><![CDATA[📥 download file (${safeFileName})]]></ac:plain-text-link-body>
      </ac:link>
    </p>
  `;

  const updatePageResponse = await api
    .asApp()
    .requestConfluence(route`/wiki/api/v2/pages/${homepageId}`, {
      method: "PUT",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: homepageId,
        status: "current",
        title: pageTitle,
        body: {
          representation: "storage",
          value: storageBody,
        },
        version: {
          number: currentVersion + 1,
          message: "Página inicial configurada con el PDF del proyecto",
        },
      }),
    });

  if (!updatePageResponse.ok) {
    const updateError = await updatePageResponse.text();
    throw new Error(`Error actualizando la página principal: ${updateError}`);
  }

  const fileBuffer = Buffer.from(fileBase64, "base64");
  const fileBlob = new Blob([fileBuffer], { type: "application/pdf" });

  const formData = new FormData();
  formData.append("file", fileBlob, safeFileName);
  formData.append("minorEdit", "true");
  formData.append("comment", "PDF subido automáticamente");

  const uploadAttachmentResponse = await api
    .asApp()
    .requestConfluence(
      route`/wiki/rest/api/content/${homepageId}/child/attachment`,
      {
        method: "POST",
        headers: {
          "X-Atlassian-Token": "nocheck",
        },
        body: formData,
      },
    );

  if (!uploadAttachmentResponse.ok) {
    const uploadError = await uploadAttachmentResponse.text();
    throw new Error(`Error subiendo el archivo adjunto: ${uploadError}`);
  }

  return {
    success: true,
    homepageId: homepageId,
    pageTitle: pageTitle,
    attachmentName: safeFileName,
  };
});

export const handler = resolver.getDefinitions();
