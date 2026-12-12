import Resolver from "@forge/resolver";

const resolver = new Resolver();

resolver.define("getText", (req) => {
  console.log(req);
  return "Hello, world!";
});

resolver.define("generateProjectTasks", async ({ payload }) => {
  const { rfpText } = payload;

  const prompt = `
Eres un arquitecto de software. Analiza el siguiente RFP y genera las tareas para el stack Docker, NestJS, PostgreSQL y React.
Retorna ÚNICAMENTE un array JSON de strings donde cada elemento termine con ([devops]), ([backend]) o ([frontend]).
Sin markdown, sin texto adicional.

RFP:
${rfpText}
  `.trim();

  try {
    // Si usas un endpoint de IA / servicio remoto o LLM:
    const response = await callAiService(prompt);
    const rawText = await response.text();

    // Limpieza de seguridad por si el modelo incluye bloques de código markdown:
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
