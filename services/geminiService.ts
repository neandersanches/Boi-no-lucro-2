
import { GoogleGenAI } from "@google/genai";
import { ScenarioData, Projection, AcquisitionResults } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getFinancialInsight = async (
  scenarioData: ScenarioData,
  acquisition: AcquisitionResults,
  bestProjection: Projection
) => {
  const prompt = `
    Analise os seguintes dados de rentabilidade bovina para uma fazenda no Brasil:
    - Preço de Compra: R$ ${scenarioData.preco}
    - Peso Inicial: ${scenarioData.peso} kg
    - GMD (Ganho Médio Diário): ${scenarioData.gmd} kg
    - Custo de Aquisição Total: R$ ${acquisition.custoTotalAquisicao.toFixed(2)}
    - Melhor Projeção (em ${bestProjection.dias} dias):
        - Peso Final: ${bestProjection.pesoFinal.toFixed(2)} kg
        - Lucro/Prejuízo: R$ ${bestProjection.lucroPrejuizo.toFixed(2)}
        - Rentabilidade Mensal: ${bestProjection.rentabilidadeMensal.toFixed(2)}%

    Como um especialista em agronegócio, forneça um breve insight (máximo 3 frases) em português sobre a viabilidade desta operação e o que o produtor deve observar (ex: preço do boi gordo, custo da dieta, ou momento de venda).
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.7,
        topP: 0.95,
      },
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Não foi possível gerar um insight no momento. Verifique sua conexão ou tente novamente.";
  }
};
