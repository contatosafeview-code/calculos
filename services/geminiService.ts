
import { GoogleGenAI } from "@google/genai";
import { Work, Client } from "../types";

export const generateBudgetProposal = async (work: Work, client: Client): Promise<string> => {
  // Always use const ai = new GoogleGenAI({apiKey: process.env.API_KEY}); strictly as defined in guidelines.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Gere uma proposta comercial formal para a SafeView Pro (Empresa especializada em Redes de Proteção).
    Cliente: ${client.name}
    Projeto: ${work.projectName}
    Itens:
    ${work.measurements.map(m => `- ${m.type} (${m.material}): ${m.width}m x ${m.height}m (${m.area.toFixed(2)}m²) - R$ ${m.unitPrice}/m²`).join('\n')}
    
    Valor Total: R$ ${work.totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
    Desconto: ${work.discount}%
    Valor Líquido: R$ ${work.netValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
    
    Observações: ${work.observations}
    
    INSTRUÇÕES ESPECÍFICAS:
    - O foco deve ser SEGURANÇA para famílias, crianças e pets (gatos/cachorros).
    - Mencione a alta resistência das redes (ex: 500kg/m²), tratamento anti-UV e durabilidade.
    - Gere um texto profissional, acolhedor e persuasivo.
    - Estruture com uma breve saudação, os benefícios da segurança e o fechamento.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    // The text property directly returns the generated string output as per guidelines.
    return response.text || "Erro ao gerar proposta.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Desculpe, ocorreu um erro ao gerar a proposta automática.";
  }
};
