import { useState, useCallback, useRef } from "react";
import {
  FileText, Calendar, ClipboardList, Stethoscope, Pill, ArrowRightCircle,
  Plus, X, ChevronDown, ChevronUp, GripVertical, Eye, Share2, Save,
  ArrowLeft, Search, Filter, Layers, AlignJustify, Settings, Check,
  Copy, Printer, LayoutGrid, Users, Bell, Star, BookMarked, Clock,
  Download, BarChart2, ChevronRight, Trash2, Shield, BookOpen
} from "lucide-react";

// ─── SVG sort icons (inline — guaranteed to render) ───────────────────────────
const IcoAsc  = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>;
const IcoDesc = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>;
const IcoSort = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="3" x2="12" y2="21"/><polyline points="5 9 12 2 19 9"/><polyline points="5 15 12 22 19 15"/></svg>;

// ─── Tokens ──────────────────────────────────────────────────────────────────
const T = {
  brand:"#2563EB", brandDark:"#1D4ED8", brandLight:"#EFF6FF", brandMid:"#BFDBFE",
  sidebar:"#0A1628", sidebarHov:"#1A2B45", sidebarAct:"#162B45",
  white:"#FFFFFF", bg:"#F1F5F9", surf:"#FFFFFF",
  border:"#E2E8F0", borderFocus:"#2563EB",
  text:"#0F172A", textSub:"#475569", textMut:"#94A3B8", textHint:"#CBD5E1",
  green:"#16A34A", greenLight:"#DCFCE7",
  amber:"#D97706", amberLight:"#FEF3C7",
  red:"#DC2626",   redLight:"#FEF2F2",
  purple:"#7C3AED",purpleLight:"#EDE9FE",
  teal:"#0D9488",  tealLight:"#CCFBF1",
};

// ─── Mock data ────────────────────────────────────────────────────────────────
const MODULES = [
  {id:"recepcoes",     label:"Recepções de Usuários",       desc:"Atendimentos e entradas na UBS",          Icon:Users,           color:T.brand,  bg:T.brandLight},
  {id:"fichas",        label:"Fichas de Atendimentos",      desc:"Consultas e procedimentos clínicos",      Icon:ClipboardList,   color:T.purple, bg:T.purpleLight},
  {id:"agendamentos",  label:"Agendamentos de Consultas",   desc:"Agenda por profissional e unidade",       Icon:Calendar,        color:T.teal,   bg:T.tealLight},
  {id:"procedimentos", label:"Procedimentos Realizados",    desc:"Histórico de procedimentos",              Icon:Stethoscope,     color:T.green,  bg:T.greenLight},
  {id:"prescricoes",   label:"Prescrições de Medicamentos", desc:"Receituário e dispensação",               Icon:Pill,            color:T.amber,  bg:T.amberLight},
  {id:"encaminhamentos",label:"Encaminhamentos",            desc:"Referência e contrarreferência",          Icon:ArrowRightCircle,color:T.red,    bg:T.redLight},
];

const FIELDS = {
  recepcoes:["Unidade de Saúde de Atendimento","Unidade de Saúde de Faturamento","Unidade de Saúde de Origem","Setor","Profissional","Nome do Profissional","Especialidade","CBO Profissional","Estratificação de Risco","Ação Programática","Caráter de Atendimento","Data","Procedimento de Consulta","CID","Convênio","Usuário","Nome do Usuário","CNS","Prontuário","Data de Nascimento","Sexo","Município de Endereço","Bairro","Motivo da Consulta","Quantidade","Percentual"],
  fichas:["Unidade de Saúde","Profissional","Especialidade","Data","CID","CIAP","Queixa Principal","Diagnóstico","Encaminhamento","Prescrição","Exame Solicitado","Usuário","Nome do Usuário","Idade","Sexo","Pré-Natal","Resultado de Exame","Quantidade","Percentual"],
  agendamentos:["Unidade de Saúde","Profissional","Data","Horário","Usuário","Nome do Usuário","Tipo de Consulta","Status","Especialidade","Quantidade"],
  procedimentos:["Unidade de Saúde","Profissional","Data","Procedimento","CID","Usuário","Nome do Usuário","Quantidade"],
  prescricoes:["Unidade de Saúde","Profissional","Data","Medicamento","Dosagem","Usuário","Nome do Usuário","CID","Quantidade"],
  encaminhamentos:["Unidade de Saúde de Origem","Especialidade de Destino","Profissional","Data","Usuário","Nome do Usuário","Prioridade","Status","Quantidade"],
};

const PROFISSIONAIS = ["34 - Marco Antonio Padilha Netto","50 - Gislaine Thais da Silva","52 - Ana Claudia Demarchi Vasselai","56 - Daiana Esser","73 - Daiani Paula Kurth","93 - Rosenilda Xavier","106 - Vanessa Bublitz","121 - Yanaivys Martinez Verde","135 - Thays Sheyla Pieper","141 - Maria Fernanda Steinheuser","150 - Rafael Alex dos Santos Macedo","153 - Fernanda Ribeiro Schlichting Mattos"];
const UNIDADES = ["1 - Prefeitura Municipal de Atalanta","2 - UBS Central","3 - UBS Norte","4 - UBS Sul","5 - UBS Leste"];

const COND_META = {
  // Datas
  "Data":                              {type:"daterange"},
  "Data de Nascimento":               {type:"daterange"},

  // Profissional (várias variações de nome)
  "Profissional":                      {type:"select", opts:PROFISSIONAIS},
  "Nome do Profissional":              {type:"select", opts:PROFISSIONAIS},

  // Unidade (variações)
  "Unidade de Saúde de Atendimento":  {type:"select", opts:UNIDADES},
  "Unidade de Saúde de Faturamento":  {type:"select", opts:UNIDADES},
  "Unidade de Saúde de Origem":       {type:"select", opts:["1 - UBS Central","2 - UBS Norte","3 - UBS Sul","4 - UBS Leste"]},
  "Unidade de Saúde":                 {type:"select", opts:UNIDADES},

  // Classificações clínicas
  "Especialidade":                    {type:"select", opts:["Clínica Geral","Pediatria","Ginecologia","Cardiologia","Enfermagem","Odontologia","Psicologia","Neurologia","Ortopedia"]},
  "Especialidade de Destino":         {type:"select", opts:["Cardiologia","Ortopedia","Neurologia","Psiquiatria","Endocrinologia","Dermatologia","Oftalmologia"]},
  "CBO Profissional":                 {type:"select", opts:["225125 - Médico","223505 - Enfermeiro","322205 - Técnico de Enfermagem","261510 - Farmacêutico","223810 - Dentista","251510 - Psicólogo"]},

  // Atendimento
  "Setor":                            {type:"select", opts:["Recepção","Enfermagem","Médico","Farmácia","Triagem","Vacinas","Odontologia"]},
  "Caráter de Atendimento":           {type:"select", opts:["Eletivo","Urgência","Emergência","Rotina"]},
  "Motivo da Consulta":               {type:"select", opts:["Consulta de rotina","Retorno","Urgência","Pré-natal","Vacinação","Resultado de exame"]},
  "Tipo de Consulta":                 {type:"select", opts:["Consulta Médica","Consulta de Enfermagem","Retorno","Urgência","Pré-natal"]},

  // Diagnóstico / CID / CIAP
  "CID":                              {type:"select", opts:["Z00 - Exame geral","J00 - Rinofaringite","I10 - Hipertensão","E11 - Diabetes tipo 2","J45 - Asma","K21 - Refluxo","F32 - Episódio depressivo","Z34 - Supervisão gravidez","N39 - ITU"]},
  "CIAP":                             {type:"select", opts:["A97 - Sem doença","K86 - Hipertensão","T90 - Diabetes","R74 - IVAS","W78 - Gravidez","P76 - Depressão"]},
  "Diagnóstico":                      {type:"select", opts:["Hipertensão essencial","Diabetes tipo 2","Rinofaringite aguda","Gestação normal","Episódio depressivo","Refluxo gastroesofágico","Asma"]},
  "Queixa Principal":                 {type:"select", opts:["Cefaleia","Tosse","Dor abdominal","Azia","Tontura","Insônia","Controle","Pré-natal","Consulta"]},

  // Procedimentos
  "Procedimento":                     {type:"select", opts:["0101010010 - Consulta Médica","0301010072 - Aferição de PA","0304010088 - Curativo","0201010429 - Eletrocardiograma","0301100039 - Coleta de sangue","0202010473 - Hemograma"]},
  "Procedimento de Consulta":         {type:"select", opts:["0101010010 - Consulta Médica","0301010072 - Aferição de PA","0304010088 - Curativo","0201010429 - Eletrocardiograma"]},
  "Exame Solicitado":                 {type:"select", opts:["Hemograma","Glicemia","Colesterol","Ureia e Creatinina","Eletrocardiograma","Raio-X tórax","Ultrassom abdominal"]},
  "Resultado de Exame":               {type:"select", opts:["Normal","Alterado","Pendente","Não coletado"]},

  // Estratificação / Risco
  "Estratificação de Risco":          {type:"select", opts:["Baixo Risco","Médio Risco","Alto Risco","Muito Alto Risco"]},
  "Ação Programática":                {type:"select", opts:["Saúde da Criança","Saúde da Mulher","Saúde do Idoso","Hipertensão","Diabetes","Tuberculose","Hanseníase","Saúde Mental"]},

  // Agendamento
  "Status":                           {type:"select", opts:["Confirmado","Cancelado","Pendente","Realizado","Falta"]},

  // Paciente
  "Sexo":                             {type:"select", opts:["Masculino","Feminino"]},
  "Município de Endereço":            {type:"select", opts:["Atalanta","Presidente Getúlio","Agronômica","Ituporanga","Rio do Sul","Taió"]},
  "Bairro":                           {type:"select", opts:["Centro","São Paulo","Bela Vista","Progresso","São José"]},
  "Convênio":                         {type:"select", opts:["SUS","Unimed","Bradesco Saúde","Particular"]},

  // Dispensação
  "Medicamento":                      {type:"select", opts:["Losartana 50mg","Metformina 850mg","Atenolol 25mg","Anlodipino 5mg","Omeprazol 20mg","Amoxicilina 500mg"]},
  "Dosagem":                          {type:"select", opts:["1cp/dia","2cp/dia","1cp 12/12h","1cp 8/8h","Uso contínuo"]},

  // Encaminhamentos
  "Prioridade":                       {type:"select", opts:["Normal","Alta","Urgente"]},

  // Booleanos/toggles
  "Pré-Natal":                        {type:"select", opts:["Sim","Não"]},
  "Prescrição":                       {type:"select", opts:["Sim","Não"]},
  "Encaminhamento":                   {type:"select", opts:["Sim","Não"]},
};

const mkCond = f => {
  const m = COND_META[f];
  if (!m) return {type:"text", val:""};  // fallback: free text for any unmapped field
  if (m.type==="daterange") return {type:"daterange", from:"01/05/2026", to:"26/05/2026"};
  if (m.type==="select")    return {type:"select", opts:[...m.opts], val:""};
  return {type:"text", val:""};
};

// Preview data lives inside PreviewModal via DATA_POOL

const SHARE_USERS = [
  {id:1,initials:"GS",name:"Gislaine Thais da Silva",  role:"Recepção SMS",   color:"#BFDBFE",tc:"#1D4ED8"},
  {id:2,initials:"ZE",name:"Zeni Enfermagem",           role:"Enfermagem SMS", color:"#DDD6FE",tc:"#6D28D9"},
  {id:3,initials:"DK",name:"Daiani Paula Kurth",        role:"Enfermagem SMS", color:"#FDE68A",tc:"#92400E"},
  {id:4,initials:"VB",name:"Vanessa Bublitz",           role:"Operador",       color:"#BBF7D0",tc:"#15803D"},
  {id:5,initials:"AV",name:"Angela Vacinas SMS",        role:"Vacinas SMS",    color:"#FECACA",tc:"#B91C1C"},
];

const INIT_REPORTS = [
  {id:1,name:"Recepções Mensais por Unidade",moduleId:"recepcoes",updatedAt:"26/05/2026",own:true,starred:false,default:false,
   groupings:[{field:"Unidade de Saúde de Atendimento",expanded:false,conditions:[{field:"Data",cond:{type:"daterange",from:"01/05/2026",to:"26/05/2026"}}]},{field:"Data",expanded:false,conditions:[]},{field:"Profissional",expanded:false,conditions:[]}],
   columns:["Nome do Usuário","Quantidade","Percentual"],filters:[{field:"Setor",cond:{type:"select",opts:["Recepção","Enfermagem","Médico","Farmácia","Triagem","Vacinas"],val:""}}]},
  {id:2,name:"Agendamentos da Semana",moduleId:"agendamentos",updatedAt:"20/05/2026",own:true,starred:true,default:false,
   groupings:[{field:"Data",expanded:false,conditions:[]},{field:"Profissional",expanded:false,conditions:[]}],
   columns:["Nome do Usuário","Horário","Status"],filters:[]},
  {id:3,name:"Atendimentos por Especialidade",moduleId:"fichas",updatedAt:"24/05/2026",own:false,starred:false,default:false,
   groupings:[{field:"Especialidade",expanded:false,conditions:[]},{field:"Profissional",expanded:false,conditions:[]}],
   columns:["Nome do Usuário","CID","Quantidade"],filters:[]},
];

// ─── Shared primitives ────────────────────────────────────────────────────────

const Btn = ({children,variant="ghost",onClick,disabled,className=""}) => {
  const base = "inline-flex items-center gap-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer select-none focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-1";
  const vars = {
    primary:  "bg-blue-600 text-white border border-blue-600 hover:bg-blue-700 hover:border-blue-700 px-3.5 py-2 shadow-sm",
    ghost:    "bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 hover:border-slate-300 px-3.5 py-2",
    danger:   "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 px-3.5 py-2",
    success:  "bg-green-600 text-white border border-green-600 hover:bg-green-700 px-3.5 py-2 shadow-sm",
    subtle:   "bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200 px-2.5 py-1.5",
    icon:     "bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200 hover:text-slate-700 p-2",
  };
  return (
    <button onClick={onClick} disabled={disabled}
      className={`${base} ${vars[variant]||vars.ghost} ${disabled?"opacity-40 cursor-not-allowed":""} ${className}`}>
      {children}
    </button>
  );
};

const Badge = ({children,color="gray"}) => {
  const c={blue:"bg-blue-50 text-blue-700 border-blue-200",green:"bg-green-50 text-green-700 border-green-200",
    purple:"bg-purple-50 text-purple-700 border-purple-200",gray:"bg-slate-100 text-slate-500 border-slate-200",
    amber:"bg-amber-50 text-amber-700 border-amber-200",red:"bg-red-50 text-red-600 border-red-200"};
  return <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${c[color]||c.gray}`}>{children}</span>;
};

const CondEditor = ({cond,onChange}) => {
  if (!cond) return <span className="text-xs text-slate-400 italic">sem condição</span>;
  if (cond.type==="daterange") return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-xs text-slate-400">de</span>
      <input value={cond.from} onChange={e=>onChange({...cond,from:e.target.value})}
        className="px-2 py-1 rounded-md border border-slate-200 text-xs bg-white text-slate-800 w-24 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-200"/>
      <span className="text-xs text-slate-400">até</span>
      <input value={cond.to} onChange={e=>onChange({...cond,to:e.target.value})}
        className="px-2 py-1 rounded-md border border-slate-200 text-xs bg-white text-slate-800 w-24 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-200"/>
    </div>
  );
  if (cond.type==="select") return (
    <select value={cond.val} onChange={e=>onChange({...cond,val:e.target.value})}
      className="px-2 py-1 rounded-md border border-slate-200 text-xs bg-white text-slate-800 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-200 cursor-pointer min-w-[160px] max-w-full">
      <option value="">Qualquer valor</option>
      {cond.opts.map(o=><option key={o} value={o}>{o}</option>)}
    </select>
  );
  if (cond.type==="text") return (
    <input value={cond.val} onChange={e=>onChange({...cond,val:e.target.value})}
      placeholder="Valor do filtro..."
      className="px-2 py-1 rounded-md border border-slate-200 text-xs bg-white text-slate-800 w-48 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-200"/>
  );
  return null;
};

const FieldSearch = ({fields,label,onAdd,onCancel}) => {
  const [q,setQ]=useState("");
  const filtered = q.length>=1 ? fields.filter(f=>f.toLowerCase().includes(q.toLowerCase())).slice(0,12) : [];
  return (
    <div className="mt-2 rounded-xl border-2 border-blue-400 bg-blue-50 p-3">
      <p className="text-xs font-semibold text-blue-700 mb-2">{label}</p>
      <div className="relative">
        <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-blue-400"/>
        <input autoFocus value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==="Escape"&&onCancel()}
          placeholder="Digite para buscar..." className="w-full pl-7 pr-3 py-1.5 rounded-lg border border-blue-200 bg-white text-sm text-slate-800 focus:outline-none focus:border-blue-500 placeholder-slate-400"/>
      </div>
      {q.length>=1 && (
        <div className="mt-1.5 rounded-lg bg-white border border-slate-200 max-h-44 overflow-y-auto shadow-sm">
          {filtered.length===0
            ? <p className="py-3 text-center text-xs text-slate-400">Nenhum campo encontrado</p>
            : filtered.map(f=>(
              <button key={f} onClick={()=>{onAdd(f);setQ("");}}
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-700 border-b border-slate-50 last:border-0 transition-colors">
                {f}
              </button>
            ))}
        </div>
      )}
      <button onClick={onCancel} className="mt-2 text-xs text-slate-400 hover:text-slate-600 transition-colors">cancelar</button>
    </div>
  );
};

const AddTrigger = ({label,onClick}) => (
  <button onClick={onClick}
    className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl border border-dashed border-slate-300 text-slate-400 text-sm hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50 transition-all mt-2">
    <Plus size={14}/> {label}
  </button>
);

const Modal = ({title,onClose,children,footer,wide=false}) => (
  <div className="fixed inset-0 bg-black/45 flex items-center justify-center z-50 p-4" onClick={onClose}>
    <div className={`bg-white rounded-2xl shadow-2xl w-full ${wide?"max-w-2xl":"max-w-md"} flex flex-col`}
      style={{maxHeight:"92vh"}}
      onClick={e=>e.stopPropagation()}>
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 flex-shrink-0">
        <h2 className="text-base font-bold text-slate-900">{title}</h2>
        <Btn variant="icon" onClick={onClose}><X size={15}/></Btn>
      </div>
      <div className="px-6 py-5 overflow-y-auto flex-1 min-h-0">{children}</div>
      {footer&&<div className="flex justify-end gap-2 px-6 py-4 border-t border-slate-100 flex-shrink-0 bg-white rounded-b-2xl">{footer}</div>}
    </div>
  </div>
);

const Toast = ({msg,show}) => (
  <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900 text-white text-sm font-medium shadow-2xl transition-all duration-300 ${show?"opacity-100 translate-y-0":"opacity-0 translate-y-2 pointer-events-none"}`}>
    <Check size={15} className="text-green-400"/> {msg}
  </div>
);

const Zone = ({icon:Icon,title,hint,color,bg,children}) => (
  <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
    <div className="flex items-start gap-3 px-4 py-3.5 border-b border-slate-100 bg-slate-50">
      <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5" style={{background:bg}}>
        <Icon size={14} style={{color}}/>
      </div>
      <div>
        <p className="text-sm font-semibold text-slate-800">{title}</p>
        <p className="text-xs text-slate-400 mt-0.5">{hint}</p>
      </div>
    </div>
    <div className="p-4">{children}</div>
  </div>
);

// ─── GroupCard ────────────────────────────────────────────────────────────────

const GroupCard = ({group,index,fields,onToggle,onRemove,onAddCond,onRemoveCond,onUpdateCond,onDragStart,onDragOver,onDrop}) => {
  const [adding,setAdding]=useState(false);
  return (
    <div
      draggable
      onDragStart={()=>onDragStart(index)}
      onDragOver={e=>onDragOver(e,index)}
      onDrop={e=>onDrop(e,index)}
      className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden"
      style={{cursor:"default"}}>
      <div className="flex items-center gap-2.5 px-3.5 py-2.5 hover:bg-slate-50 transition-colors group">
        <div
          onMouseDown={e=>e.stopPropagation()}
          className="cursor-grab active:cursor-grabbing p-0.5 text-slate-300 hover:text-slate-400 flex-shrink-0"
          title="Arrastar para reordenar">
          <GripVertical size={14}/>
        </div>
        <div className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0" style={{background:T.brand}}>{index+1}</div>
        <span className="flex-1 text-sm font-semibold text-slate-800 cursor-pointer" onClick={onToggle}>{group.field}</span>
        {group.conditions.length>0&&<Badge color="blue">{group.conditions.length} condição{group.conditions.length>1?"ões":""}</Badge>}
        <button onClick={e=>{e.stopPropagation();onRemove();}}
          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all ml-1">
          <X size={12}/>
        </button>
        <span onClick={onToggle} className="cursor-pointer">
          {group.expanded?<ChevronUp size={14} className="text-slate-400 flex-shrink-0"/>:<ChevronDown size={14} className="text-slate-400 flex-shrink-0"/>}
        </span>
      </div>
      {group.expanded&&(
        <div className="border-t border-slate-100 bg-slate-50 px-3.5 py-3 pl-12">
          {group.conditions.length>0&&(
            <div className="space-y-2 mb-3">
              {group.conditions.map((c,ci)=>(
                <div key={ci} className="flex items-center gap-2.5 bg-white rounded-lg border border-slate-200 px-3 py-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0"/>
                  <span className="text-xs font-medium text-slate-500 min-w-[90px] flex-shrink-0">{c.field}</span>
                  <div className="flex-1"><CondEditor cond={c.cond} onChange={val=>onUpdateCond(ci,val)}/></div>
                  <button onClick={()=>onRemoveCond(ci)} className="p-1 rounded text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all flex-shrink-0"><X size={11}/></button>
                </div>
              ))}
            </div>
          )}
          {adding
            ? <FieldSearch fields={fields} label="Adicionar condição a este agrupamento" onAdd={f=>{onAddCond(f);setAdding(false);}} onCancel={()=>setAdding(false)}/>
            : <button onClick={()=>setAdding(true)} className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors py-1">
                <Plus size={12}/> adicionar condição
              </button>
          }
        </div>
      )}
    </div>
  );
};

// ─── Preview modal ────────────────────────────────────────────────────────────

const PreviewModal = ({module,name,groupings,columns,filters,printOpts={},sortCol=null,sortDir="asc",onClose}) => {
  const groups = groupings.map(g=>g.field);
  const cols   = columns.length ? columns : ["Quantidade"];

  // Print config defaults
  const orientation = printOpts.orientation || "Retrato";
  const papel       = printOpts.papel || "A4";
  const zebrado     = printOpts.zebrado !== false;
  const zebraColor  = printOpts.zebraColor || "#EFF6FF";

  const paperLabel = { A4:"A4 (210×297mm)", Carta:"Carta (216×279mm)", Ofício:"Ofício (216×330mm)" }[papel] || papel;
  const isLandscape = orientation === "Paisagem";

  // ── helpers to extract configured values ──────────────────────────────────

  // Get the active filter value for a field (from filters OR any grouping condition)
  const getActiveVal = (field) => {
    const f = filters.find(x => x.field === field);
    if (f?.cond?.val) return f.cond.val;
    for (const g of groupings) {
      const c = g.conditions.find(x => x.field === field);
      if (c?.cond?.val) return c.cond.val;
    }
    return null;
  };

  // Get active date range from any condition or filter
  const getDateRange = () => {
    const allConds = [...filters, ...groupings.flatMap(g => g.conditions)];
    return allConds.find(c => c.cond?.type === "daterange")?.cond || null;
  };

  // ── mock data pool — each row has realistic field values ──────────────────
  const DATA_POOL = [
    {unidade:"1 - PREFEITURA MUNICIPAL DE ATALANTA", data:"04/05/2026", profissional:"34 - MARCO ANTONIO PADILHA NETTO",     especialidade:"Clínica Geral",  cid:"I10 - Hipertensão",        procedimento:"0101010010 - Consulta Médica", setor:"Recepção",   status:"Confirmado", tipo:"Consulta Médica",   usuario:"700001", nomeUsuario:"Ana Silva dos Santos",     cns:"700 000 001 234 5", horario:"08:00", qtd:31, pct:"14,1%", sexo:"Feminino", municipio:"Atalanta", diagnostico:"Hipertensão essencial", queixa:"Cefaleia", prioridade:"Normal", risco:"Alto Risco"},
    {unidade:"1 - PREFEITURA MUNICIPAL DE ATALANTA", data:"04/05/2026", profissional:"50 - GISLAINE THAIS DA SILVA DE SOUZA", especialidade:"Enfermagem",     cid:"Z00 - Exame geral",        procedimento:"0301010072 - Aferição de PA", setor:"Enfermagem", status:"Realizado",  tipo:"Consulta Médica",   usuario:"700002", nomeUsuario:"João Pedro Almeida",       cns:"700 000 002 345 6", horario:"08:30", qtd:22, pct:"10,0%", sexo:"Masculino", municipio:"Atalanta", diagnostico:"Exame de rotina",       queixa:"Consulta",  prioridade:"Normal", risco:"Baixo Risco"},
    {unidade:"1 - PREFEITURA MUNICIPAL DE ATALANTA", data:"04/05/2026", profissional:"52 - ANA CLAUDIA DEMARCHI VASSELAI",    especialidade:"Ginecologia",    cid:"Z34 - Supervisão gravidez",procedimento:"0101010010 - Consulta Médica", setor:"Médico",     status:"Confirmado", tipo:"Pré-natal",          usuario:"700003", nomeUsuario:"Maria Aparecida Souza",    cns:"700 000 003 456 7", horario:"09:00", qtd:5,  pct:"2,3%",  sexo:"Feminino", municipio:"Presidente Getúlio", diagnostico:"Gestação normal",       queixa:"Pré-natal", prioridade:"Normal", risco:"Baixo Risco"},
    {unidade:"1 - PREFEITURA MUNICIPAL DE ATALANTA", data:"04/05/2026", profissional:"56 - DAIANA ESSER",                      especialidade:"Enfermagem",     cid:"E11 - Diabetes tipo 2",    procedimento:"0304010088 - Curativo",       setor:"Enfermagem", status:"Realizado",  tipo:"Retorno",            usuario:"700004", nomeUsuario:"Carlos Eduardo Lima",      cns:"700 000 004 567 8", horario:"09:30", qtd:3,  pct:"1,4%",  sexo:"Masculino", municipio:"Atalanta", diagnostico:"Diabetes tipo 2",       queixa:"Controle",  prioridade:"Alta",   risco:"Muito Alto Risco"},
    {unidade:"1 - PREFEITURA MUNICIPAL DE ATALANTA", data:"05/05/2026", profissional:"34 - MARCO ANTONIO PADILHA NETTO",     especialidade:"Clínica Geral",  cid:"J00 - Rinofaringite",      procedimento:"0101010010 - Consulta Médica", setor:"Médico",     status:"Confirmado", tipo:"Consulta Médica",   usuario:"700005", nomeUsuario:"Fernanda Costa Pereira",   cns:"700 000 005 678 9", horario:"10:00", qtd:25, pct:"11,4%", sexo:"Feminino", municipio:"Atalanta", diagnostico:"Infecção respiratória", queixa:"Tosse",     prioridade:"Normal", risco:"Baixo Risco"},
    {unidade:"1 - PREFEITURA MUNICIPAL DE ATALANTA", data:"05/05/2026", profissional:"50 - GISLAINE THAIS DA SILVA DE SOUZA", especialidade:"Enfermagem",     cid:"I10 - Hipertensão",        procedimento:"0301010072 - Aferição de PA", setor:"Recepção",   status:"Realizado",  tipo:"Retorno",            usuario:"700006", nomeUsuario:"Roberto Martins Silva",    cns:"700 000 006 789 0", horario:"10:30", qtd:31, pct:"14,1%", sexo:"Masculino", municipio:"Agronômica", diagnostico:"Hipertensão essencial", queixa:"Tontura",   prioridade:"Normal", risco:"Médio Risco"},
    {unidade:"1 - PREFEITURA MUNICIPAL DE ATALANTA", data:"06/05/2026", profissional:"34 - MARCO ANTONIO PADILHA NETTO",     especialidade:"Clínica Geral",  cid:"K21 - Refluxo",            procedimento:"0101010010 - Consulta Médica", setor:"Médico",     status:"Confirmado", tipo:"Consulta Médica",   usuario:"700007", nomeUsuario:"Luciana Ramos Ferreira",   cns:"700 000 007 890 1", horario:"11:00", qtd:15, pct:"6,8%",  sexo:"Feminino", municipio:"Atalanta", diagnostico:"Doença do refluxo",     queixa:"Azia",      prioridade:"Normal", risco:"Baixo Risco"},
    {unidade:"1 - PREFEITURA MUNICIPAL DE ATALANTA", data:"06/05/2026", profissional:"141 - MARIA FERNANDA STEINHEUSER",       especialidade:"Psicologia",     cid:"F32 - Episódio depressivo",procedimento:"0201010429 - Eletrocardiograma",setor:"Vacinas",   status:"Pendente",   tipo:"Urgência",           usuario:"700008", nomeUsuario:"Paulo Roberto Nascimento",  cns:"700 000 008 901 2", horario:"11:30", qtd:43, pct:"19,6%", sexo:"Masculino", municipio:"Atalanta", diagnostico:"Depressão leve",        queixa:"Insônia",   prioridade:"Urgente",risco:"Alto Risco"},
  ];

  // Apply active filters to narrow the data pool
  const activeProf   = getActiveVal("Profissional");
  const activeUnid   = getActiveVal("Unidade de Saúde de Atendimento") || getActiveVal("Unidade de Saúde");
  const activeEspec  = getActiveVal("Especialidade");
  const activeSetor  = getActiveVal("Setor");
  const activeStatus = getActiveVal("Status");
  const activeTipo   = getActiveVal("Tipo de Consulta");
  const activeCid    = getActiveVal("CID");

  const filteredPool = DATA_POOL.filter(r => {
    if (activeProf   && !r.profissional.includes(activeProf.split(" - ")[0]))   return false;
    if (activeUnid   && !r.unidade.includes(activeUnid.split(" - ")[0]))        return false;
    if (activeEspec  && r.especialidade !== activeEspec)                         return false;
    if (activeSetor  && r.setor !== activeSetor)                                 return false;
    if (activeStatus && r.status !== activeStatus)                               return false;
    if (activeTipo   && r.tipo !== activeTipo)                                   return false;
    if (activeCid    && !r.cid.startsWith(activeCid.split(" - ")[0]))           return false;
    return true;
  });

  const pool = filteredPool.length > 0 ? filteredPool : DATA_POOL;

  // Apply sort if configured
  const sortedPool = sortCol ? [...pool].sort((a,b)=>{
    const av = colVal(a, sortCol) || "";
    const bv = colVal(b, sortCol) || "";
    const num_a = parseFloat(av.replace(/[^\d.-]/g,""));
    const num_b = parseFloat(bv.replace(/[^\d.-]/g,""));
    const cmp = !isNaN(num_a)&&!isNaN(num_b) ? num_a-num_b : av.localeCompare(bv,"pt-BR");
    return sortDir==="asc" ? cmp : -cmp;
  }) : pool;

  // ── Map a column name to a value from a pool row ──────────────────────────
  const colVal = (row, col) => {
    if (col === "Quantidade")                                      return row.qtd.toString();
    if (col === "Percentual")                                      return row.pct;
    if (col === "Data")                                            return row.data;
    if (col === "Profissional" || col === "Nome do Profissional")  return row.profissional;
    if (col.startsWith("Unidade de Saúde"))                       return row.unidade.replace(/^\d+ - /,"");
    if (col === "Nome do Usuário")                                 return row.nomeUsuario;
    if (col === "Usuário")                                         return row.usuario;
    if (col === "CNS")                                             return row.cns;
    if (col === "Especialidade")                                   return row.especialidade;
    if (col === "CID")                                             return row.cid.split(" - ")[0];
    if (col === "CIAP")                                            return "A97";
    if (col === "Status")                                          return row.status;
    if (col === "Horário")                                         return row.horario;
    if (col === "Tipo de Consulta")                                return row.tipo;
    if (col === "Setor")                                           return row.setor;
    if (col === "Diagnóstico")                                     return row.diagnostico;
    if (col === "Queixa Principal")                                return row.queixa;
    if (col === "Sexo")                                            return row.sexo;
    if (col === "Município de Endereço")                           return row.municipio;
    if (col === "Estratificação de Risco")                         return row.risco;
    if (col === "Prioridade")                                      return row.prioridade;
    if (col === "Procedimento" || col === "Procedimento de Consulta") return row.procedimento.split(" - ")[0];
    if (col === "Caráter de Atendimento")                         return "Eletivo";
    if (col === "CBO Profissional")                               return "225125";
    if (col === "Ação Programática")                              return "Hipertensão";
    if (col === "Convênio")                                       return "SUS";
    if (col === "Motivo da Consulta")                             return "Consulta de rotina";
    if (col === "Prontuário")                                     return "00" + row.usuario;
    if (col === "Data de Nascimento")                             return "15/03/1984";
    if (col === "Bairro")                                         return "Centro";
    if (col === "Encaminhamento")                                 return "Cardiologia";
    if (col === "Prescrição")                                     return "Sim";
    if (col === "Exame Solicitado")                               return "Hemograma";
    if (col === "Resultado de Exame")                             return "Normal";
    if (col === "Pré-Natal")                                      return "Não";
    if (col === "Medicamento")                                    return "Losartana 50mg";
    if (col === "Dosagem")                                        return "1cp/dia";
    if (col === "Especialidade de Destino")                       return "Cardiologia";
    if (col === "Idade")                                          return "42";
    return "—";
  };

  // Compute total for a column
  const colTotal = (col) => {
    if (col === "Quantidade") return sortedPool.reduce((a,r)=>a+r.qtd,0).toLocaleString("pt-BR");
    if (col === "Percentual") return "100%";
    return "—";
  };

  // ── Build hierarchical rows from sortedPool ───────────────────────────────
  const buildRows = () => {
    const rows = [];
    let lastG = {};

    const groupKey = (field, row) => {
      if (field.includes("Unidade"))    return row.unidade;
      if (field === "Data")             return row.data;
      if (field === "Profissional" || field === "Nome do Profissional") return row.profissional;
      if (field === "Especialidade")    return row.especialidade;
      if (field === "Setor")            return row.setor;
      if (field === "Status")           return row.status;
      if (field === "Tipo de Consulta") return row.tipo;
      if (field === "CID")              return row.cid;
      if (field === "Sexo")             return row.sexo;
      if (field.includes("Risco"))      return row.risco;
      if (field === "Diagnóstico")      return row.diagnostico;
      if (field === "Município de Endereço") return row.municipio;
      if (field === "Ação Programática")    return "Hipertensão";
      return field;
    };

    const subtotal = (gi, val) => {
      const key = groups[gi];
      return sortedPool.filter(r => groupKey(key, r) === val).reduce((a,r) => a+r.qtd, 0);
    };

    sortedPool.forEach((r) => {
      groups.forEach((g, gi) => {
        const val = groupKey(g, r);
        if (val !== lastG[gi]) {
          for (let j = gi; j < groups.length; j++) lastG[j] = null;
          lastG[gi] = val;
          rows.push({ type:"group", level:gi, label:`${g}: ${val}`, sub: subtotal(gi, val) });
        }
      });
      rows.push({ type:"data", row:r });
    });
    return rows;
  };

  const tableRows = buildRows();

  const today = new Date();
  const dateStr = `${String(today.getDate()).padStart(2,'0')}/${String(today.getMonth()+1).padStart(2,'0')}/${today.getFullYear()}`;
  const timeStr = `${String(today.getHours()).padStart(2,'0')}:${String(today.getMinutes()).padStart(2,'0')}:${String(today.getSeconds()).padStart(2,'0')}`;

  return (
    <Modal title="Pré-visualização" onClose={onClose} wide
      footer={<>
        <Btn variant="ghost"><Download size={13}/> PDF</Btn>
        <Btn variant="ghost"><BarChart2 size={13}/> XLSX</Btn>
        <Btn variant="ghost" onClick={()=>window.print()}><Printer size={13}/> Imprimir</Btn>
        <Btn variant="primary" onClick={onClose}>Fechar</Btn>
      </>}>

      {/* Meta summary */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 mb-3 text-xs text-slate-500">
        <span><b className="text-slate-700">Módulo:</b> <span className="text-blue-600">{module.label}</span></span>
        {groups.length>0&&<span><b className="text-slate-700">Agrupamentos:</b> <span className="text-blue-600">{groups.join(" › ")}</span></span>}
        {cols.length>0&&<span><b className="text-slate-700">Colunas:</b> <span className="text-blue-600">{cols.join(", ")}</span></span>}
        {filters.length>0&&<span><b className="text-slate-700">Filtros:</b> <span className="text-blue-600">{filters.map(f=>f.field+(f.cond?.val?`: ${f.cond.val}`:f.cond?.type==="daterange"?` (${f.cond.from} - ${f.cond.to})`:"")).join(", ")}</span></span>}
        {sortCol&&<span><b className="text-slate-700">Ordenação:</b> <span className="text-blue-600">{sortCol} {sortDir==="asc"?"↑ crescente":"↓ decrescente"}</span></span>}
      </div>

      {/* Print settings indicator */}
      <div className="flex items-center gap-3 mb-3 px-1">
        <span className="text-xs text-slate-400 flex items-center gap-1.5">
          <Printer size={11}/> {orientation} · {paperLabel}
          {zebrado && <span className="inline-flex items-center gap-1">· Zebrado <span className="w-3 h-3 rounded-sm border border-slate-300 inline-block" style={{background:zebraColor}}/></span>}
        </span>
      </div>

      {/* Report document */}
      <div className="border border-slate-300 rounded-lg overflow-hidden shadow-sm bg-white text-[11px]"
        style={{
          maxWidth: isLandscape ? "100%" : "680px",
          margin: "0 auto",
          transform: isLandscape ? "scale(0.97)" : "none",
          transformOrigin: "top left",
        }}>

        {/* Report header - like printed output */}
        <div className="border-b-2 border-slate-400 p-3">
          <div className="flex items-start gap-3">
            {/* Brasão placeholder */}
            <div className="w-14 h-14 rounded border-2 border-slate-300 flex flex-col items-center justify-center flex-shrink-0 bg-slate-50">
              <Shield size={20} className="text-slate-400"/>
              <span className="text-[8px] text-slate-400 mt-0.5 text-center leading-tight">Brasão Municipal</span>
            </div>
            {/* Header info */}
            <div className="flex-1">
              <p className="text-xs font-bold text-slate-800 uppercase">Prefeitura Municipal de Atalanta</p>
              <p className="text-[11px] font-semibold text-slate-700">{module.label}</p>
              {(() => {
                // find first daterange from any grouping condition or filter
                const allConds = groupings.flatMap(g=>g.conditions).concat(filters);
                const dr = allConds.find(c=>c.cond?.type==="daterange");
                return dr
                  ? <p className="text-[10px] text-slate-500">Data entre {dr.cond.from} e {dr.cond.to}</p>
                  : null;
              })()}
              {/* Active filters summary */}
              {filters.filter(f=>f.cond?.val).length>0&&(
                <p className="text-[10px] text-slate-500">
                  {filters.filter(f=>f.cond?.val).map(f=>`${f.field} = ${f.cond.val}`).join(" | ")}
                </p>
              )}
              <p className="text-[10px] text-slate-500">Agrupamento = {groups.join(" e ") || "Sem agrupamento"}</p>
            </div>
            {/* Right side info */}
            <div className="text-right text-[10px] text-slate-500 flex-shrink-0">
              <p className="font-medium text-slate-600">C.N.P.J.: 83.102.616/0001-09</p>
              <p>Página: 1 de 1</p>
              <p>Data: {dateStr}</p>
              <p>Horário: {timeStr}</p>
            </div>
          </div>
        </div>

        {groupings.length===0
          ? <div className="py-8 text-center text-slate-400 text-xs">Adicione pelo menos um agrupamento para visualizar</div>
          : (
            <div>
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-700 text-white">
                    <th className="text-left px-3 py-2 text-[10px] font-semibold uppercase tracking-wide border-r border-slate-600">
                      {groups[0]||"Agrupamento"}
                    </th>
                    {cols.map(c=>(
                      <th key={c} className="text-right px-3 py-2 text-[10px] font-semibold uppercase tracking-wide w-20">
                        <span className="inline-flex items-center justify-end gap-1">
                          {c}
                          {sortCol===c && (sortDir==="asc"?<IcoAsc/>:<IcoDesc/>)}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tableRows.map((r,i)=>{
                    if(r.type==="group") {
                      const indent = r.level*16;
                      const isMain = r.level===0;
                      return (
                        <tr key={i} style={{background: isMain?"#1e293b":r.level===1?"#f1f5f9":"#f8fafc"}}>
                          <td colSpan={1+cols.length} className="px-3 py-1.5 border-b border-slate-200" style={{paddingLeft:`${12+indent}px`}}>
                            <span className={`text-[10px] font-bold ${isMain?"text-white":r.level===1?"text-slate-700":"text-slate-500"}`}>
                              {isMain?"":"↳ "}{r.label}
                            </span>
                            {r.sub>0&&<span className={`ml-3 text-[10px] font-bold ${isMain?"text-slate-300":"text-slate-500"}`}>{r.sub.toLocaleString("pt-BR")}</span>}
                          </td>
                        </tr>
                      );
                    }
                    return (
                      <tr key={i} style={{background: zebrado && i%2!==0 ? zebraColor : "#ffffff"}}>
                        <td className="px-3 py-1 border-b border-slate-100 text-[10px] text-slate-700" style={{paddingLeft:`${12+groups.length*16}px`}}>
                          {r.row.profissional}
                        </td>
                        {cols.map((c,ci)=>(
                          <td key={ci} className="text-right px-3 py-1 border-b border-slate-100 text-[10px] text-slate-700 w-20">
                            {colVal(r.row,c)}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                  {/* Total row */}
                  <tr className="bg-slate-100 border-t-2 border-slate-400">
                    <td className="px-3 py-2 text-[10px] font-bold text-slate-800 uppercase tracking-wide">Total Geral</td>
                    {cols.map((c,ci)=>(
                      <td key={ci} className="text-right px-3 py-2 text-[10px] font-bold w-20" style={{color:T.brand}}>
                        {colTotal(c)}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )
        }
      </div>

      <p className="text-center text-[11px] text-slate-400 mt-3">Dados de exemplo para validação de layout</p>
    </Modal>
  );
};

// ─── Share modal ──────────────────────────────────────────────────────────────

const ShareModal = ({reportName,onClose,onConfirm}) => {
  const [sel,setSel]=useState(new Set([1]));
  const [setDefault,setSetDefault]=useState(false);
  const [favorite,setFavorite]=useState(false);

  const toggle = (id,checked) => setSel(p=>{const n=new Set(p);checked?n.add(id):n.delete(id);return n;});

  return (
    <Modal title="Gerenciar preferências" onClose={onClose}
      footer={<>
        <Btn variant="ghost" onClick={onClose}>Cancelar</Btn>
        <Btn variant="success" onClick={()=>onConfirm({shared:[...sel],isDefault:setDefault,favorite})}>
          <Check size={14}/> Confirmar
        </Btn>
      </>}>

      <p className="text-xs text-slate-500 mb-4 leading-relaxed">
        Configure como este relatório é exibido e com quem é compartilhado.
      </p>

      {/* Options */}
      <div className="space-y-1 mb-5">
        <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:bg-blue-50 hover:border-blue-200 transition-colors">
          <input type="checkbox" checked={setDefault} onChange={e=>setSetDefault(e.target.checked)} className="rounded accent-blue-600 w-4 h-4"/>
          <div className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
            <BookMarked size={14} className="text-blue-600"/>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-800">Tornar padrão</p>
            <p className="text-xs text-slate-400">Este relatório será o padrão ao abrir o módulo</p>
          </div>
        </label>
        <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:bg-amber-50 hover:border-amber-200 transition-colors">
          <input type="checkbox" checked={favorite} onChange={e=>setFavorite(e.target.checked)} className="rounded accent-amber-500 w-4 h-4"/>
          <div className="w-7 h-7 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
            <Star size={14} className="text-amber-500"/>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-800">Favoritar</p>
            <p className="text-xs text-slate-400">Aparece na seção de favoritos na lista</p>
          </div>
        </label>
      </div>

      {/* Privileges */}
      <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-2">Conceder acesso a operadores</p>
      <div className="space-y-0.5 rounded-xl border border-slate-200 overflow-hidden">
        {SHARE_USERS.map(u=>(
          <label key={u.id} className="flex items-center gap-3 px-3 py-2.5 hover:bg-slate-50 cursor-pointer transition-colors border-b border-slate-100 last:border-0">
            <input type="checkbox" checked={sel.has(u.id)} onChange={e=>toggle(u.id,e.target.checked)} className="rounded accent-blue-600 w-4 h-4"/>
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{background:u.color,color:u.tc}}>{u.initials}</div>
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-800">{u.name}</p>
              <p className="text-xs text-slate-400">{u.role}</p>
            </div>
            {sel.has(u.id)&&<Badge color="blue">com acesso</Badge>}
          </label>
        ))}
      </div>
    </Modal>
  );
};

// ─── Screen 1: List ───────────────────────────────────────────────────────────

const ReportList = ({reports,setReports,onNew,onEdit,onPreview,activeSection}) => {
  const [confirmDelete,setConfirmDelete]=useState(null);

  const toggleStar = id => setReports(p=>p.map(r=>r.id===id?{...r,starred:!r.starred}:r));
  const toggleDefault = id => setReports(p=>p.map(r=>r.id===id?{...r,default:!r.default}:{...r,default:false}));
  const deleteReport = id => { setReports(p=>p.filter(r=>r.id!==id)); setConfirmDelete(null); };

  const filterFn = r => {
    if(activeSection==="all")      return r.own;
    if(activeSection==="shared")   return !r.own;
    if(activeSection==="starred")  return r.starred;
    if(activeSection==="default")  return r.default;
    return true;
  };

  const filtered = reports.filter(filterFn);

  const ModIcon = ({moduleId,size=36})=>{
    const m=MODULES.find(x=>x.id===moduleId)||MODULES[0];
    const I=m.Icon;
    return <div className="rounded-xl flex items-center justify-center flex-shrink-0" style={{width:size,height:size,background:m.bg}}><I size={size*.42} style={{color:m.color}}/></div>;
  };

  const Card = ({r})=>{
    const m=MODULES.find(x=>x.id===r.moduleId)||MODULES[0];
    return (
      <div className="bg-white rounded-2xl border border-slate-200 px-4 py-3.5 flex items-start gap-3.5 hover:shadow-md hover:border-slate-300 transition-all group">
        <ModIcon moduleId={r.moduleId}/>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-0.5">
            <span className="text-sm font-bold text-slate-900">{r.name}</span>
            {!r.own&&<Badge color="blue"><Users size={9}/> compartilhado</Badge>}
            {r.default&&<Badge color="green"><BookMarked size={9}/> padrão</Badge>}
            {r.starred&&<Badge color="amber"><Star size={9}/> favorito</Badge>}
          </div>
          <p className="text-xs text-slate-400 mb-2">{m.label} · atualizado em {r.updatedAt}</p>
          <div className="flex flex-wrap gap-1.5">
            {r.groupings.map(g=><span key={g.field} className="text-xs px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">{g.field}</span>)}
          </div>
        </div>
        <div className="flex gap-2 flex-shrink-0 items-center">
          <button onClick={()=>toggleStar(r.id)}
            className={`p-2 rounded-lg border transition-all ${r.starred?"bg-amber-50 border-amber-200 text-amber-500":"bg-white border-slate-200 text-slate-400 hover:text-amber-400 hover:border-amber-200 hover:bg-amber-50"}`}
            title={r.starred?"Remover favorito":"Favoritar"}>
            <Star size={13} fill={r.starred?"currentColor":"none"}/>
          </button>
          <Btn variant="primary" onClick={()=>r.own?onEdit(r):onEdit({...r,name:"Cópia de "+r.name,own:true,id:Date.now()})} className="!text-xs !py-1.5 !px-3">
            <FileText size={12}/> Abrir
          </Btn>
          {r.own&&(
            <button onClick={()=>setConfirmDelete(r.id)}
              className="p-2 rounded-lg border border-slate-200 bg-slate-100 text-slate-500 hover:text-red-500 hover:bg-red-50 hover:border-red-200 transition-all">
              <Trash2 size={13}/>
            </button>
          )}
        </div>
      </div>
    );
  };

  const sectionLabel = {all:"Meus relatórios",shared:"Compartilhados comigo",starred:"Favoritos",default:"Padrão"}[activeSection]||"Relatórios";

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Relatórios</h1>
          <p className="text-sm text-slate-500 mt-1">Seus relatórios salvos e compartilhados com você</p>
        </div>
        <Btn variant="primary" onClick={onNew}><Plus size={15}/> Novo relatório</Btn>
      </div>

      {filtered.length===0
        ? <div className="text-center py-16 rounded-2xl border border-dashed border-slate-200 bg-white">
            <FileText size={32} className="text-slate-200 mx-auto mb-3"/>
            <p className="text-sm font-medium text-slate-500">Nenhum relatório nesta seção</p>
            <p className="text-xs text-slate-400 mt-1">Crie um novo relatório ou explore outras seções</p>
          </div>
        : <>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">{sectionLabel}</p>
            <div className="space-y-3">{filtered.map(r=><Card key={r.id} r={r}/>)}</div>
          </>
      }

      {confirmDelete&&(
        <Modal title="Excluir relatório" onClose={()=>setConfirmDelete(null)}
          footer={<>
            <Btn variant="ghost" onClick={()=>setConfirmDelete(null)}>Cancelar</Btn>
            <Btn variant="danger" onClick={()=>deleteReport(confirmDelete)}><Trash2 size={13}/> Excluir</Btn>
          </>}>
          <p className="text-sm text-slate-600">Tem certeza que deseja excluir este relatório? Esta ação não pode ser desfeita.</p>
        </Modal>
      )}
    </div>
  );
};

// ─── Screen 2: Picker ─────────────────────────────────────────────────────────

const ModulePicker = ({onSelect,onBack})=>(
  <div style={{maxWidth:"680px",margin:"0 auto",padding:"32px 24px"}}>
    <button onClick={onBack}
      style={{display:"flex",alignItems:"center",gap:"6px",fontSize:"13px",color:"#64748b",background:"none",border:"none",cursor:"pointer",marginBottom:"24px",padding:0}}
      onMouseEnter={e=>e.currentTarget.style.color="#1e293b"}
      onMouseLeave={e=>e.currentTarget.style.color="#64748b"}>
      <ArrowLeft size={14}/> voltar
    </button>
    <h1 style={{fontSize:"22px",fontWeight:700,color:"#0f172a",margin:"0 0 4px"}}>Novo relatório</h1>
    <p style={{fontSize:"13px",color:"#64748b",margin:"0 0 24px"}}>Escolha sobre qual módulo este relatório será gerado</p>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"12px"}}>
      {MODULES.map(m=>{const I=m.Icon;return(
        <button key={m.id} onClick={()=>onSelect(m)}
          style={{display:"flex",alignItems:"center",gap:"14px",padding:"16px 18px",background:"white",borderRadius:"14px",border:"1.5px solid #e2e8f0",cursor:"pointer",textAlign:"left",transition:"all .15s"}}
          onMouseEnter={e=>{e.currentTarget.style.borderColor="#2563eb";e.currentTarget.style.boxShadow="0 4px 12px rgba(37,99,235,.1)";}}
          onMouseLeave={e=>{e.currentTarget.style.borderColor="#e2e8f0";e.currentTarget.style.boxShadow="none";}}>
          <div style={{width:"44px",height:"44px",borderRadius:"12px",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,background:m.bg}}>
            <I size={20} style={{color:m.color}}/>
          </div>
          <div style={{flex:1,minWidth:0}}>
            <p style={{margin:"0 0 2px",fontSize:"14px",fontWeight:600,color:"#1e293b"}}>{m.label}</p>
            <p style={{margin:0,fontSize:"12px",color:"#94a3b8"}}>{m.desc}</p>
          </div>
          <ChevronRight size={15} style={{color:"#cbd5e1",flexShrink:0}}/>
        </button>
      );})}
    </div>
  </div>
);

// ─── Live Preview (inline, updates in real time) ────────────────────────────

const LivePreview = ({module, name, groupings, columns, filters, printOpts, colSorts, wordWrap}) => {
  const groups  = groupings.map(g => g.field);
  const cols    = columns.length ? columns : [];
  const zebrado     = printOpts?.zebrado !== false;
  const zebraColor  = printOpts?.zebraColor || "#EFF6FF";

  const getActiveVal = (field) => {
    const f = filters.find(x => x.field === field);
    if (f?.cond?.val) return f.cond.val;
    for (const g of groupings) {
      const c = g.conditions.find(x => x.field === field);
      if (c?.cond?.val) return c.cond.val;
    }
    return null;
  };

  const getDateRange = () => {
    const all = [...filters, ...groupings.flatMap(g => g.conditions)];
    return all.find(c => c.cond?.type === "daterange")?.cond || null;
  };

  const dr = getDateRange();

  const DATA_POOL = [
    {unidade:"1 - PREFEITURA MUNICIPAL DE ATALANTA",data:"04/05/2026",profissional:"34 - MARCO ANTONIO PADILHA NETTO",     especialidade:"Clínica Geral", cbo:"225125 - Médico",          cid:"I10 - Hipertensão",    ciap:"K86",procedimento:"0101010010 - Consulta Médica",       setor:"Recepção",  status:"Confirmado",tipo:"Consulta Médica",   caráter:"Eletivo",   acao:"Hipertensão",         motivo:"Consulta de rotina",  usuario:"700001",nomeUsuario:"Ana Silva dos Santos",             cns:"700 000 001 234 5",prontuario:"00123456",nascimento:"15/03/1974",idade:52,sexo:"Feminino", municipio:"Atalanta",           bairro:"Centro",      diagnostico:"Hipertensão essencial",queixa:"Cefaleia",   encaminhamento:"Não",exame:"Hemograma",           resultadoExame:"Normal",   prioridade:"Normal", risco:"Alto Risco",       convenio:"SUS",medic:"Losartana 50mg",  dosagem:"1cp/dia",  horario:"08:00",qtd:31,pctNum:14.1,pct:"14,1%"},
    {unidade:"1 - PREFEITURA MUNICIPAL DE ATALANTA",data:"04/05/2026",profissional:"50 - GISLAINE THAIS DA SILVA DE SOUZA",especialidade:"Enfermagem",    cbo:"223505 - Enfermeiro",      cid:"Z00 - Exame geral",    ciap:"A97",procedimento:"0301010072 - Aferição de PA",        setor:"Enfermagem",status:"Realizado",  tipo:"Retorno",            caráter:"Rotina",    acao:"Saúde da Mulher",     motivo:"Retorno",             usuario:"700002",nomeUsuario:"João Pedro Almeida",               cns:"700 000 002 345 6",prontuario:"00234567",nascimento:"22/07/1988",idade:37,sexo:"Masculino",municipio:"Atalanta",           bairro:"Bela Vista",  diagnostico:"Exame de rotina",      queixa:"Consulta",   encaminhamento:"Não",exame:"Glicemia",            resultadoExame:"Normal",   prioridade:"Normal", risco:"Baixo Risco",      convenio:"SUS",medic:"Metformina 850mg",dosagem:"2cp/dia",  horario:"08:30",qtd:22,pctNum:10.0,pct:"10,0%"},
    {unidade:"1 - PREFEITURA MUNICIPAL DE ATALANTA",data:"04/05/2026",profissional:"52 - ANA CLAUDIA DEMARCHI VASSELAI",   especialidade:"Ginecologia",   cbo:"225125 - Médico",          cid:"Z34 - Supervisão grav.",ciap:"W78",procedimento:"0101010010 - Consulta Médica",       setor:"Médico",    status:"Confirmado",tipo:"Pré-natal",          caráter:"Eletivo",   acao:"Saúde da Mulher",     motivo:"Pré-natal",           usuario:"700003",nomeUsuario:"Maria Aparecida de Souza Lima",     cns:"700 000 003 456 7",prontuario:"00345678",nascimento:"10/11/1996",idade:29,sexo:"Feminino", municipio:"Presidente Getúlio", bairro:"São Paulo",   diagnostico:"Gestação normal",      queixa:"Pré-natal",  encaminhamento:"Não",exame:"Ultrassom",           resultadoExame:"Normal",   prioridade:"Normal", risco:"Baixo Risco",      convenio:"SUS",medic:"Ácido Fólico",    dosagem:"1cp/dia",  horario:"09:00",qtd:5, pctNum:2.3, pct:"2,3%"},
    {unidade:"1 - PREFEITURA MUNICIPAL DE ATALANTA",data:"04/05/2026",profissional:"56 - DAIANA ESSER",                    especialidade:"Enfermagem",    cbo:"223505 - Enfermeiro",      cid:"E11 - Diabetes tipo 2",ciap:"T90",procedimento:"0304010088 - Curativo",              setor:"Enfermagem",status:"Realizado",  tipo:"Retorno",            caráter:"Urgência",  acao:"Diabetes",            motivo:"Controle",            usuario:"700004",nomeUsuario:"Carlos Eduardo Lima",               cns:"700 000 004 567 8",prontuario:"00456789",nascimento:"05/06/1962",idade:63,sexo:"Masculino",municipio:"Atalanta",           bairro:"Progresso",   diagnostico:"Diabetes tipo 2",      queixa:"Controle",   encaminhamento:"Sim",exame:"Glicemia em jejum",   resultadoExame:"Alterado",  prioridade:"Alta",   risco:"Muito Alto Risco", convenio:"SUS",medic:"Insulina NPH",     dosagem:"20UI/noite",horario:"09:30",qtd:3, pctNum:1.4, pct:"1,4%"},
    {unidade:"1 - PREFEITURA MUNICIPAL DE ATALANTA",data:"05/05/2026",profissional:"34 - MARCO ANTONIO PADILHA NETTO",     especialidade:"Clínica Geral", cbo:"225125 - Médico",          cid:"J00 - Rinofaringite",  ciap:"R74",procedimento:"0101010010 - Consulta Médica",       setor:"Médico",    status:"Confirmado",tipo:"Consulta Médica",   caráter:"Eletivo",   acao:"Saúde da Criança",    motivo:"Consulta de rotina",  usuario:"700005",nomeUsuario:"Fernanda Costa Pereira",           cns:"700 000 005 678 9",prontuario:"00567890",nascimento:"30/09/2001",idade:24,sexo:"Feminino", municipio:"Atalanta",           bairro:"Centro",      diagnostico:"Rinofaringite aguda",  queixa:"Tosse",      encaminhamento:"Não",exame:"Sem solicitação",     resultadoExame:"—",        prioridade:"Normal", risco:"Baixo Risco",      convenio:"SUS",medic:"Amoxicilina 500mg",dosagem:"1cp 8/8h", horario:"10:00",qtd:25,pctNum:11.4,pct:"11,4%"},
    {unidade:"1 - PREFEITURA MUNICIPAL DE ATALANTA",data:"05/05/2026",profissional:"50 - GISLAINE THAIS DA SILVA DE SOUZA",especialidade:"Enfermagem",    cbo:"223505 - Enfermeiro",      cid:"I10 - Hipertensão",    ciap:"K86",procedimento:"0301010072 - Aferição de PA",        setor:"Recepção",  status:"Realizado",  tipo:"Retorno",            caráter:"Rotina",    acao:"Hipertensão",         motivo:"Retorno",             usuario:"700006",nomeUsuario:"Roberto Martins Silva",             cns:"700 000 006 789 0",prontuario:"00678901",nascimento:"14/02/1958",idade:68,sexo:"Masculino",municipio:"Agronômica",         bairro:"São José",    diagnostico:"Hipertensão essencial",queixa:"Tontura",    encaminhamento:"Não",exame:"Eletrocardiograma",   resultadoExame:"Normal",   prioridade:"Normal", risco:"Médio Risco",      convenio:"SUS",medic:"Anlodipino 5mg",  dosagem:"1cp/dia",  horario:"10:30",qtd:31,pctNum:14.1,pct:"14,1%"},
    {unidade:"1 - PREFEITURA MUNICIPAL DE ATALANTA",data:"06/05/2026",profissional:"34 - MARCO ANTONIO PADILHA NETTO",     especialidade:"Clínica Geral", cbo:"225125 - Médico",          cid:"K21 - Refluxo",        ciap:"D84",procedimento:"0101010010 - Consulta Médica",       setor:"Médico",    status:"Confirmado",tipo:"Consulta Médica",   caráter:"Eletivo",   acao:"Saúde do Idoso",      motivo:"Consulta de rotina",  usuario:"700007",nomeUsuario:"Luciana Ramos Ferreira",            cns:"700 000 007 890 1",prontuario:"00789012",nascimento:"27/04/1979",idade:47,sexo:"Feminino", municipio:"Atalanta",           bairro:"Centro",      diagnostico:"Refluxo gastroesof.",  queixa:"Azia",       encaminhamento:"Não",exame:"Endoscopia",          resultadoExame:"Pendente",  prioridade:"Normal", risco:"Baixo Risco",      convenio:"Unimed",medic:"Omeprazol 20mg",  dosagem:"1cp/dia",  horario:"11:00",qtd:15,pctNum:6.8, pct:"6,8%"},
    {unidade:"1 - PREFEITURA MUNICIPAL DE ATALANTA",data:"06/05/2026",profissional:"141 - MARIA FERNANDA STEINHEUSER",     especialidade:"Psicologia",    cbo:"251510 - Psicólogo",       cid:"F32 - Ep. depressivo", ciap:"P76",procedimento:"0201010429 - Eletrocardiograma",      setor:"Vacinas",   status:"Pendente",   tipo:"Urgência",           caráter:"Emergência", acao:"Saúde Mental",       motivo:"Urgência",            usuario:"700008",nomeUsuario:"Paulo Roberto Nascimento",          cns:"700 000 008 901 2",prontuario:"00890123",nascimento:"03/12/1985",idade:40,sexo:"Masculino",municipio:"Atalanta",           bairro:"Bela Vista",  diagnostico:"Depressão leve",       queixa:"Insônia",    encaminhamento:"Sim",exame:"Sem solicitação",     resultadoExame:"—",        prioridade:"Urgente",risco:"Alto Risco",       convenio:"SUS",medic:"Sertralina 50mg",  dosagem:"1cp/dia",  horario:"11:30",qtd:43,pctNum:19.6,pct:"19,6%"},
  ];

  const colVal = (row, col) => {
    switch(col) {
      case "Quantidade":                    return row.qtd.toString();
      case "Percentual":                    return row.pct;
      case "Data":                          return row.data;
      case "Profissional":
      case "Nome do Profissional":          return row.profissional;
      case "Especialidade":                 return row.especialidade;
      case "CBO Profissional":              return row.cbo;
      case "CID":                           return row.cid;
      case "CIAP":                          return row.ciap;
      case "Procedimento":
      case "Procedimento de Consulta":      return row.procedimento;
      case "Setor":                         return row.setor;
      case "Status":                        return row.status;
      case "Tipo de Consulta":              return row.tipo;
      case "Caráter de Atendimento":        return row.caráter;
      case "Ação Programática":             return row.acao;
      case "Motivo da Consulta":            return row.motivo;
      case "Nome do Usuário":               return row.nomeUsuario;
      case "Usuário":                       return row.usuario;
      case "CNS":                           return row.cns;
      case "Prontuário":                    return row.prontuario;
      case "Data de Nascimento":            return row.nascimento;
      case "Idade":                         return row.idade.toString();
      case "Sexo":                          return row.sexo;
      case "Município de Endereço":         return row.municipio;
      case "Bairro":                        return row.bairro;
      case "Diagnóstico":                   return row.diagnostico;
      case "Queixa Principal":              return row.queixa;
      case "Encaminhamento":                return row.encaminhamento;
      case "Exame Solicitado":              return row.exame;
      case "Resultado de Exame":            return row.resultadoExame;
      case "Estratificação de Risco":       return row.risco;
      case "Prioridade":                    return row.prioridade;
      case "Convênio":                      return row.convenio;
      case "Medicamento":                   return row.medic;
      case "Dosagem":                       return row.dosagem;
      case "Horário":                       return row.horario;
      case "Pré-Natal":                     return row.especialidade==="Ginecologia" ? "Sim" : "Não";
      case "Prescrição":                    return row.medic ? "Sim" : "Não";
      case "Especialidade de Destino":      return row.encaminhamento==="Sim" ? "Cardiologia" : "—";
      default:
        if (col.startsWith("Unidade"))      return row.unidade.replace(/^\d+ - /,"");
        return "—";
    }
  };

  // Sort key that handles numbers, pt-BR percentages, dates (dd/mm/yyyy) and text
  const sortKey = (row, col) => {
    const v = colVal(row, col);
    // numeric columns
    if (col==="Quantidade") return row.qtd;
    if (col==="Idade")      return row.idade;
    if (col==="Percentual") return row.pctNum;
    // date dd/mm/yyyy → sortable yyyymmdd number
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(v)) {
      const [d,m,y] = v.split("/"); return parseInt(`${y}${m}${d}`,10);
    }
    // time hh:mm → minutes
    if (/^\d{2}:\d{2}$/.test(v)) {
      const [h,m] = v.split(":"); return parseInt(h)*60+parseInt(m);
    }
    return v.toLowerCase();
  };

  const groupKey = (field, row) => {
    if (field.includes("Unidade"))              return row.unidade;
    if (field==="Data")                         return row.data;
    if (field==="Profissional"||field==="Nome do Profissional") return row.profissional;
    if (field==="Especialidade")                return row.especialidade;
    if (field==="CBO Profissional")             return row.cbo;
    if (field==="Setor")                        return row.setor;
    if (field==="Status")                       return row.status;
    if (field==="Tipo de Consulta")             return row.tipo;
    if (field==="Caráter de Atendimento")       return row.caráter;
    if (field==="Ação Programática")            return row.acao;
    if (field==="CID")                          return row.cid;
    if (field==="CIAP")                         return row.ciap;
    if (field==="Sexo")                         return row.sexo;
    if (field.includes("Risco"))                return row.risco;
    if (field==="Prioridade")                   return row.prioridade;
    if (field==="Município de Endereço")        return row.municipio;
    if (field==="Bairro")                       return row.bairro;
    if (field==="Convênio")                     return row.convenio;
    if (field==="Diagnóstico")                  return row.diagnostico;
    if (field==="Motivo da Consulta")           return row.motivo;
    if (field==="Encaminhamento")               return row.encaminhamento;
    return field;
  };

  // Filter pool
  const pool = DATA_POOL.filter(r => {
    const ap = getActiveVal("Profissional")||getActiveVal("Nome do Profissional");
    const au = getActiveVal("Unidade de Saúde de Atendimento")||getActiveVal("Unidade de Saúde");
    const ae = getActiveVal("Especialidade");
    const as = getActiveVal("Setor");
    const ast = getActiveVal("Status");
    const at = getActiveVal("Tipo de Consulta");
    if (ap && !r.profissional.includes(ap.split(" - ")[0])) return false;
    if (au && !r.unidade.includes(au.split(" - ")[0]))       return false;
    if (ae && r.especialidade !== ae)                         return false;
    if (as && r.setor !== as)                                 return false;
    if (ast && r.status !== ast)                              return false;
    if (at && r.tipo !== at)                                  return false;
    return true;
  });

  // ── Sort + render rows ────────────────────────────────────────────────────
  const activeSorts = Object.entries(colSorts||{}).filter(([,d])=>d&&d!=="none");
  const isSorting   = activeSorts.length > 0;

  const sortedPool = isSorting
    ? [...pool].sort((a,b)=>{
        for (const [col,dir] of activeSorts) {
          const ak = sortKey(a,col), bk = sortKey(b,col);
          const cmp = (typeof ak==="number"&&typeof bk==="number")
            ? ak - bk
            : String(ak).localeCompare(String(bk),"pt-BR",{sensitivity:"base"});
          if (cmp!==0) return dir==="asc" ? cmp : -cmp;
        }
        return 0;
      })
    : pool;

  const buildRows = () => {
    if (groups.length===0 && cols.length===0) return [];

    // When sorting: flat list, no group headers
    if (isSorting) {
      return sortedPool.map(r=>({type:"data",row:r}));
    }

    // When not sorting: grouped hierarchy
    const rows=[]; let lastG={};
    pool.forEach(r=>{
      groups.forEach((g,gi)=>{
        const val = groupKey(g,r);
        if (val!==lastG[gi]) {
          for(let j=gi;j<groups.length;j++) lastG[j]=null;
          lastG[gi]=val;
          const sub = pool.filter(x=>groupKey(g,x)===val).reduce((a,x)=>a+x.qtd,0);
          rows.push({type:"group",level:gi,label:`${g}: ${val}`,sub});
        }
      });
      rows.push({type:"data",row:r});
    });
    return rows;
  };

  const tableRows = buildRows();
  const total = pool.reduce((a,r)=>a+r.qtd,0);

  const tdStyle = wordWrap
    ? {padding:"6px 10px",borderBottom:"1px solid #f1f5f9",fontSize:"11px",color:"#475569",wordBreak:"break-word",whiteSpace:"normal"}
    : {padding:"6px 10px",borderBottom:"1px solid #f1f5f9",fontSize:"11px",color:"#475569",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",maxWidth:"180px"};

  const today = new Date();
  const dateStr = `${String(today.getDate()).padStart(2,"0")}/${String(today.getMonth()+1).padStart(2,"0")}/${today.getFullYear()}`;
  const timeStr = `${String(today.getHours()).padStart(2,"0")}:${String(today.getMinutes()).padStart(2,"0")}:${String(today.getSeconds()).padStart(2,"0")}`;

  const isEmpty = groups.length===0 && cols.length===0;

  return (
    <div className="h-full flex flex-col bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Report header */}
      <div className="border-b-2 border-slate-300 p-3 flex-shrink-0">
        <div className="flex items-start gap-3">
          <div className="w-14 h-14 rounded border-2 border-slate-200 flex flex-col items-center justify-center flex-shrink-0 bg-slate-50">
            <Shield size={18} className="text-slate-300"/>
            <span style={{fontSize:"8px"}} className="text-slate-400 mt-0.5 text-center leading-tight">Brasão Municipal</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-slate-800 uppercase">Prefeitura Municipal de Atalanta</p>
            <p className="text-[11px] font-semibold text-slate-700">{module?.label||"Módulo"}</p>
            {name && <p className="text-[10px] text-slate-600 font-medium">{name}</p>}
            {dr && <p className="text-[10px] text-slate-500">Data entre {dr.from} e {dr.to}</p>}
            {groups.length>0 && <p className="text-[10px] text-slate-500">Agrupamento = {groups.join(" e ")}</p>}
          </div>
          <div className="text-right text-[10px] text-slate-500 flex-shrink-0">
            <p className="font-medium text-slate-600">C.N.P.J.: 83.102.616/0001-09</p>
            <p>Página: 1 de 1</p>
            <p>Data: {dateStr}</p>
            <p>Horário: {timeStr}</p>
          </div>
        </div>
      </div>

      {/* Flat sort indicator */}
      {isSorting && (
        <div style={{padding:"5px 12px",background:"#eff6ff",borderBottom:"1px solid #bfdbfe",flexShrink:0,display:"flex",alignItems:"center",gap:"8px"}}>
          <span style={{fontSize:"10px",color:"#2563eb",fontWeight:500}}>
            Ordenação ativa — visualização em lista plana
          </span>
          <span style={{fontSize:"10px",color:"#93c5fd"}}>·</span>
          <span style={{fontSize:"10px",color:"#64748b"}}>agrupamentos são exibidos no relatório salvo</span>
        </div>
      )}
      <div className="flex-1 overflow-auto">
        {isEmpty ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-8 py-16">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
              <FileText size={28} className="text-slate-300"/>
            </div>
            <p className="text-sm font-medium text-slate-400 mb-1">Nenhum campo configurado</p>
            <p className="text-xs text-slate-300">Adicione filtros, agrupamentos ou colunas no painel à esquerda para visualizar o relatório em tempo real.</p>
          </div>
        ) : (
          <table style={{width:"100%",borderCollapse:"collapse",tableLayout:"auto"}}>
            <colgroup>
              {/* Grouping column: flexible, takes remaining space */}
              {groups.length>0 && <col style={{width:"auto",minWidth:"120px"}}/>}
              {/* Data columns: fixed reasonable width based on content type */}
              {cols.map(c=>{
                const narrow = ["CID","Sexo","Idade","Horário","Usuário","Status","Percentual","Quantidade","Data","Prontuário","Setor"].includes(c);
                const wide   = ["Nome do Usuário","Unidade de Saúde de Atendimento","Profissional","Nome do Profissional","Diagnóstico","Unidade de Saúde"].includes(c);
                return <col key={c} style={{width: narrow?"72px": wide?"180px":"100px"}}/>;
              })}
            </colgroup>
            <thead>
              <tr style={{background:"#1e293b",position:"sticky",top:0,zIndex:1}}>
                {groups.length>0 && (
                  <th style={{textAlign:"left",padding:"8px 12px",fontSize:"10px",fontWeight:600,color:"#cbd5e1",textTransform:"uppercase",letterSpacing:"0.6px",borderRight:"1px solid #334155"}}>
                    {groups[0]}
                  </th>
                )}
                {cols.map(c=>{
                  const sort = colSorts?.[c]||"none";
                  const isNumeric = ["Quantidade","Percentual"].includes(c);
                  return (
                    <th key={c}
                      style={{
                        textAlign: isNumeric ? "right" : "left",
                        padding:"8px 12px",
                        fontSize:"10px",
                        fontWeight:600,
                        color:"#cbd5e1",
                        textTransform:"uppercase",
                        letterSpacing:"0.6px",
                        background: sort!=="none" ? "#1e3a5f" : "transparent",
                        borderLeft:"1px solid #334155",
                        whiteSpace:"nowrap",
                      }}>
                      <span data-col={c} style={{
                        display:"inline-flex",
                        alignItems:"center",
                        justifyContent: isNumeric ? "flex-end" : "flex-start",
                        gap:"5px",
                        width:"100%",
                        pointerEvents:"none",
                      }}>
                        <span>{c}</span>
                        <span style={{
                          display:"inline-flex",
                          alignItems:"center",
                          justifyContent:"center",
                          width:"14px",
                          height:"14px",
                          borderRadius:"3px",
                          background: sort!=="none" ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.06)",
                          flexShrink:0,
                          color: sort!=="none" ? "#93c5fd" : "#475569",
                        }}>
                          {sort==="asc"  ? <IcoAsc/>  : sort==="desc" ? <IcoDesc/> : <IcoSort/>}
                        </span>
                      </span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {tableRows.length===0 && (groups.length>0||cols.length>0) && (
                <tr><td colSpan={(groups.length>0?1:0)+cols.length} style={{textAlign:"center",padding:"32px",color:"#94a3b8",fontSize:"12px"}}>
                  Nenhum dado com os filtros aplicados
                </td></tr>
              )}
              {tableRows.map((r,i)=>{
                if(r.type==="group"){
                  const isMain = r.level===0;
                  const indent = 12 + r.level * 14;
                  return (
                    <tr key={i} style={{background: isMain ? "#334155" : r.level===1 ? "#f1f5f9" : "#f8fafc"}}>
                      <td colSpan={(groups.length>0?1:0)+cols.length}
                        style={{padding:`5px 12px`,paddingLeft:`${indent}px`,fontSize:"10px",fontWeight:700,
                          color: isMain ? "white" : "#334155",
                          borderBottom:"1px solid #e2e8f0",
                          borderTop: isMain && i>0 ? "2px solid #475569" : "none",
                        }}>
                        {!isMain && <span style={{color:"#94a3b8",marginRight:"4px"}}>↳</span>}
                        {r.label}
                        <span style={{marginLeft:"10px",fontSize:"10px",fontWeight:700,
                          color: isMain ? "#94a3b8" : "#64748b",
                        }}>{r.sub.toLocaleString("pt-BR")}</span>
                      </td>
                    </tr>
                  );
                }
                const bg = zebrado && i%2!==0 ? zebraColor : "#ffffff";
                return (
                  <tr key={i} style={{background:bg}}>
                    {groups.length>0 && (
                      <td style={{
                        ...tdStyle,
                        paddingLeft:`${12+groups.length*14}px`,
                        borderRight:"1px solid #f1f5f9",
                      }}>
                        {colVal(r.row, groups[groups.length-1]||groups[0])}
                      </td>
                    )}
                    {cols.map((c,ci)=>{
                      const isNumeric = ["Quantidade","Percentual"].includes(c);
                      return (
                        <td key={ci} style={{
                          ...tdStyle,
                          textAlign: isNumeric ? "right" : "left",
                          borderLeft:"1px solid #f1f5f9",
                        }}>
                          {colVal(r.row,c)}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
              {(groups.length>0||cols.length>0) && tableRows.length>0 && (
                <tr style={{background:"#f1f5f9",borderTop:"2px solid #cbd5e1"}}>
                  {groups.length>0 && (
                    <td style={{padding:"7px 12px",fontSize:"10px",fontWeight:700,color:"#1e293b",textTransform:"uppercase",letterSpacing:"0.5px"}}>
                      Total Geral
                    </td>
                  )}
                  {cols.map((c,ci)=>{
                    const isNumeric = ["Quantidade","Percentual"].includes(c);
                    return (
                      <td key={ci} style={{padding:"7px 12px",textAlign:isNumeric?"right":"left",fontSize:"10px",fontWeight:700,color:isNumeric?"#2563EB":"#94a3b8",borderLeft:"1px solid #e2e8f0"}}>
                        {c==="Quantidade" ? total.toLocaleString("pt-BR") : c==="Percentual" ? "100%" : "—"}
                      </td>
                    );
                  })}
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Footer note */}
      <div className="border-t border-slate-100 px-3 py-1.5 flex-shrink-0 bg-slate-50">
        <p className="text-[10px] text-slate-400 text-center">Pré-visualização em tempo real · dados de exemplo</p>
      </div>
    </div>
  );
};

// ─── Screen 3: Builder ────────────────────────────────────────────────────────

const Builder = ({module,initialName,initialState,onBack,onSaved,showToast})=>{
  const [name,setName]           = useState(initialName||"");
  const [groupings,setGroupings] = useState(initialState?.groupings||[]);
  const [columns,setColumns]     = useState(initialState?.columns||[]);
  const [filters,setFilters]     = useState(initialState?.filters||[]);
  // per-column sort: { "Quantidade": "asc", "Nome do Usuário": "desc", ... }
  const [colSorts,setColSorts]   = useState(initialState?.colSorts||{});
  const [wordWrap,setWordWrap]   = useState(initialState?.wordWrap!==false);
  const [addingG,setAddingG]     = useState(false);
  const [addingC,setAddingC]     = useState(false);
  const [addingF,setAddingF]     = useState(false);
  const [printOpen,setPrintOpen] = useState(false);
  const [printOpts,setPrintOpts] = useState({orientation:"Retrato",papel:"A4",zebrado:true,zebraColor:"#EFF6FF",margemSup:10,margemInf:10,margemEsq:10,margemDir:10});
  const [shareOpen,setShareOpen] = useState(false);
  const dragIdx = useRef(null);
  const fields = FIELDS[module.id]||[];

  const addG   = f=>{if(!groupings.find(g=>g.field===f))setGroupings(p=>[...p,{field:f,expanded:true,conditions:[]}]);setAddingG(false);};
  const remG   = i=>setGroupings(p=>p.filter((_,j)=>j!==i));
  const togG   = i=>setGroupings(p=>p.map((g,j)=>j===i?{...g,expanded:!g.expanded}:g));
  const addCond= (gi,f)=>setGroupings(p=>p.map((g,i)=>i!==gi?g:{...g,conditions:g.conditions.find(c=>c.field===f)?g.conditions:[...g.conditions,{field:f,cond:mkCond(f)}]}));
  const remCond= (gi,ci)=>setGroupings(p=>p.map((g,i)=>i!==gi?g:{...g,conditions:g.conditions.filter((_,j)=>j!==ci)}));
  const updCond= (gi,ci,val)=>setGroupings(p=>p.map((g,i)=>i!==gi?g:{...g,conditions:g.conditions.map((c,j)=>j!==ci?c:{...c,cond:val})}));

  const onGDragStart = i=>{ dragIdx.current=i; };
  const onGDragOver  = (e,i)=>e.preventDefault();
  const onGDrop      = (e,i)=>{ e.preventDefault(); const from=dragIdx.current; if(from===null||from===i) return; setGroupings(p=>{const a=[...p];const[m]=a.splice(from,1);a.splice(i,0,m);return a;}); dragIdx.current=null; };

  const addCol = f=>{if(!columns.includes(f))setColumns(p=>[...p,f]);setAddingC(false);};
  const remCol = i=>{const c=columns[i];setColumns(p=>p.filter((_,j)=>j!==i));setColSorts(p=>{const n={...p};delete n[c];return n;});};

  // Toggle sort for a column: none → asc → desc → none
  const cycleSort = col => setColSorts(p=>{
    const cur = p[col]||"none";
    const next = cur==="none"?"asc":cur==="asc"?"desc":"none";
    const n={...p};
    if(next==="none") delete n[col]; else n[col]=next;
    return n;
  });

  const addFil = f=>{if(!filters.find(x=>x.field===f))setFilters(p=>[...p,{field:f,cond:mkCond(f)}]);setAddingF(false);};
  const remFil = i=>setFilters(p=>p.filter((_,j)=>j!==i));
  const updFil = (i,val)=>setFilters(p=>p.map((f,j)=>j!==i?f:{...f,cond:val}));

  const valid = name.trim().length > 0;

  const handleSave = ()=>{
    if(!valid) return;
    onSaved({name,moduleId:module.id,groupings,columns,filters,colSorts,wordWrap});
    showToast(`"${name}" salvo com sucesso`);
  };

  const handleShare = prefs=>{
    setShareOpen(false);
    showToast(prefs.favorite?"Relatório favoritado":prefs.isDefault?"Definido como padrão":`Compartilhado com ${prefs.shared.length} operador(es)`);
  };

  const handlePrint = () => window.print();
  const handleExportPDF  = () => showToast("Exportando PDF...");
  const handleExportXLSX = () => showToast("Exportando XLSX...");

  return (
    <div style={{display:"flex",flexDirection:"column",height:"100%",background:"#f1f5f9",overflow:"hidden"}}>

      {/* ── BUILDER TOPBAR — matches system topbar style (white) ── */}
      <div style={{background:"white",borderBottom:"1px solid #e2e8f0",padding:"0 20px",height:"52px",display:"flex",alignItems:"center",gap:"8px",flexShrink:0,boxShadow:"0 1px 2px rgba(0,0,0,.04)"}}>
        {/* Breadcrumb */}
        <button onClick={onBack}
          style={{display:"flex",alignItems:"center",gap:"5px",fontSize:"13px",color:"#94a3b8",background:"none",border:"none",cursor:"pointer",padding:"4px 6px",borderRadius:"6px",transition:"all .15s",flexShrink:0}}
          onMouseEnter={e=>{e.currentTarget.style.background="#f1f5f9";e.currentTarget.style.color="#475569";}}
          onMouseLeave={e=>{e.currentTarget.style.background="transparent";e.currentTarget.style.color="#94a3b8";}}>
          <ArrowLeft size={13}/> Relatórios
        </button>
        <ChevronRight size={13} style={{color:"#e2e8f0",flexShrink:0}}/>
        <div style={{display:"flex",alignItems:"center",gap:"5px",flexShrink:0}}>
          <module.Icon size={12} style={{color:module.color}}/>
          <span style={{fontSize:"12px",color:"#94a3b8"}}>{module.label}</span>
        </div>
        <ChevronRight size={13} style={{color:"#e2e8f0",flexShrink:0}}/>
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="Nome do relatório..."
          style={{fontSize:"14px",fontWeight:600,color:"#0f172a",background:"transparent",border:"none",outline:"none",flex:1,minWidth:0,caretColor:"#2563eb"}}/>
        {/* Actions */}
        <div style={{display:"flex",gap:"5px",flexShrink:0}}>
          {[
            {label:"PDF",    icon:<Download size={11}/>, fn:handleExportPDF},
            {label:"XLSX",   icon:<BarChart2 size={11}/>,fn:handleExportXLSX},
            {label:"Imprimir",icon:<Printer size={11}/>, fn:handlePrint},
          ].map(({label,icon,fn})=>(
            <button key={label} onClick={fn}
              style={{display:"inline-flex",alignItems:"center",gap:"4px",padding:"5px 10px",borderRadius:"7px",fontSize:"12px",fontWeight:500,cursor:"pointer",background:"#f8fafc",border:"1px solid #e2e8f0",color:"#475569",transition:"all .15s"}}
              onMouseEnter={e=>{e.currentTarget.style.background="#f1f5f9";e.currentTarget.style.borderColor="#cbd5e1";}}
              onMouseLeave={e=>{e.currentTarget.style.background="#f8fafc";e.currentTarget.style.borderColor="#e2e8f0";}}>
              {icon} {label}
            </button>
          ))}
          <div style={{width:"1px",height:"20px",background:"#e2e8f0",alignSelf:"center",margin:"0 2px"}}/>
          <button onClick={()=>setShareOpen(true)}
            style={{display:"inline-flex",alignItems:"center",gap:"4px",padding:"5px 10px",borderRadius:"7px",fontSize:"12px",fontWeight:500,cursor:"pointer",background:"#f8fafc",border:"1px solid #e2e8f0",color:"#475569",transition:"all .15s"}}
            onMouseEnter={e=>{e.currentTarget.style.background="#f1f5f9";e.currentTarget.style.borderColor="#cbd5e1";}}
            onMouseLeave={e=>{e.currentTarget.style.background="#f8fafc";e.currentTarget.style.borderColor="#e2e8f0";}}>
            <Share2 size={11}/> Compartilhar
          </button>
          <button onClick={handleSave} disabled={!valid}
            style={{display:"inline-flex",alignItems:"center",gap:"4px",padding:"5px 14px",borderRadius:"7px",fontSize:"13px",fontWeight:600,cursor:valid?"pointer":"not-allowed",background:valid?"#2563eb":"#e2e8f0",border:"1px solid transparent",color:valid?"white":"#94a3b8",transition:"all .15s"}}
            onMouseEnter={e=>{if(valid)e.currentTarget.style.background="#1d4ed8";}}
            onMouseLeave={e=>{if(valid)e.currentTarget.style.background="#2563eb";}}>
            <Save size={11}/> Salvar
          </button>
        </div>
      </div>

      {/* ── MAIN SPLIT ── */}
      <div style={{flex:1,display:"flex",overflow:"hidden"}}>

        {/* LEFT — Config panel (1/3) */}
        <div style={{width:"340px",flexShrink:0,background:"#f8fafc",borderRight:"1px solid #e2e8f0",display:"flex",flexDirection:"column",overflow:"hidden"}}>
          <div style={{flex:1,overflowY:"auto",padding:"12px"}}>

            {/* FILTROS GERAIS */}
            <div style={{background:"white",borderRadius:"10px",border:"1px solid #e2e8f0",marginBottom:"10px",overflow:"hidden"}}>
              <div style={{display:"flex",alignItems:"center",gap:"8px",padding:"10px 12px",background:"#faf5ff",borderBottom:"1px solid #f3e8ff"}}>
                <div style={{width:"24px",height:"24px",borderRadius:"6px",background:"#ede9fe",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                  <Filter size={12} style={{color:"#7c3aed"}}/>
                </div>
                <div>
                  <p style={{margin:0,fontSize:"12px",fontWeight:600,color:"#374151"}}>Filtros gerais</p>
                  <p style={{margin:0,fontSize:"10px",color:"#9ca3af"}}>Restringe os registros antes de agrupar</p>
                </div>
              </div>
              <div style={{padding:"10px 12px"}}>
                {filters.map((f,i)=>(
                  <div key={f.field} style={{background:"#f8fafc",borderRadius:"8px",border:"1px solid #e2e8f0",padding:"8px 10px",marginBottom:"6px"}}>
                    <div style={{display:"flex",alignItems:"center",gap:"6px",marginBottom:"6px"}}>
                      <Filter size={10} style={{color:"#a78bfa",flexShrink:0}}/>
                      <span style={{fontSize:"11px",fontWeight:600,color:"#374151",flex:1}}>{f.field}</span>
                      <button onClick={()=>remFil(i)} style={{background:"none",border:"none",cursor:"pointer",color:"#d1d5db",padding:"2px",borderRadius:"4px",display:"flex"}}
                        onMouseEnter={e=>e.currentTarget.style.color="#ef4444"} onMouseLeave={e=>e.currentTarget.style.color="#d1d5db"}>
                        <X size={11}/>
                      </button>
                    </div>
                    <CondEditor cond={f.cond} onChange={val=>updFil(i,val)}/>
                  </div>
                ))}
                {addingF
                  ? <FieldSearch fields={fields} label="Campo para filtrar" onAdd={addFil} onCancel={()=>setAddingF(false)}/>
                  : <button onClick={()=>setAddingF(true)} style={{width:"100%",display:"flex",alignItems:"center",gap:"6px",padding:"7px 10px",borderRadius:"8px",border:"1px dashed #d1d5db",background:"transparent",color:"#9ca3af",fontSize:"12px",cursor:"pointer",transition:"all .15s"}}
                      onMouseEnter={e=>{e.currentTarget.style.borderColor="#7c3aed";e.currentTarget.style.color="#7c3aed";e.currentTarget.style.background="#faf5ff";}}
                      onMouseLeave={e=>{e.currentTarget.style.borderColor="#d1d5db";e.currentTarget.style.color="#9ca3af";e.currentTarget.style.background="transparent";}}>
                      <Plus size={12}/> Adicionar filtro
                    </button>
                }
              </div>
            </div>

            {/* AGRUPAMENTOS */}
            <div style={{background:"white",borderRadius:"10px",border:"1px solid #e2e8f0",marginBottom:"10px",overflow:"hidden"}}>
              <div style={{display:"flex",alignItems:"center",gap:"8px",padding:"10px 12px",background:"#eff6ff",borderBottom:"1px solid #dbeafe"}}>
                <div style={{width:"24px",height:"24px",borderRadius:"6px",background:"#dbeafe",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                  <Layers size={12} style={{color:"#2563eb"}}/>
                </div>
                <div>
                  <p style={{margin:0,fontSize:"12px",fontWeight:600,color:"#374151"}}>Agrupamentos</p>
                  <p style={{margin:0,fontSize:"10px",color:"#9ca3af"}}>Arraste para reordenar a hierarquia</p>
                </div>
              </div>
              <div style={{padding:"10px 12px"}}>
                {groupings.map((g,i)=>(
                  <GroupCard key={g.field} group={g} index={i} fields={fields}
                    onToggle={()=>togG(i)} onRemove={()=>remG(i)}
                    onAddCond={f=>addCond(i,f)} onRemoveCond={ci=>remCond(i,ci)} onUpdateCond={(ci,val)=>updCond(i,ci,val)}
                    onDragStart={onGDragStart} onDragOver={onGDragOver} onDrop={onGDrop}/>
                ))}
                {addingG
                  ? <FieldSearch fields={fields} label="Campo para agrupar" onAdd={addG} onCancel={()=>setAddingG(false)}/>
                  : <button onClick={()=>setAddingG(true)} style={{width:"100%",display:"flex",alignItems:"center",gap:"6px",padding:"7px 10px",borderRadius:"8px",border:"1px dashed #d1d5db",background:"transparent",color:"#9ca3af",fontSize:"12px",cursor:"pointer",transition:"all .15s"}}
                      onMouseEnter={e=>{e.currentTarget.style.borderColor="#2563eb";e.currentTarget.style.color="#2563eb";e.currentTarget.style.background="#eff6ff";}}
                      onMouseLeave={e=>{e.currentTarget.style.borderColor="#d1d5db";e.currentTarget.style.color="#9ca3af";e.currentTarget.style.background="transparent";}}>
                      <Plus size={12}/> Adicionar agrupamento
                    </button>
                }
              </div>
            </div>

            {/* COLUNAS */}
            <div style={{background:"white",borderRadius:"10px",border:"1px solid #e2e8f0",marginBottom:"10px",overflow:"hidden"}}>
              <div style={{display:"flex",alignItems:"center",gap:"8px",padding:"10px 12px",background:"#f0fdfa",borderBottom:"1px solid #ccfbf1"}}>
                <div style={{width:"24px",height:"24px",borderRadius:"6px",background:"#ccfbf1",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                  <AlignJustify size={12} style={{color:"#0d9488"}}/>
                </div>
                <div>
                  <p style={{margin:0,fontSize:"12px",fontWeight:600,color:"#374151"}}>Colunas do relatório</p>
                  <p style={{margin:0,fontSize:"10px",color:"#9ca3af"}}>Clique em ↑↓ no chip para ordenar cada coluna</p>
                </div>
              </div>
              <div style={{padding:"10px 12px"}}>
                <div style={{display:"flex",flexWrap:"wrap",gap:"6px",minHeight:"32px",marginBottom:"8px"}}>
                  {columns.map((c,i)=>{
                    const sort=colSorts[c]||"none";
                    return (
                      <div key={c} style={{display:"inline-flex",alignItems:"center",gap:"4px",padding:"4px 8px",borderRadius:"6px",border:`1px solid ${sort!=="none"?"#93c5fd":"#e2e8f0"}`,background:sort!=="none"?"#eff6ff":"#f8fafc",fontSize:"11px",fontWeight:500,color:sort!=="none"?"#1d4ed8":"#475569"}}>
                        {c}
                        <button
                          onClick={()=>cycleSort(c)}
                          title={sort==="none"?"Ordenar por este campo":sort==="asc"?"Crescente — clique para inverter":"Decrescente — clique para inverter"}
                          style={{background:"none",border:"none",cursor:"pointer",padding:"1px 2px",display:"inline-flex",alignItems:"center",color:sort!=="none"?"#2563eb":"#cbd5e1",flexShrink:0}}
                          onMouseEnter={e=>e.currentTarget.style.color="#2563eb"}
                          onMouseLeave={e=>e.currentTarget.style.color=sort!=="none"?"#2563eb":"#cbd5e1"}>
                          {sort==="asc" ? <IcoAsc/> : sort==="desc" ? <IcoDesc/> : <IcoSort/>}
                        </button>
                        <button onClick={()=>remCol(i)} style={{background:"none",border:"none",cursor:"pointer",color:"#cbd5e1",padding:"1px",display:"flex"}}
                          onMouseEnter={e=>e.currentTarget.style.color="#ef4444"} onMouseLeave={e=>e.currentTarget.style.color="#cbd5e1"}>
                          <X size={9}/>
                        </button>
                      </div>
                    );
                  })}
                </div>
                {addingC
                  ? <FieldSearch fields={fields} label="Campo para adicionar como coluna" onAdd={addCol} onCancel={()=>setAddingC(false)}/>
                  : <button onClick={()=>setAddingC(true)} style={{width:"100%",display:"flex",alignItems:"center",gap:"6px",padding:"7px 10px",borderRadius:"8px",border:"1px dashed #d1d5db",background:"transparent",color:"#9ca3af",fontSize:"12px",cursor:"pointer",transition:"all .15s"}}
                      onMouseEnter={e=>{e.currentTarget.style.borderColor="#0d9488";e.currentTarget.style.color="#0d9488";e.currentTarget.style.background="#f0fdfa";}}
                      onMouseLeave={e=>{e.currentTarget.style.borderColor="#d1d5db";e.currentTarget.style.color="#9ca3af";e.currentTarget.style.background="transparent";}}>
                      <Plus size={12}/> Adicionar coluna
                    </button>
                }
              </div>
            </div>

          </div>

          {/* RODAPÉ — config + checkbox */}
          <div style={{borderTop:"1px solid #e2e8f0",background:"white",padding:"10px 12px",flexShrink:0}}>
            {/* Quebra de linha */}
            <label style={{display:"flex",alignItems:"center",gap:"8px",cursor:"pointer",padding:"6px 8px",borderRadius:"8px",marginBottom:"8px",background:wordWrap?"#eff6ff":"#f8fafc",border:`1px solid ${wordWrap?"#bfdbfe":"#e2e8f0"}`,transition:"all .15s"}}>
              <input type="checkbox" checked={wordWrap} onChange={e=>setWordWrap(e.target.checked)} style={{accentColor:"#2563eb",width:"14px",height:"14px",cursor:"pointer",flexShrink:0}}/>
              <div>
                <p style={{margin:0,fontSize:"11px",fontWeight:600,color:"#374151"}}>Quebrar linha em textos longos</p>
                <p style={{margin:0,fontSize:"10px",color:"#9ca3af"}}>{wordWrap?"Texto longo quebra para próxima linha":"Texto longo cortado com reticências (…)"}</p>
              </div>
            </label>

            {/* Impressão colapsável */}
            <button onClick={()=>setPrintOpen(p=>!p)}
              style={{width:"100%",display:"flex",alignItems:"center",gap:"6px",padding:"6px 8px",borderRadius:"8px",border:"1px solid #e2e8f0",background:"#f8fafc",cursor:"pointer",fontSize:"11px",fontWeight:500,color:"#64748b",transition:"all .15s"}}
              onMouseEnter={e=>e.currentTarget.style.background="#f1f5f9"} onMouseLeave={e=>e.currentTarget.style.background="#f8fafc"}>
              <Printer size={13} style={{color:"#94a3b8"}}/>
              <span style={{flex:1,textAlign:"left"}}>Configurações de impressão</span>
              <span style={{fontSize:"10px",color:"#94a3b8"}}>{printOpen?"▲":"▼"}</span>
            </button>

            {printOpen&&(
              <div style={{marginTop:"8px",padding:"10px",background:"#f8fafc",borderRadius:"8px",border:"1px solid #e2e8f0"}}>
                <div style={{display:"flex",flexWrap:"wrap",gap:"10px",alignItems:"center"}}>
                  {[{label:"Orientação",key:"orientation",opts:["Retrato","Paisagem"]},{label:"Papel",key:"papel",opts:["A4","Carta","Ofício"]}].map(({label,key,opts})=>(
                    <label key={key} style={{display:"flex",alignItems:"center",gap:"4px",fontSize:"11px",color:"#6b7280"}}>
                      {label}
                      <select value={printOpts[key]} onChange={e=>setPrintOpts(p=>({...p,[key]:e.target.value}))}
                        style={{padding:"3px 6px",borderRadius:"6px",border:"1px solid #e2e8f0",fontSize:"11px",color:"#374151",background:"white"}}>
                        {opts.map(o=><option key={o}>{o}</option>)}
                      </select>
                    </label>
                  ))}
                  <label style={{display:"flex",alignItems:"center",gap:"4px",fontSize:"11px",color:"#6b7280",cursor:"pointer"}}>
                    <input type="checkbox" checked={printOpts.zebrado} onChange={e=>setPrintOpts(p=>({...p,zebrado:e.target.checked}))} style={{accentColor:"#2563eb"}}/>
                    Zebrado
                  </label>
                  {printOpts.zebrado&&(
                    <label style={{display:"flex",alignItems:"center",gap:"4px",fontSize:"11px",color:"#6b7280"}}>
                      Cor:
                      <input type="color" value={printOpts.zebraColor||"#EFF6FF"} onChange={e=>setPrintOpts(p=>({...p,zebraColor:e.target.value}))}
                        style={{width:"28px",height:"22px",borderRadius:"4px",border:"1px solid #e2e8f0",cursor:"pointer",padding:"1px"}}/>
                    </label>
                  )}
                </div>
                <div style={{display:"flex",alignItems:"center",gap:"6px",marginTop:"8px",fontSize:"11px",color:"#6b7280",flexWrap:"wrap"}}>
                  Margens (mm):
                  {["Sup","Inf","Esq","Dir"].map(k=>(
                    <label key={k} style={{display:"flex",alignItems:"center",gap:"3px"}}>
                      <span style={{color:"#9ca3af"}}>{k}</span>
                      <input type="number" value={printOpts[`margem${k}`]} onChange={e=>setPrintOpts(p=>({...p,[`margem${k}`]:e.target.value}))}
                        style={{width:"40px",padding:"3px 5px",borderRadius:"5px",border:"1px solid #e2e8f0",fontSize:"11px",color:"#374151",background:"white"}}/>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT — Live preview (2/3) */}
        <div style={{flex:1,padding:"12px",overflow:"hidden",display:"flex",flexDirection:"column",minWidth:0}}>
          {/* Preview header with per-column sort hint */}
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"8px",flexShrink:0}}>
            <p style={{margin:0,fontSize:"11px",color:"#94a3b8",display:"flex",alignItems:"center",gap:"6px"}}>
              <Eye size={11}/> Pré-visualização em tempo real · clique no cabeçalho da coluna para ordenar
            </p>
            {Object.keys(colSorts).length>0&&(
              <div style={{display:"flex",gap:"4px",flexWrap:"wrap"}}>
                {Object.entries(colSorts).map(([c,d])=>(
                  <span key={c} style={{display:"inline-flex",alignItems:"center",gap:"3px",padding:"2px 6px",borderRadius:"4px",background:"#eff6ff",border:"1px solid #bfdbfe",fontSize:"10px",color:"#1d4ed8"}}>
                    {d==="asc"?<IcoAsc/>:<IcoDesc/>} {c}
                    <button onClick={()=>cycleSort(c)} style={{background:"none",border:"none",cursor:"pointer",color:"#93c5fd",padding:"0 1px",display:"flex"}}><X size={9}/></button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Live preview — sort is controlled via column chips on the left panel */}
          <div style={{flex:1,overflow:"hidden",borderRadius:"12px",border:"1px solid #e2e8f0",boxShadow:"0 1px 3px rgba(0,0,0,.06)",display:"flex",flexDirection:"column",background:"white"}}>
            <div style={{flex:1,overflow:"hidden",display:"flex",flexDirection:"column"}}>
              <LivePreview
                module={module} name={name} groupings={groupings}
                columns={columns} filters={filters}
                printOpts={printOpts} colSorts={colSorts} wordWrap={wordWrap}/>
            </div>
          </div>
        </div>
      </div>

      {shareOpen&&<ShareModal reportName={name} onClose={()=>setShareOpen(false)} onConfirm={handleShare}/>}
    </div>
  );
};

// ─── Sidebar ──────────────────────────────────────────────────────────────────

const SideItem = ({icon:Icon,label,active,count,onClick})=>(
  <button onClick={onClick}
    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-left ${active?"bg-white/10 text-white":"text-slate-400 hover:text-slate-200 hover:bg-white/5"}`}>
    <Icon size={15} className="flex-shrink-0"/>
    <span className="flex-1">{label}</span>
    {count>0&&<span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${active?"bg-white/20 text-white":"bg-white/10 text-slate-400"}`}>{count}</span>}
  </button>
);

// ─── App root ─────────────────────────────────────────────────────────────────

export default function App(){
  const [screen,setScreen]=useState("list");
  const [activeSection,setActiveSection]=useState("all");
  const [module,setModule]=useState(null);
  const [editData,setEditData]=useState(null);
  const [previewData,setPreviewData]=useState(null);
  const [reports,setReports]=useState(INIT_REPORTS);
  const [toast,setToast]=useState({show:false,msg:""});

  const showToast=useCallback(msg=>{
    setToast({show:true,msg});
    setTimeout(()=>setToast({show:false,msg:""}),2800);
  },[]);

  const handleNew=()=>{setModule(null);setEditData(null);setScreen("picker");};
  const handleEdit=r=>{const m=MODULES.find(x=>x.id===r.moduleId)||MODULES[0];setModule(m);setEditData(r);setScreen("builder");};
  const handlePreview=r=>{const m=MODULES.find(x=>x.id===r.moduleId)||MODULES[0];setModule(m);setPreviewData(r);};
  const handleModSelect=m=>{setModule(m);setEditData(null);setScreen("builder");};
  const handleSaved=data=>{
    setReports(p=>{
      const ex=p.find(r=>r.id===editData?.id);
      if(ex) return p.map(r=>r.id===ex.id?{...r,...data,updatedAt:new Date().toLocaleDateString("pt-BR")}:r);
      return [...p,{...data,id:Date.now(),own:true,starred:false,default:false,updatedAt:new Date().toLocaleDateString("pt-BR")}];
    });
    setTimeout(()=>setScreen("list"),1200);
  };

  const counts={
    all:    reports.filter(r=>r.own).length,
    shared: reports.filter(r=>!r.own).length,
    starred:reports.filter(r=>r.starred).length,
    default:reports.filter(r=>r.default).length,
  };

  const sideItems=[
    {key:"all",    icon:FileText,   label:"Meus relatórios"},
    {key:"shared", icon:Users,      label:"Compartilhados"},
    {key:"starred",icon:Star,       label:"Favoritos"},
    {key:"default",icon:BookMarked, label:"Padrão"},
    {key:"history",icon:Clock,      label:"Histórico"},
  ];

  return (
    <div className="flex h-screen overflow-hidden" style={{fontFamily:"'Inter',system-ui,sans-serif",background:T.bg}}>
      {/* Sidebar — hidden when builder is active */}
      {screen!=="builder" && (
      <aside className="w-52 flex-shrink-0 flex flex-col py-4 px-2 overflow-y-auto" style={{background:T.sidebar}}>
        <div className="flex items-center gap-2 px-2 mb-7">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{background:T.brand}}>
            <Stethoscope size={13} className="text-white"/>
          </div>
          <span className="text-sm font-bold text-white">Saúde Web</span>
        </div>
        <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest px-3 mb-2">Relatórios</p>
        <div className="space-y-0.5 flex-1">
          {sideItems.map(i=>(
            <SideItem key={i.key} icon={i.icon} label={i.label} active={activeSection===i.key&&screen==="list"}
              count={counts[i.key]||0} onClick={()=>{setActiveSection(i.key);setScreen("list");}}/>
          ))}
        </div>
        <div className="border-t border-white/10 pt-3 mt-3 px-2">
          <div className="flex items-center gap-2.5 py-2">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0" style={{background:"#1E3A5F",color:"#93C5FD"}}>MF</div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-white truncate">Maria Fernanda</p>
              <p className="text-[10px] text-slate-500">Administrador</p>
            </div>
          </div>
        </div>
      </aside>
      )}

      {/* Main */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar — hidden when builder is active (builder has its own) */}
        {screen!=="builder" && (
        <header className="bg-white border-b border-slate-200 px-6 h-12 flex items-center justify-between flex-shrink-0 shadow-sm">
          <div className="flex items-center gap-2 text-sm">
            <button onClick={()=>setScreen("list")} className="text-slate-400 hover:text-slate-700 transition-colors">Relatórios</button>
            {screen!=="list"&&<>
              <ChevronRight size={13} className="text-slate-300"/>
              <span className="text-slate-700 font-medium">{screen==="picker"?"Novo relatório":"Construtor"}</span>
            </>}
          </div>
          <div className="flex items-center gap-2">
            <button className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all"><Bell size={15}/></button>
            <div className="w-7 h-7 rounded-full text-[10px] font-bold flex items-center justify-center" style={{background:T.brandLight,color:T.brand}}>MF</div>
          </div>
        </header>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {screen==="list"&&<ReportList reports={reports} setReports={setReports} onNew={handleNew} onEdit={handleEdit} onPreview={handlePreview} activeSection={activeSection}/>}
          {screen==="picker"&&<ModulePicker onSelect={handleModSelect} onBack={()=>setScreen("list")}/>}
        </div>
      </main>

      {/* Builder — fullscreen overlay, covers sidebar */}
      {screen==="builder"&&module&&(
        <div style={{position:"fixed",inset:0,zIndex:50,display:"flex",flexDirection:"column",background:"#f1f5f9"}}>
          <Builder module={module} initialName={editData?.name||""} initialState={editData} onBack={()=>setScreen("list")} onSaved={handleSaved} showToast={showToast}/>
        </div>
      )}

      {/* Standalone preview from list */}
      {previewData&&module&&(
        <PreviewModal module={module} name={previewData.name} groupings={previewData.groupings} columns={previewData.columns} filters={previewData.filters} onClose={()=>setPreviewData(null)}/>
      )}

      <Toast msg={toast.msg} show={toast.show}/>
    </div>
  );
}
