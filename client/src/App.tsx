import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { api, type ApiResponse } from "./api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import {
  Apple, AudioLines, Bandage, BatteryLow, BedDouble, Check, CircleCheck, CircleQuestionMark,
  CircleX, Cloudy, Delete, DoorClosed, DoorOpen, Eraser, FaceAngry, FaceNeutral, FaceSlightlyFrowning,
  FaceSlightlySmiling, Footprints, Ghost, GlassWater, Hand, HandHeart, Headphones, Heart, HeartHandshake,
  HeartPulse, Hourglass, House, LampDesk, LifeBuoy, Lightbulb, Mic, MicOff, MoonStar, MousePointerClick,
  OctagonPause, Pause, PenLine, Pencil, Play, Plus, Repeat, Save, Shield, Shirt, SlidersHorizontal, Square, Sun,
  Thermometer, ThermometerSnowflake, ThermometerSun, ThumbsDown, ThumbsUp, Toilet, Trash, Turtle, Tv, UtensilsCrossed,
  Volume1, Volume2, VolumeX, Wind, X, Zap, MessageCircle,
} from "lucide-react";
const FIELDS = actionFields<typeof Actions>();

type CustomBtn = ApiResponse<typeof api, "listCustomButtons">["buttons"][number];
type IconType = ComponentType<{ size?: number | string; color?: string; strokeWidth?: number | string; "aria-hidden"?: boolean | "true" | "false"; className?: string }>;

type Phrase = { id: string; label: string; speak: string; Icon: IconType; bg: string; fg: string; cat: string };

const CATS: { id: string; label: string; Icon: IconType }[] = [
  { id: "rapido", label: "Rápido", Icon: Zap },
  { id: "basico", label: "Básico", Icon: MessageCircle },
  { id: "sinto", label: "Como me sinto", Icon: Heart },
  { id: "preciso", label: "Preciso", Icon: HandHeart },
  { id: "sensacoes", label: "Sensações", Icon: Thermometer },
  { id: "social", label: "Social", Icon: HeartHandshake },
  { id: "meus", label: "Meus botões", Icon: Mic },
];

// Paleta cozy: tons quentes e terrosos, suaves para os olhos
const ROSE = { bg: "#F3D7CB", fg: "#9E4F38" };
const BUTTER = { bg: "#F4E7C3", fg: "#8A6A24" };
const SAGE = { bg: "#DCE4CB", fg: "#5C7040" };
const SLATE = { bg: "#D9E0D8", fg: "#50655A" };
const PEACH = { bg: "#F6DEC4", fg: "#96622C" };
const STONE = { bg: "#E9DFCF", fg: "#77603F" };
const BLUSH = { bg: "#F1D9D2", fg: "#9C5648" };
const CLAY = { bg: "#ECDCC8", fg: "#7D5E3D" };

const PHRASES: Phrase[] = [
  // rápido
  { id: "r1", label: "Preciso de ajuda", speak: "Preciso de ajuda", Icon: LifeBuoy, ...ROSE, cat: "rapido" },
  { id: "r2", label: "Pare", speak: "Pare, por favor", Icon: Hand, ...ROSE, cat: "rapido" },
  { id: "r3", label: "Não consigo falar agora", speak: "Não consigo falar agora. Estou muito cansada.", Icon: MicOff, ...BUTTER, cat: "rapido" },
  { id: "r4", label: "Preciso de silêncio", speak: "Preciso de silêncio, por favor", Icon: VolumeX, ...SLATE, cat: "rapido" },
  { id: "r5", label: "Estou em sobrecarga", speak: "Estou em sobrecarga. Preciso de um tempo.", Icon: BatteryLow, ...PEACH, cat: "rapido" },
  { id: "r6", label: "Sim", speak: "Sim", Icon: CircleCheck, ...SAGE, cat: "rapido" },
  { id: "r7", label: "Não", speak: "Não", Icon: CircleX, ...ROSE, cat: "rapido" },
  { id: "r8", label: "Espera um pouco", speak: "Espera um pouco, por favor", Icon: Hourglass, ...BUTTER, cat: "rapido" },
  // básico
  { id: "b1", label: "Sim", speak: "Sim", Icon: CircleCheck, ...SAGE, cat: "basico" },
  { id: "b2", label: "Não", speak: "Não", Icon: CircleX, ...ROSE, cat: "basico" },
  { id: "b3", label: "Obrigada", speak: "Obrigada", Icon: HeartHandshake, ...BLUSH, cat: "basico" },
  { id: "b4", label: "Por favor", speak: "Por favor", Icon: HandHeart, ...BUTTER, cat: "basico" },
  { id: "b5", label: "Olá", speak: "Olá", Icon: Sun, ...BUTTER, cat: "basico" },
  { id: "b6", label: "Tchau", speak: "Tchau", Icon: DoorOpen, ...STONE, cat: "basico" },
  { id: "b7", label: "Preciso de ajuda", speak: "Preciso de ajuda", Icon: LifeBuoy, ...ROSE, cat: "basico" },
  { id: "b8", label: "Pare", speak: "Pare, por favor", Icon: OctagonPause, ...ROSE, cat: "basico" },
  { id: "b9", label: "Não entendi", speak: "Não entendi. Pode repetir?", Icon: CircleQuestionMark, ...CLAY, cat: "basico" },
  { id: "b10", label: "Repete, por favor", speak: "Pode repetir, por favor?", Icon: Repeat, ...SLATE, cat: "basico" },
  { id: "b11", label: "Escreve para mim", speak: "Pode escrever para mim, por favor?", Icon: PenLine, ...SLATE, cat: "basico" },
  { id: "b12", label: "Fala mais devagar", speak: "Pode falar mais devagar, por favor?", Icon: Turtle, ...SAGE, cat: "basico" },
  // sinto
  { id: "s1", label: "Estou feliz", speak: "Estou feliz", Icon: FaceSlightlySmiling, ...BUTTER, cat: "sinto" },
  { id: "s2", label: "Estou triste", speak: "Estou triste", Icon: FaceSlightlyFrowning, ...SLATE, cat: "sinto" },
  { id: "s3", label: "Estou com raiva", speak: "Estou com raiva", Icon: FaceAngry, ...ROSE, cat: "sinto" },
  { id: "s4", label: "Estou confusa", speak: "Estou confusa", Icon: CircleQuestionMark, ...CLAY, cat: "sinto" },
  { id: "s5", label: "Estou com medo", speak: "Estou com medo", Icon: Ghost, ...CLAY, cat: "sinto" },
  { id: "s6", label: "Estou entediada", speak: "Estou entediada", Icon: FaceNeutral, ...STONE, cat: "sinto" },
  { id: "s7", label: "Estou cansada", speak: "Estou cansada", Icon: MoonStar, ...SLATE, cat: "sinto" },
  { id: "s8", label: "Estou sobrecarregada", speak: "Estou sobrecarregada", Icon: BatteryLow, ...PEACH, cat: "sinto" },
  { id: "s9", label: "Não consigo falar agora", speak: "Não consigo falar agora", Icon: MicOff, ...BUTTER, cat: "sinto" },
  { id: "s10", label: "Preciso ficar sozinha", speak: "Preciso ficar sozinha um pouco", Icon: DoorClosed, ...SAGE, cat: "sinto" },
  // preciso
  { id: "p1", label: "Quero água", speak: "Quero água, por favor", Icon: GlassWater, ...SLATE, cat: "preciso" },
  { id: "p2", label: "Estou com fome", speak: "Estou com fome", Icon: UtensilsCrossed, ...BUTTER, cat: "preciso" },
  { id: "p3", label: "Quero um lanche", speak: "Quero um lanche", Icon: Apple, ...PEACH, cat: "preciso" },
  { id: "p4", label: "Preciso ir ao banheiro", speak: "Preciso ir ao banheiro", Icon: Toilet, ...SLATE, cat: "preciso" },
  { id: "p5", label: "Preciso descansar", speak: "Preciso descansar", Icon: BedDouble, ...CLAY, cat: "preciso" },
  { id: "p6", label: "Quero ir para casa", speak: "Quero ir para casa", Icon: House, ...SAGE, cat: "preciso" },
  { id: "p7", label: "Quero sair daqui", speak: "Quero sair daqui", Icon: Footprints, ...PEACH, cat: "preciso" },
  { id: "p8", label: "Preciso do meu fone", speak: "Preciso do meu fone abafador", Icon: Headphones, ...STONE, cat: "preciso" },
  { id: "p9", label: "Preciso de uma pausa", speak: "Preciso de uma pausa", Icon: Pause, ...BUTTER, cat: "preciso" },
  { id: "p10", label: "Quero trocar de roupa", speak: "Quero trocar de roupa", Icon: Shirt, ...STONE, cat: "preciso" },
  // sensações
  { id: "se1", label: "Está muito barulhento", speak: "Está muito barulhento aqui", Icon: Volume2, ...ROSE, cat: "sensacoes" },
  { id: "se2", label: "A luz está forte", speak: "A luz está muito forte", Icon: Lightbulb, ...BUTTER, cat: "sensacoes" },
  { id: "se3", label: "O cheiro está forte", speak: "O cheiro está muito forte", Icon: Wind, ...PEACH, cat: "sensacoes" },
  { id: "se4", label: "Estou com dor de cabeça", speak: "Estou com dor de cabeça", Icon: Bandage, ...ROSE, cat: "sensacoes" },
  { id: "se5", label: "Estou com dor", speak: "Estou com dor", Icon: HeartPulse, ...ROSE, cat: "sensacoes" },
  { id: "se6", label: "Estou enjoada", speak: "Estou enjoada", Icon: Cloudy, ...SAGE, cat: "sensacoes" },
  { id: "se7", label: "Estou com calor", speak: "Estou com calor", Icon: ThermometerSun, ...PEACH, cat: "sensacoes" },
  { id: "se8", label: "Estou com frio", speak: "Estou com frio", Icon: ThermometerSnowflake, ...SLATE, cat: "sensacoes" },
  { id: "se9", label: "Preciso de menos luz", speak: "Preciso de menos luz, por favor", Icon: LampDesk, ...CLAY, cat: "sensacoes" },
  { id: "se10", label: "Abaixa o volume", speak: "Pode abaixar o volume, por favor?", Icon: Volume1, ...SLATE, cat: "sensacoes" },
  // social
  { id: "so1", label: "Te amo", speak: "Te amo", Icon: Heart, ...BLUSH, cat: "social" },
  { id: "so2", label: "Gosto disso", speak: "Gosto disso", Icon: ThumbsUp, ...SAGE, cat: "social" },
  { id: "so3", label: "Não gosto disso", speak: "Não gosto disso", Icon: ThumbsDown, ...ROSE, cat: "social" },
  { id: "so4", label: "Quero isso", speak: "Quero isso", Icon: MousePointerClick, ...BUTTER, cat: "social" },
  { id: "so5", label: "Não quero isso", speak: "Não quero isso", Icon: Shield, ...PEACH, cat: "social" },
  { id: "so6", label: "Não sei", speak: "Não sei", Icon: CircleQuestionMark, ...CLAY, cat: "social" },
  { id: "so7", label: "Quero um abraço", speak: "Quero um abraço", Icon: HeartHandshake, ...BLUSH, cat: "social" },
  { id: "so8", label: "Não me toca agora", speak: "Não me toca agora, por favor", Icon: Hand, ...BUTTER, cat: "social" },
  { id: "so9", label: "Quero ouvir música", speak: "Quero ouvir música", Icon: AudioLines, ...CLAY, cat: "social" },
  { id: "so10", label: "Quero assistir TV", speak: "Quero assistir TV", Icon: Tv, ...STONE, cat: "social" },
];

// Emojis no padrão do WhatsApp: agrupados por categoria, como no seletor do WhatsApp
const EMOJI_GROUPS: { label: string; emojis: string[] }[] = [
  { label: "Carinhas e sentimentos", emojis: ["😀","😄","😊","🙂","🥰","😍","😘","😜","😎","🤗","😌","😅","🙃","🤔","🥹","😴","😢","😭","😡","🤒"] },
  { label: "Gestos e pessoas", emojis: ["👋","🙏","👍","👎","👏","🙌","🤝","💪","✌️","🤞","🫶","👩","👨","🧑","👶","👵","👴","🧕","👮","👩‍⚕️"] },
  { label: "Corações e símbolos", emojis: ["❤️","🧡","💛","💚","💙","💜","🤎","🤍","💔","⭐","🔥","✨","💡","✅","❌","⚠️","❓","❗","💬","🔔"] },
  { label: "Comida e bebida", emojis: ["🍎","🍌","🍓","🍇","🍕","🍔","🍟","🌮","🍝","🍰","🧁","🍫","🍿","☕","🍵","🧃","🥛","🍺","🍷","🥤"] },
  { label: "Animais e natureza", emojis: ["🐶","🐱","🐰","🦊","🐻","🐼","🐨","🦁","🐢","🦋","🐾","🌸","🌻","🌿","🍀","🌙","☀️","🌈","☁️","🌊"] },
  { label: "Casa e objetos", emojis: ["🏠","🚗","✈️","📱","💻","🎧","📖","🛋️","🛏️","🚪","🔑","💊","🩹","🧸","🕯️","🪴","🧶","⏰","🔋","🛁"] },
  { label: "Atividades e lazer", emojis: ["⚽","🏀","🎮","🎲","🎨","🎵","🎤","🚴","🏊","📚","✏️","🎬","🎁","🎈","🏖️","⛰️","🛒","💼","🎒","🔊"] },
];
const COLOR_CHOICES = ["#C08552","#A3B18A","#BC6C4A","#D9AE7E","#7D8C6F","#B08968","#8C7A6B","#DDB892"];

// Cada cor escolhida ganha um fundo claro sólido e um tom escuro para detalhes:
// assim o texto do botão fica legível no modo claro e no modo escuro.
const COLOR_THEME: Record<string, { bg: string; fg: string }> = {
  "#C08552": { bg: "#F3E2D3", fg: "#8A5A33" },
  "#A3B18A": { bg: "#E4EAD6", fg: "#5C7040" },
  "#BC6C4A": { bg: "#F6DEC4", fg: "#96622C" },
  "#D9AE7E": { bg: "#F7E9DC", fg: "#8A6A24" },
  "#7D8C6F": { bg: "#DCE4CB", fg: "#4F6142" },
  "#B08968": { bg: "#EFE3D2", fg: "#77603F" },
  "#8C7A6B": { bg: "#E9DFCF", fg: "#5F4B36" },
  "#DDB892": { bg: "#F9EFDD", fg: "#8A6A24" },
};
function colorTheme(color: string): { bg: string; fg: string } {
  return COLOR_THEME[color.toUpperCase()] ?? { bg: "#F7E9DC", fg: "#43302B" };
}

const ACCENT = "#BC6C4A";
const ACCENT_SOFT = "#F7E9DC";
const INK = "#43302B";

function speakText(text: string, rate: number) {
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "pt-BR";
    u.rate = rate;
    const voices = window.speechSynthesis.getVoices();
    const pt = voices.find(v => v.lang.toLowerCase().startsWith("pt"));
    if (pt) u.voice = pt;
    window.speechSynthesis.speak(u);
  } catch {}
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => { const s = String(r.result || ""); resolve(s.split(",")[1] || ""); };
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}

export function App() {
  const queryClient = useQueryClient();
  const [cat, setCat] = useState<string>("rapido");
  const [phrase, setPhrase] = useState<string[]>([]);
  const [editMode, setEditMode] = useState(false);
  const [calm, setCalm] = useState(false);
  const [rate, setRate] = useState(0.95);
  const [lastSpoken, setLastSpoken] = useState("");
  const [showSettings, setShowSettings] = useState(false);

  // form state
  const [newLabel, setNewLabel] = useState("");
  const [newEmoji, setNewEmoji] = useState("🧸");
  const [newColor, setNewColor] = useState("#BC6C4A");
  const [formError, setFormError] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  // recording state
  const [recordingFor, setRecordingFor] = useState<number | null>(null);
  const [recSeconds, setRecSeconds] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewBlob, setPreviewBlob] = useState<Blob | null>(null);
  const [previewFor, setPreviewFor] = useState<number | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const customQ = useQuery({ queryKey: ["custom-buttons"], queryFn: () => api.listCustomButtons({}) });
  const customButtons: CustomBtn[] = customQ.data?.buttons ?? [];

  useEffect(() => { try { window.speechSynthesis.getVoices(); } catch {} }, []);
  useEffect(() => () => { if (timerRef.current) window.clearInterval(timerRef.current); }, []);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["custom-buttons"] });

  const addMut = useMutation({
    mutationFn: async () => await api.addCustomButton({ label: newLabel.trim(), emoji: newEmoji, color: newColor }),
    onSuccess: () => { setNewLabel(""); setFormError(""); invalidate(); },
    onError: (e) => setFormError(e instanceof Error ? e.message : "Não foi possível salvar. Tenta de novo."),
  });
  const updateMut = useMutation({
    mutationFn: async (id: number) => await api.updateCustomButton({ id, label: newLabel.trim(), emoji: newEmoji, color: newColor }),
    onSuccess: () => { setEditingId(null); setNewLabel(""); invalidate(); },
    onError: (e) => setFormError(e instanceof Error ? e.message : "Não foi possível salvar."),
  });
  const deleteMut = useMutation({
    mutationFn: async (id: number) => await api.deleteCustomButton({ id }),
    onSuccess: invalidate,
  });
  const saveRecMut = useMutation({
    mutationFn: async (args: { buttonId: number; blob: Blob }) => {
      const b64 = await blobToBase64(args.blob);
      return await api.saveRecording({ buttonId: args.buttonId, audioBase64: b64, mimeType: args.blob.type || "audio/webm" });
    },
    onSuccess: () => { setPreviewUrl(null); setPreviewBlob(null); setPreviewFor(null); invalidate(); },
  });
  const removeRecMut = useMutation({
    mutationFn: async (id: number) => await api.removeRecording({ buttonId: id }),
    onSuccess: invalidate,
  });

  const playAudioUrl = useCallback((url: string) => {
    try {
      if (audioRef.current) { audioRef.current.pause(); }
      const a = new Audio(url);
      audioRef.current = a;
      void a.play();
    } catch {}
  }, []);

  const handlePhraseTap = (p: Phrase) => {
    if (editMode) return;
    setPhrase(prev => [...prev, p.speak]);
    setLastSpoken(p.speak);
    speakText(p.speak, rate);
  };

  const handleCustomTap = (b: CustomBtn) => {
    if (editMode) return;
    setPhrase(prev => [...prev, b.label]);
    setLastSpoken(b.label);
    if (b.audioUrl) playAudioUrl(b.audioUrl); else speakText(b.label, rate);
  };

  const speakBuiltPhrase = () => {
    const text = phrase.join(" ");
    if (!text) return;
    setLastSpoken(text);
    speakText(text, rate);
  };

  const startRecording = async (buttonId: number) => {
    setFormError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      rec.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || "audio/webm" });
        const url = URL.createObjectURL(blob);
        setPreviewBlob(blob); setPreviewUrl(url); setPreviewFor(buttonId);
        setRecordingFor(null);
        if (timerRef.current) { window.clearInterval(timerRef.current); timerRef.current = null; }
      };
      recorderRef.current = rec;
      rec.start();
      setRecordingFor(buttonId); setRecSeconds(0);
      timerRef.current = window.setInterval(() => setRecSeconds(s => s + 1), 1000);
    } catch {
      setFormError("Não consegui acessar o microfone. Verifica a permissão do navegador.");
    }
  };

  const stopRecording = () => { try { recorderRef.current?.stop(); } catch {} };

  const visiblePhrases = PHRASES.filter(p => p.cat === cat);

  return (
    <div className={`min-h-screen bg-[var(--bg)] text-[var(--text)] ${calm ? "calm-mode" : ""}`}>
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <main className="mx-auto max-w-3xl px-3 pb-10 pt-2 sm:px-4">

        {/* Barra de frase */}
        <section aria-label="Frase montada" className="sticky top-2 z-20 rounded-[28px] border-2 border-[var(--border)] bg-[var(--surface)] p-3 shadow-[0_8px_28px_rgba(150,98,44,0.14)]">
          <div className="flex min-h-[52px] items-center gap-2">
            <p className="flex-1 text-lg font-extrabold leading-snug sm:text-xl" aria-live="polite">
              {phrase.length ? phrase.join(" ") : <span className="font-bold text-[var(--dim)]">Toca num botão para falar…</span>}
            </p>
            {lastSpoken && !phrase.length && <span className="sr-only">{lastSpoken}</span>}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={speakBuiltPhrase} disabled={!phrase.length} aria-label="Falar a frase" className="flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-3 text-base font-black text-white disabled:opacity-40" style={{ background: ACCENT }}><Volume2 size={20} aria-hidden /> Falar</button>
            <button type="button" onClick={() => setPhrase(p => p.slice(0, -1))} disabled={!phrase.length} aria-label="Apagar última palavra" className="flex items-center gap-1.5 rounded-full px-4 py-3 font-extrabold disabled:opacity-40" style={{ background: ACCENT_SOFT, color: INK }}><Delete size={18} aria-hidden /> Apagar</button>
            <button type="button" onClick={() => setPhrase([])} disabled={!phrase.length} aria-label="Limpar frase" className="flex items-center gap-1.5 rounded-full px-4 py-3 font-extrabold disabled:opacity-40" style={{ background: ACCENT_SOFT, color: INK }}><Eraser size={18} aria-hidden /> Limpar</button>
          </div>
        </section>

        {/* Controles rápidos */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => { setEditMode(v => !v); setCat("meus"); }} aria-label="Alternar modo editar" aria-pressed={editMode} className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-extrabold ${editMode ? "text-white" : "bg-[var(--surface)] border border-[var(--border)]"}`} style={editMode ? { background: INK } : undefined}>{editMode ? <><Check size={16} aria-hidden /> Editando — toca em Concluir</> : <><Pencil size={16} aria-hidden /> Editar meus botões</>}</button>
          {editMode && <button type="button" onClick={() => setEditMode(false)} aria-label="Concluir edição" className="rounded-full bg-[#7D8C6F] px-4 py-2 text-sm font-extrabold text-white">Concluir</button>}
          <button type="button" onClick={() => setCalm(v => !v)} aria-label="Alternar modo calmo" aria-pressed={calm} className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-extrabold ${calm ? "bg-[#7D8C6F] text-white" : "bg-[var(--surface)] border border-[var(--border)]"}`}><MoonStar size={16} aria-hidden /> Modo calmo</button>
          <button type="button" onClick={() => setShowSettings(v => !v)} aria-label="Ajustes de voz" aria-expanded={showSettings} className="flex items-center gap-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] px-4 py-2 text-sm font-extrabold"><SlidersHorizontal size={16} aria-hidden /> Voz</button>
        </div>

        {showSettings && (
          <div className="mt-3 rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-4">
            <label htmlFor="rate" className="text-sm font-extrabold">Velocidade da voz do aparelho: {rate.toFixed(2)}x</label>
            <input id="rate" aria-label="Velocidade da voz" type="range" min={0.6} max={1.3} step={0.05} value={rate} onChange={e => setRate(Number(e.target.value))} className="mt-2 w-full accent-[#BC6C4A]" />
            <div className="flex justify-between text-xs font-bold text-[var(--dim)]"><span>Mais devagar</span><span>Mais rápido</span></div>
            <button type="button" onClick={() => speakText("Olá, esta é a minha voz.", rate)} aria-label="Testar voz" className="mt-3 flex items-center gap-1.5 rounded-full px-4 py-2 font-extrabold" style={{ background: ACCENT_SOFT, color: INK }}><Play size={16} aria-hidden /> Testar voz</button>
          </div>
        )}

        {/* Categorias */}
        <nav aria-label="Categorias" className="mt-4 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {CATS.map(c => (
            <button key={c.id} type="button" onClick={() => setCat(c.id)} aria-label={`Categoria ${c.label}`} aria-pressed={cat === c.id} className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-extrabold whitespace-nowrap ${cat === c.id ? "text-white" : "bg-[var(--surface)] border border-[var(--border)]"}`} style={cat === c.id ? { background: ACCENT } : undefined}><c.Icon size={16} aria-hidden /> {c.label}</button>
          ))}
        </nav>

        {/* Grade principal */}
        {cat !== "meus" && (
          <section aria-label="Botões de comunicação" className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
            {visiblePhrases.map(p => (
              <button key={p.id} type="button" onClick={() => handlePhraseTap(p)} aria-label={p.label} className="btn-pop flex min-h-[112px] flex-col items-center justify-center gap-2 rounded-[24px] border-2 border-black/5 px-2 py-3 text-center shadow-sm" style={{ background: p.bg }}>
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/55 shadow-inner" aria-hidden="true"><p.Icon size={30} color={p.fg} strokeWidth={1.9} /></span>
                <span className="text-[15px] font-black leading-tight" style={{ color: INK }}>{p.label}</span>
              </button>
            ))}
          </section>
        )}

        {/* Meus botões */}
        {cat === "meus" && (
          <section aria-label="Meus botões personalizados" className="mt-3">
            {customQ.isPending && <p className="rounded-[28px] bg-[var(--surface)] p-6 text-center font-bold text-[var(--dim)]">A carregar os teus botões…</p>}
            {customQ.isError && <div className="rounded-[28px] bg-[var(--surface)] p-6 text-center"><p className="font-bold">Não consegui carregar. </p><button type="button" onClick={() => customQ.refetch()} aria-label="Tentar novamente" className="mt-2 rounded-full px-4 py-2 font-extrabold text-white" style={{ background: ACCENT }}>Tentar de novo</button></div>}
            {!customQ.isPending && customButtons.length === 0 && !editMode && (
              <div className="rounded-[28px] border-2 border-dashed border-[var(--border)] bg-[var(--surface)] p-6 text-center">
                <p className="text-4xl" aria-hidden="true">🧸</p>
                <p className="mt-2 font-black">Ainda não tens botões teus.</p>
                <p className="mt-1 text-sm font-bold text-[var(--dim)]">Cria frases com as tuas palavras e grava com a tua voz. Ficam guardadas aqui.</p>
                <button type="button" onClick={() => setEditMode(true)} aria-label="Criar primeiro botão" className="mx-auto mt-4 flex items-center gap-1.5 rounded-full px-5 py-3 font-black text-white" style={{ background: ACCENT }}><Plus size={18} aria-hidden /> Criar meu primeiro botão</button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
              {customButtons.map(b => { const t = colorTheme(b.color); return (
                <div key={b.id} className="flex flex-col overflow-hidden rounded-[24px] border-2 border-black/5 shadow-sm" style={{ background: t.bg }}>
                  <button type="button" onClick={() => handleCustomTap(b)} aria-label={b.label + (b.hasAudio ? " — com a tua gravação" : "")} className="btn-pop flex min-h-[104px] flex-1 flex-col items-center justify-center gap-1.5 px-2 py-3 text-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/55 text-[30px] shadow-inner" aria-hidden="true">{b.emoji}</span>
                    <span className="text-[15px] font-black leading-tight" style={{ color: INK }}>{b.label}</span>
                    <span className="flex items-center gap-1 text-[11px] font-extrabold" style={{ color: t.fg }}>{b.hasAudio ? <><Mic size={12} aria-hidden /> tua voz</> : <><Volume2 size={12} aria-hidden /> voz do aparelho</>}</span>
                  </button>
                  {editMode && (
                    <div className="flex flex-wrap gap-1 bg-white/80 p-2">
                      {recordingFor === b.id ? (
                        <button type="button" onClick={stopRecording} aria-label={`Parar gravação — ${recSeconds} segundos`} className="recording-pulse flex flex-1 items-center justify-center gap-1 rounded-full bg-[#BC6C4A] px-2 py-2 text-xs font-black text-white"><Square size={12} aria-hidden /> Parar ({recSeconds}s)</button>
                      ) : (
                        <button type="button" onClick={() => startRecording(b.id)} aria-label={`Gravar voz para ${b.label}`} className="flex flex-1 items-center justify-center gap-1 rounded-full px-2 py-2 text-xs font-black text-white" style={{ background: INK }}><Mic size={12} aria-hidden /> {b.hasAudio ? "Regravar" : "Gravar"}</button>
                      )}
                      {b.audioUrl && <button type="button" onClick={() => playAudioUrl(b.audioUrl!)} aria-label={`Ouvir gravação de ${b.label}`} className="flex items-center gap-1 rounded-full px-2 py-2 text-xs font-black" style={{ background: ACCENT_SOFT, color: INK }}><Play size={12} aria-hidden /> Ouvir</button>}
                      {b.hasAudio && <button type="button" onClick={() => removeRecMut.mutate(b.id)} aria-label={`Remover gravação de ${b.label}`} className="rounded-full px-2 py-2 text-xs font-black" style={{ background: ACCENT_SOFT, color: INK }}>Apagar voz</button>}
                      <button type="button" onClick={() => { setEditingId(b.id); setNewLabel(b.label); setNewEmoji(b.emoji); setNewColor(b.color); }} aria-label={`Editar ${b.label}`} className="flex items-center gap-1 rounded-full px-2 py-2 text-xs font-black" style={{ background: ACCENT_SOFT, color: INK }}><Pencil size={12} aria-hidden /> Editar</button>
                      {confirmDeleteId === b.id ? (
                        <>
                          <button type="button" onClick={() => { deleteMut.mutate(b.id); setConfirmDeleteId(null); }} aria-label={`Confirmar excluir ${b.label}`} className="rounded-full bg-[#9E4F38] px-2 py-2 text-xs font-black text-white">Confirmar apagar</button>
                          <button type="button" onClick={() => setConfirmDeleteId(null)} aria-label="Cancelar exclusão" className="rounded-full px-2 py-2 text-xs font-black" style={{ background: ACCENT_SOFT, color: INK }}>Cancelar</button>
                        </>
                      ) : (
                        <button type="button" onClick={() => setConfirmDeleteId(b.id)} aria-label={`Excluir ${b.label}`} className="flex items-center gap-1 rounded-full bg-[#F3D7CB] px-2 py-2 text-xs font-black text-[#8A3B26]"><Trash size={12} aria-hidden /> Excluir</button>
                      )}
                    </div>
                  )}
                  {previewFor === b.id && previewUrl && (
                    <div className="bg-[#FBF3DF] p-2" style={{ color: INK }}>
                      <p className="text-xs font-black">Gravação nova — ouve antes de guardar:</p>
                      <audio controls src={previewUrl} aria-label="Pré-ouvir gravação nova" className="mt-1 w-full" />
                      <div className="mt-1 flex gap-1">
                        <button type="button" disabled={saveRecMut.isPending || !previewBlob} onClick={() => previewBlob && saveRecMut.mutate({ buttonId: b.id, blob: previewBlob })} aria-label="Guardar gravação" className="flex flex-1 items-center justify-center gap-1 rounded-full bg-[#7D8C6F] px-2 py-2 text-xs font-black text-white disabled:opacity-50">{saveRecMut.isPending ? "A guardar…" : <><Save size={12} aria-hidden /> Guardar</>}</button>
                        <button type="button" onClick={() => { setPreviewUrl(null); setPreviewBlob(null); setPreviewFor(null); }} aria-label="Descartar gravação" className="flex items-center gap-1 rounded-full bg-white px-2 py-2 text-xs font-black"><X size={12} aria-hidden /> Descartar</button>
                      </div>
                      {saveRecMut.isError && <p className="mt-1 text-xs font-bold text-red-700">Não foi possível guardar. Tenta de novo.</p>}
                    </div>
                  )}
                </div>
              ); })}
            </div>

            {/* Formulário criar / editar */}
            {editMode && (
              <form className="mt-4 rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-4" onSubmit={(e) => { e.preventDefault(); if (!newLabel.trim()) { setFormError("Escreve a frase do botão."); return; } if (editingId) updateMut.mutate(editingId); else addMut.mutate(); }}>
                <h2 className="text-lg font-black">{editingId ? "Editar botão" : "Novo botão"}</h2>
                <label htmlFor="label" className="mt-3 block text-sm font-extrabold">Frase do botão</label>
                <input id="label" aria-label="Frase do botão" {...FIELDS.addCustomButton.label} value={newLabel} onChange={e => setNewLabel(e.target.value)} placeholder="Ex.: Preciso ligar para minha mãe" className="mt-1 w-full rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-3 font-bold" />
                {formError && <p role="alert" className="mt-2 text-sm font-bold text-red-700">{formError}</p>}
                <p className="mt-3 text-sm font-extrabold">Ícone</p>
                {EMOJI_GROUPS.map(g => (
                  <div key={g.label} className="mt-2.5">
                    <p className="text-xs font-black uppercase tracking-wide text-[var(--dim)]">{g.label}</p>
                    <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-label={`Ícones: ${g.label}`}>
                      {g.emojis.map(em => (
                        <button key={em} type="button" onClick={() => setNewEmoji(em)} aria-label={`Ícone ${em}`} aria-pressed={newEmoji === em} className={`h-11 w-11 rounded-full text-xl ${newEmoji === em ? "ring-2 ring-[#BC6C4A] ring-offset-1" : "bg-[var(--bg)]"}`} style={newEmoji === em ? { background: ACCENT_SOFT } : undefined}>{em}</button>
                      ))}
                    </div>
                  </div>
                ))}
                <p className="mt-3 text-sm font-extrabold">Cor</p>
                <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-label="Escolher cor">
                  {COLOR_CHOICES.map(c => (
                    <button key={c} type="button" onClick={() => setNewColor(c)} aria-label={`Cor ${c}`} aria-pressed={newColor === c} className={`h-11 w-11 rounded-full ${newColor === c ? "ring-4 ring-offset-2 ring-[#43302B]" : ""}`} style={{ background: c }} />
                  ))}
                </div>
                <div className="mt-4 flex gap-2">
                  <button type="submit" disabled={addMut.isPending || updateMut.isPending} aria-label={editingId ? "Guardar alterações" : "Criar botão"} className="flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-3 font-black text-white disabled:opacity-50" style={{ background: ACCENT }}>{editingId ? <><Save size={17} aria-hidden /> Guardar alterações</> : <><Plus size={17} aria-hidden /> Criar botão</>}</button>
                  {editingId && <button type="button" onClick={() => { setEditingId(null); setNewLabel(""); }} aria-label="Cancelar edição" className="rounded-full px-4 py-3 font-black" style={{ background: ACCENT_SOFT, color: INK }}>Cancelar</button>}
                </div>
                <p className="mt-3 flex items-start gap-1.5 text-xs font-bold leading-relaxed text-[var(--dim)]"><Mic size={14} aria-hidden className="mt-0.5 shrink-0" /> Depois de criar, toca em Gravar no botão para guardar a frase com a tua voz. Sem gravação, o aparelho lê a frase em voz alta por ti.</p>
              </form>
            )}
          </section>
        )}

        <p className="mt-6 text-center text-xs font-bold leading-relaxed text-[var(--dim)]">Protótipo para testar. Toca num botão e ele fala por ti.<br />Os teus botões e gravações ficam guardados neste aparelho.</p>
      </main>
    </div>
  );
}
