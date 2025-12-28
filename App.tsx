
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Calculator, 
  TrendingUp, 
  DollarSign, 
  Truck, 
  Weight, 
  Sparkles, 
  RefreshCw,
  FileText,
  AlertCircle
} from 'lucide-react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts';
import { 
  ScenarioType, 
  ScenarioData, 
  Projection, 
  AcquisitionResults 
} from './types';
import { 
  SCENARIO_DEFAULTS, 
  PERIODOS, 
  KILOS_POR_ARROBA_BRUTA, 
  KILOS_POR_ARROBA_CARNE 
} from './constants';
import { InputGroup } from './components/InputGroup';
import { ResultCard } from './components/ResultCard';
import { getFinancialInsight } from './services/geminiService';

const App: React.FC = () => {
  const [activeScenario, setActiveScenario] = useState<ScenarioType | null>(null);
  const [data, setData] = useState<ScenarioData>(SCENARIO_DEFAULTS[ScenarioType.BOI_MAGRO]);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [logoError, setLogoError] = useState(false);

  // Load last scenario from local storage
  useEffect(() => {
    const saved = localStorage.getItem('last_scenario');
    if (saved) {
      const parsed = JSON.parse(saved);
      setActiveScenario(parsed.type);
      setData(parsed.data);
    }
  }, []);

  // Save to local storage
  useEffect(() => {
    if (activeScenario) {
      localStorage.setItem('last_scenario', JSON.stringify({ type: activeScenario, data }));
    }
  }, [data, activeScenario]);

  const handleScenarioChange = (type: ScenarioType) => {
    setActiveScenario(type);
    setData(SCENARIO_DEFAULTS[type]);
    setAiInsight(null);
  };

  const updateField = (field: keyof ScenarioData, value: string) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  const formatNumber = (val: number, decimals: number = 2) => 
    val.toLocaleString('pt-BR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

  const acquisitionResults = useMemo((): AcquisitionResults => {
    const precoBase = parseFloat(data.preco) || 0;
    const pesoInicial = parseFloat(data.peso) || 0;
    const comissaoPercent = parseFloat(data.comissao) || 0;
    const frete = parseFloat(data.frete) || 0;
    const castracao = parseFloat(data.castracao) || 0;

    const arrobasBrutas = pesoInicial > 0 ? pesoInicial / KILOS_POR_ARROBA_BRUTA : 0;
    const precoArrobaBase = arrobasBrutas > 0 ? precoBase / arrobasBrutas : 0;
    const valorComissao = precoBase * (comissaoPercent / 100);
    const custoTotalAquisicao = precoBase + valorComissao + frete + castracao;
    const custoPorArrobaAquisicao = arrobasBrutas > 0 ? custoTotalAquisicao / arrobasBrutas : 0;
    const custoPorKgAquisicao = pesoInicial > 0 ? custoTotalAquisicao / pesoInicial : 0;

    return {
      arrobasBrutas,
      precoArrobaBase,
      custoTotalAquisicao,
      custoPorArrobaAquisicao,
      custoPorKgAquisicao
    };
  }, [data]);

  const projections = useMemo((): Projection[] => {
    const pesoInicial = parseFloat(data.peso) || 0;
    const gastoDiario = parseFloat(data.gastoDiario) || 0;
    const gmd = parseFloat(data.gmd) || 0;
    const rendimentoCarcaca = parseFloat(data.rendimentoCarcaca) || 50;
    const precoVendaArroba = parseFloat(data.precoVendaArroba) || 0;

    return PERIODOS.map(dias => {
      const meses = dias / 30;
      const pesoFinal = pesoInicial + (gmd * dias);
      const arrobasCarneLiquidaTotal = (pesoFinal * (rendimentoCarcaca / 100)) / KILOS_POR_ARROBA_CARNE;
      const custoManutencao = gastoDiario * dias;
      const pesoGanho = pesoFinal - pesoInicial;
      const arrobasProduzidas = (pesoGanho * (rendimentoCarcaca / 100)) / KILOS_POR_ARROBA_CARNE;
      const custoPorArrobaProduzida = arrobasProduzidas > 0 ? custoManutencao / arrobasProduzidas : 0;
      const custoTotalPeriodo = acquisitionResults.custoTotalAquisicao + custoManutencao;
      const receitaTotal = arrobasCarneLiquidaTotal * precoVendaArroba;
      const lucroPrejuizo = receitaTotal - custoTotalPeriodo;
      const roi = custoTotalPeriodo > 0 ? (lucroPrejuizo / custoTotalPeriodo) * 100 : 0;
      const rentabilidadeMensal = meses > 0 ? roi / meses : 0;

      return {
        dias,
        pesoFinal,
        arrobasCarneLiquidaTotal,
        custoManutencao,
        custoPorArrobaProduzida,
        custoTotalPeriodo,
        receitaTotal,
        lucroPrejuizo,
        roi,
        rentabilidadeMensal
      };
    });
  }, [data, acquisitionResults]);

  const generateInsight = async () => {
    setIsAiLoading(true);
    const bestProjection = projections.find(p => p.dias === 120) || projections[0];
    const insight = await getFinancialInsight(data, acquisitionResults, bestProjection);
    setAiInsight(insight || "Erro ao gerar insight.");
    setIsAiLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-24 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative w-16 h-16 flex-shrink-0">
              {!logoError ? (
                <img 
                  src="logo.png" 
                  alt="Boi no Lucro" 
                  className="w-full h-full object-contain"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <div className="w-full h-full bg-[#1e293b] rounded-full flex items-center justify-center border-4 border-[#84cc16]">
                  <Calculator className="text-white w-8 h-8" />
                </div>
              )}
            </div>
            <div>
              <h1 className="text-2xl font-black text-[#1e293b] tracking-tighter leading-none uppercase">Boi no Lucro</h1>
              <p className="text-[10px] font-bold text-[#84cc16] mt-1 uppercase tracking-[0.2em]">Cálculo de Compra e Engorda</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-3">
            {(Object.keys(ScenarioType) as Array<keyof typeof ScenarioType>).map((key) => (
              <button
                key={key}
                onClick={() => handleScenarioChange(ScenarioType[key])}
                className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all border-2 ${
                  activeScenario === ScenarioType[key] 
                  ? 'bg-[#1e293b] text-white border-[#1e293b] shadow-lg shadow-slate-200' 
                  : 'bg-white text-slate-400 border-slate-100 hover:border-[#84cc16] hover:text-[#84cc16]'
                }`}
              >
                {key.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Input Grid */}
        <section className="bg-white rounded-[2rem] p-6 lg:p-10 shadow-xl shadow-slate-200/50 border border-white mb-8">
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-slate-50 rounded-lg">
                <RefreshCw className="w-5 h-5 text-[#1e293b]" />
              </div>
              <h2 className="text-xl font-black text-[#1e293b] uppercase tracking-tight">
                Parâmetros da Operação
              </h2>
            </div>
            <button 
              onClick={() => {
                localStorage.removeItem('last_scenario');
                setActiveScenario(null);
                setData(SCENARIO_DEFAULTS[ScenarioType.BOI_MAGRO]);
              }}
              className="text-[10px] font-black text-slate-300 hover:text-red-500 uppercase tracking-[0.2em] transition-colors"
            >
              Resetar Tudo
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            <InputGroup 
              label="Preço de Compra (Animal)" 
              id="preco" 
              prefix="R$"
              value={data.preco} 
              onChange={(v) => updateField('preco', v)} 
              placeholder="0,00"
            />
            <InputGroup 
              label="Peso Inicial (Animal)" 
              id="peso" 
              icon={<Weight className="w-4 h-4" />}
              suffix="kg"
              value={data.peso} 
              onChange={(v) => updateField('peso', v)} 
            />
            <InputGroup 
              label="Comissão de Compra" 
              id="comissao" 
              suffix="%"
              value={data.comissao} 
              onChange={(v) => updateField('comissao', v)} 
            />
            <InputGroup 
              label="Frete (Por Cabeça)" 
              id="frete" 
              prefix="R$"
              value={data.frete} 
              onChange={(v) => updateField('frete', v)} 
            />
            <InputGroup 
              label="Custo de Castração" 
              id="castracao" 
              prefix="R$"
              value={data.castracao} 
              onChange={(v) => updateField('castracao', v)} 
            />
            <InputGroup 
              label="Gasto Diário (Dieta)" 
              id="gastoDiario" 
              prefix="R$"
              value={data.gastoDiario} 
              onChange={(v) => updateField('gastoDiario', v)} 
            />
            <InputGroup 
              label="GMD (Ganho Médio)" 
              id="gmd" 
              suffix="kg/dia"
              value={data.gmd} 
              onChange={(v) => updateField('gmd', v)} 
            />
            <InputGroup 
              label="Rendimento Carcaça" 
              id="rendimento" 
              suffix="%"
              value={data.rendimentoCarcaca} 
              onChange={(v) => updateField('rendimentoCarcaca', v)} 
            />
            <InputGroup 
              label="Preço de Venda (@)" 
              id="venda" 
              prefix="R$"
              accentColor="emerald"
              value={data.precoVendaArroba} 
              onChange={(v) => updateField('precoVendaArroba', v)} 
            />
          </div>
        </section>

        {/* AI Insight Section */}
        <section className="mb-8">
           <div className={`rounded-[2rem] p-6 lg:p-10 border-2 transition-all ${aiInsight ? 'bg-[#1e293b] border-[#1e293b]' : 'bg-white border-slate-100 shadow-lg shadow-slate-200/50'}`}>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                <div className="flex items-start gap-6">
                  <div className={`p-4 rounded-2xl shadow-inner ${aiInsight ? 'bg-[#2d3a4f]' : 'bg-[#f8fafc]'}`}>
                    <Sparkles className={`w-8 h-8 ${aiInsight ? 'text-[#84cc16]' : 'text-blue-600'}`} />
                  </div>
                  <div>
                    <h3 className={`text-xl font-black uppercase tracking-tight ${aiInsight ? 'text-white' : 'text-[#1e293b]'}`}>
                      {aiInsight ? 'Boi no Lucro AI' : 'Consultoria Inteligente'}
                    </h3>
                    <p className={`text-sm font-medium mt-1 ${aiInsight ? 'text-slate-400' : 'text-slate-500'}`}>
                      {aiInsight ? 'Análise exclusiva para sua operação atual.' : 'Descubra a viabilidade real do seu lote com um clique.'}
                    </p>
                    {aiInsight && (
                      <div className="mt-6 p-6 bg-[#2d3a4f] rounded-2xl border border-slate-700/50 text-white leading-relaxed font-semibold italic text-lg shadow-xl">
                        "{aiInsight}"
                      </div>
                    )}
                  </div>
                </div>
                <button 
                  onClick={generateInsight}
                  disabled={isAiLoading}
                  className={`px-8 py-4 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-3 transition-all min-w-[240px] ${
                    isAiLoading ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 
                    aiInsight ? 'bg-[#84cc16] text-[#1e293b] hover:bg-[#a3e635] shadow-lg shadow-[#84cc16]/20' : 'bg-[#1e293b] text-white hover:bg-slate-800'
                  }`}
                >
                  {isAiLoading ? (
                    <RefreshCw className="w-6 h-6 animate-spin" />
                  ) : (
                    <>
                      <TrendingUp className="w-6 h-6" />
                      {aiInsight ? 'Recalcular' : 'Analisar Agora'}
                    </>
                  )}
                </button>
              </div>
           </div>
        </section>

        {/* Acquisition Results Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-12">
          <ResultCard 
            label="Arrobas Brutas" 
            value={`${formatNumber(acquisitionResults.arrobasBrutas)} @`} 
            icon={<Weight className="w-4 h-4" />}
          />
          <ResultCard 
            label="Preço @ Compra" 
            value={formatCurrency(acquisitionResults.precoArrobaBase)} 
            icon={<DollarSign className="w-4 h-4" />}
          />
          <ResultCard 
            label="Custo Total Aquis." 
            value={formatCurrency(acquisitionResults.custoTotalAquisicao)} 
            icon={<Truck className="w-4 h-4" />}
          />
          <ResultCard 
            label="Custo @ Real" 
            value={formatCurrency(acquisitionResults.custoPorArrobaAquisicao)} 
            icon={<TrendingUp className="w-4 h-4" />}
          />
          <ResultCard 
            label="Custo Kg Real" 
            value={formatCurrency(acquisitionResults.custoPorKgAquisicao)} 
            icon={<Calculator className="w-4 h-4" />}
          />
        </section>

        {/* Charts and Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Table */}
          <div className="lg:col-span-2 bg-white rounded-[2rem] p-8 lg:p-10 shadow-lg shadow-slate-200/50 border border-slate-100 overflow-hidden">
            <h2 className="text-xl font-black text-[#1e293b] flex items-center gap-3 mb-8 uppercase tracking-tight">
              <FileText className="w-6 h-6 text-[#84cc16]" />
              Projeções de Engorda
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b-2 border-slate-50">
                    <th className="pb-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Período</th>
                    <th className="pb-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Peso Final</th>
                    <th className="pb-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Produzido (@)</th>
                    <th className="pb-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Resultado</th>
                    <th className="pb-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">ROI Mensal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {projections.map((p) => (
                    <tr 
                      key={p.dias} 
                      className={`group transition-all ${p.dias === 120 ? 'bg-[#84cc16]/5' : 'hover:bg-slate-50'}`}
                    >
                      <td className="py-5">
                        <span className={`text-sm font-black ${p.dias === 120 ? 'text-[#4d7c0f]' : 'text-[#1e293b]'}`}>
                          {p.dias} dias
                        </span>
                        {p.dias === 120 && (
                          <span className="ml-3 px-2 py-0.5 bg-[#84cc16] text-[#1e293b] text-[9px] font-black uppercase rounded shadow-sm">Ideal</span>
                        )}
                      </td>
                      <td className="py-5 text-sm font-bold text-slate-600">
                        {formatNumber(p.pesoFinal)} kg
                      </td>
                      <td className="py-5 text-sm font-black text-[#1e293b] text-right">
                        {formatNumber(p.arrobasCarneLiquidaTotal)} @
                      </td>
                      <td className={`py-5 text-sm font-black text-right ${p.lucroPrejuizo >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                        {formatCurrency(p.lucroPrejuizo)}
                      </td>
                      <td className={`py-5 text-sm font-black text-right ${p.rentabilidadeMensal >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                        {p.rentabilidadeMensal.toFixed(2)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Chart Section */}
          <div className="bg-white rounded-[2rem] p-8 lg:p-10 shadow-lg shadow-slate-200/50 border border-slate-100">
            <h2 className="text-xl font-black text-[#1e293b] flex items-center gap-3 mb-10 uppercase tracking-tight">
              <TrendingUp className="w-6 h-6 text-[#84cc16]" />
              Curva de Lucro
            </h2>
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={projections}>
                  <defs>
                    <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#84cc16" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#84cc16" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="dias" 
                    tick={{fontSize: 10, fontWeight: 800, fill: '#94a3b8'}}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis 
                    tick={{fontSize: 10, fontWeight: 800, fill: '#94a3b8'}} 
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(val) => `R$ ${val/1000}k`}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontWeight: 'bold' }}
                    formatter={(value: number) => [formatCurrency(value), 'Lucro Líquido']}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="lucroPrejuizo" 
                    stroke="#84cc16" 
                    strokeWidth={5}
                    fillOpacity={1} 
                    fill="url(#colorProfit)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-10 p-5 bg-[#f8fafc] rounded-2xl border border-slate-100 flex items-start gap-4">
              <AlertCircle className="w-6 h-6 text-[#84cc16] shrink-0 mt-0.5" />
              <p className="text-xs text-slate-500 leading-relaxed font-bold">
                A curva representa o resultado líquido estimado. Lembre-se que o GMD pode oscilar conforme a qualidade da pastagem ou ração utilizada no período.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Floating Mobile Nav */}
      <div className="md:hidden fixed bottom-6 left-6 right-6 z-20">
        <div className="bg-[#1e293b] rounded-2xl p-2 shadow-2xl flex items-center justify-around border-2 border-[#84cc16]/20">
           {(Object.keys(ScenarioType) as Array<keyof typeof ScenarioType>).map((key) => (
              <button
                key={key}
                onClick={() => handleScenarioChange(ScenarioType[key])}
                className={`flex-1 py-3 text-[9px] font-black uppercase tracking-widest transition-all rounded-xl ${
                  activeScenario === ScenarioType[key] 
                  ? 'bg-[#84cc16] text-[#1e293b]' 
                  : 'text-slate-400'
                }`}
              >
                {key.replace('_', ' ')}
              </button>
            ))}
        </div>
      </div>
    </div>
  );
};

export default App;
