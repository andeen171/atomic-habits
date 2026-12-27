import { type DayKey, diffDays } from "./dates";
import { FEATURES, type FeatureFlag } from "./flags";
import type { Locale, MessageKey } from "./i18n";
import type { HabitColor, HabitKind, Schedule, TimeOfDay } from "./model";
import { collapseSpaces, foldText } from "./text";
import type { TrackerConfigInput } from "./trackers/schema";

type Localized = { en: string; pt: string };
const pick = (value: Localized, locale: Locale) => (locale === "pt-BR" ? value.pt : value.en);

export interface Principle {
	id: string;
	/** 0 = general, 1–4 = law of behavior change, 5 = breaking bad habits. */
	law: 0 | 1 | 2 | 3 | 4 | 5;
	title: string;
	body: string;
}

const PRINCIPLES: { id: string; law: Principle["law"]; title: Localized; body: Localized }[] = [
	{
		id: "compound",
		law: 0,
		title: { en: "Habits compound", pt: "Hábitos se acumulam" },
		body: {
			en: "Small habits don't add up — they compound. The same tiny change, repeated daily, becomes the gap between who you are and who you could be.",
			pt: "Pequenos hábitos não somam — eles se multiplicam. A mesma mudança minúscula, repetida todo dia, vira a distância entre quem você é e quem poderia ser.",
		},
	},
	{
		id: "systems",
		law: 0,
		title: { en: "Systems over goals", pt: "Sistemas acima de metas" },
		body: {
			en: "Goals set the direction; systems make the progress. Fall in love with the process and the results will follow.",
			pt: "Metas dão a direção; sistemas fazem o progresso. Apaixone-se pelo processo e os resultados virão.",
		},
	},
	{
		id: "identity",
		law: 0,
		title: { en: "Identity first", pt: "Identidade primeiro" },
		body: {
			en: "Every action is a vote for the person you want to become. You don't need a unanimous vote — just a majority.",
			pt: "Cada ação é um voto na pessoa que você quer se tornar. Você não precisa de unanimidade — só da maioria.",
		},
	},
	{
		id: "never-miss-twice",
		law: 0,
		title: { en: "Never miss twice", pt: "Nunca falhe duas vezes" },
		body: {
			en: "Missing once is an accident. Missing twice is the start of a new habit. When you slip, get back on track fast.",
			pt: "Falhar uma vez é um acidente. Falhar duas vezes é o começo de um novo hábito. Se escorregar, retome rápido.",
		},
	},
	{
		id: "intention",
		law: 1,
		title: { en: "Implementation intentions", pt: "Intenções de implementação" },
		body: {
			en: "Vague plans fail. Decide exactly when and where: “I will [habit] at [time] in [place].”",
			pt: "Planos vagos falham. Decida exatamente quando e onde: “Vou [hábito] às [hora] em [lugar].”",
		},
	},
	{
		id: "stacking",
		law: 1,
		title: { en: "Habit stacking", pt: "Empilhamento de hábitos" },
		body: {
			en: "Anchor a new habit to one you already do: “After I pour my coffee, I will meditate for one minute.”",
			pt: "Ancore um novo hábito em algo que você já faz: “Depois de passar o café, vou meditar por um minuto.”",
		},
	},
	{
		id: "environment",
		law: 1,
		title: { en: "Design your environment", pt: "Desenhe seu ambiente" },
		body: {
			en: "Make the cues of good habits impossible to miss. Book on the pillow, water bottle on the desk, guitar in the middle of the room.",
			pt: "Deixe as deixas dos bons hábitos impossíveis de ignorar. Livro no travesseiro, garrafa de água na mesa, violão no meio da sala.",
		},
	},
	{
		id: "bundling",
		law: 2,
		title: { en: "Temptation bundling", pt: "Agrupamento de tentações" },
		body: {
			en: "Pair something you want to do with something you need to do. Your favorite podcast — only while you walk.",
			pt: "Junte algo que você quer fazer com algo que precisa fazer. Seu podcast favorito — só durante a caminhada.",
		},
	},
	{
		id: "tribe",
		law: 2,
		title: { en: "Join the right tribe", pt: "Entre para a tribo certa" },
		body: {
			en: "We absorb the habits of the people around us. Spend time where your desired behavior is the normal behavior.",
			pt: "Absorvemos os hábitos de quem está ao nosso redor. Conviva onde o comportamento que você deseja é o normal.",
		},
	},
	{
		id: "reframe",
		law: 2,
		title: { en: "“I get to”", pt: "“Eu posso”" },
		body: {
			en: "Swap “I have to” for “I get to”. The same task feels different once you see it as an opportunity.",
			pt: "Troque “eu tenho que” por “eu posso”. A mesma tarefa muda quando você a enxerga como oportunidade.",
		},
	},
	{
		id: "two-minute",
		law: 3,
		title: { en: "The two-minute rule", pt: "A regra dos dois minutos" },
		body: {
			en: "A new habit should take less than two minutes to start. A habit must be established before it can be improved.",
			pt: "Um novo hábito deve levar menos de dois minutos para começar. Um hábito precisa existir antes de ser melhorado.",
		},
	},
	{
		id: "friction",
		law: 3,
		title: { en: "Reduce friction", pt: "Reduza o atrito" },
		body: {
			en: "The easier a behavior is, the more likely it happens. Prepare tonight so tomorrow's first step is effortless.",
			pt: "Quanto mais fácil o comportamento, mais provável que aconteça. Prepare hoje à noite para que o primeiro passo de amanhã seja natural.",
		},
	},
	{
		id: "reps",
		law: 3,
		title: { en: "Reps, not time", pt: "Repetições, não tempo" },
		body: {
			en: "Habits form through frequency, not through how many days have passed. Focus on getting your reps in.",
			pt: "Hábitos se formam pela frequência, não pela quantidade de dias que passaram. Foque em acumular repetições.",
		},
	},
	{
		id: "motion",
		law: 3,
		title: { en: "Motion vs. action", pt: "Movimento vs. ação" },
		body: {
			en: "Planning feels productive, but only action delivers results. Take the smallest real step now.",
			pt: "Planejar parece produtivo, mas só a ação traz resultados. Dê agora o menor passo real.",
		},
	},
	{
		id: "immediate",
		law: 4,
		title: { en: "Reward it right away", pt: "Recompense na hora" },
		body: {
			en: "What is immediately rewarded is repeated. Give yourself a small win the moment the habit is done.",
			pt: "O que é recompensado imediatamente é repetido. Dê a si mesmo uma pequena vitória assim que terminar.",
		},
	},
	{
		id: "tracking",
		law: 4,
		title: { en: "Don't break the chain", pt: "Não quebre a corrente" },
		body: {
			en: "Seeing your progress is satisfying on its own. Every check mark is proof that you're becoming who you want to be.",
			pt: "Ver o progresso já é satisfatório. Cada marcação é a prova de que você está se tornando quem deseja.",
		},
	},
	{
		id: "accountability",
		law: 4,
		title: { en: "Find accountability", pt: "Tenha responsabilidade" },
		body: {
			en: "A friend watching — or a simple habit contract — makes skipping costly and showing up satisfying.",
			pt: "Um amigo acompanhando — ou um simples contrato de hábito — torna faltar caro e aparecer satisfatório.",
		},
	},
	{
		id: "invisible",
		law: 5,
		title: { en: "Make bad habits invisible", pt: "Torne os maus hábitos invisíveis" },
		body: {
			en: "Self-control is a short-term strategy. People with great self-control simply spend less time in tempting situations.",
			pt: "Autocontrole é estratégia de curto prazo. Quem parece ter muito autocontrole simplesmente passa menos tempo em situações tentadoras.",
		},
	},
	{
		id: "difficult",
		law: 5,
		title: { en: "Make bad habits difficult", pt: "Torne os maus hábitos difíceis" },
		body: {
			en: "Add steps between you and the habit. Unplug the TV, log out of the app, leave the card at home.",
			pt: "Adicione passos entre você e o hábito. Desligue a TV da tomada, saia do aplicativo, deixe o cartão em casa.",
		},
	},
	{
		id: "plateau",
		law: 0,
		title: { en: "The plateau of latent potential", pt: "O platô do potencial latente" },
		body: {
			en: "Results lag behind effort. Ice doesn't melt from 25° to 31° — then at 32° it does. The work wasn't wasted; it was stored.",
			pt: "Os resultados chegam depois do esforço. O gelo não derrete de -4 °C a -1 °C — e a 0 °C, derrete. O trabalho não foi perdido; foi armazenado.",
		},
	},
	{
		id: "goldilocks",
		law: 0,
		title: { en: "The Goldilocks rule", pt: "A regra da Cachinhos Dourados" },
		body: {
			en: "Motivation peaks on tasks right at the edge of your ability — not too easy, not too hard. Level up just a little.",
			pt: "A motivação é máxima em tarefas no limite da sua habilidade — nem fáceis, nem difíceis demais. Suba um pouco de nível.",
		},
	},
	{
		id: "professional",
		law: 0,
		title: { en: "Show up like a pro", pt: "Apareça como profissional" },
		body: {
			en: "Amateurs wait for motivation. Professionals stick to the schedule, even when it's boring.",
			pt: "Amadores esperam a motivação. Profissionais seguem a agenda, mesmo quando é chato.",
		},
	},
	{
		id: "decisive",
		law: 0,
		title: { en: "Decisive moments", pt: "Momentos decisivos" },
		body: {
			en: "A handful of small choices each day steer the next few hours. Win those moments and the rest follows.",
			pt: "Algumas pequenas escolhas por dia definem as horas seguintes. Vença esses momentos e o resto acompanha.",
		},
	},
	{
		id: "awareness",
		law: 0,
		title: { en: "Awareness comes first", pt: "Primeiro, a consciência" },
		body: {
			en: "You can't change a habit you don't notice. Point it out and say it out loud.",
			pt: "Você não muda um hábito que não percebe. Aponte-o e diga em voz alta.",
		},
	},
	{
		id: "small-wins",
		law: 0,
		title: { en: "Small wins are evidence", pt: "Pequenas vitórias são evidências" },
		body: {
			en: "Each win is proof. Collect enough proof and your beliefs about yourself begin to change.",
			pt: "Cada vitória é uma prova. Junte provas suficientes e suas crenças sobre si mesmo começam a mudar.",
		},
	},
	{
		id: "boredom",
		law: 0,
		title: { en: "Fall in love with boredom", pt: "Apaixone-se pelo tédio" },
		body: {
			en: "Mastery is repetition after the novelty fades. Keep going when it stops being exciting.",
			pt: "Maestria é repetir depois que a novidade passa. Continue quando deixar de ser empolgante.",
		},
	},
	{
		id: "one-percent",
		law: 0,
		title: { en: "1% better", pt: "1% melhor" },
		body: {
			en: "Get 1% better each day for a year and you end up nearly 38 times better. Tiny gains, remarkable results.",
			pt: "Fique 1% melhor por dia durante um ano e você termina quase 38 vezes melhor. Pequenos ganhos, resultados notáveis.",
		},
	},
];

export function principles(locale: Locale): Principle[] {
	return PRINCIPLES.map((p) => ({
		id: p.id,
		law: p.law,
		title: pick(p.title, locale),
		body: pick(p.body, locale),
	}));
}

/** One principle by id in the given language; null for an unknown id. */
export function principleById(id: string, locale: Locale): Principle | null {
	const p = PRINCIPLES.find((item) => item.id === id);
	return p
		? { id: p.id, law: p.law, title: pick(p.title, locale), body: pick(p.body, locale) }
		: null;
}

/**
 * The book principle behind a law (spec §3.2), shown as the blueprint
 * header's quote for the weakest law. Build: intention, bundling,
 * two-minute, immediate. Break: invisible, reframe, difficult, accountability.
 */
export function lawPrinciple(law: 1 | 2 | 3 | 4, kind: HabitKind): string {
	const ids =
		kind === "break"
			? (["invisible", "reframe", "difficult", "accountability"] as const)
			: (["intention", "bundling", "two-minute", "immediate"] as const);
	return ids[law - 1] ?? ids[0];
}

/**
 * The law chip of a principle (PrincipleHero, PrincipleQuote): laws 1–4 use
 * the law's name, law 5 (breaking bad habits) the "Breaking" filter label,
 * and general principles (law 0) have no chip.
 */
export function principleLawKey(law: Principle["law"]): MessageKey | null {
	if (law === 0) return null;
	if (law === 5) return "habits.filter.break";
	return `law.${law}.name` as MessageKey;
}

/** A stable principle for each calendar day. */
export function principleOfTheDay(day: DayKey, locale: Locale): Principle {
	const list = principles(locale);
	const index = ((diffDays(day, "2024-01-01") % list.length) + list.length) % list.length;
	return list[index] as Principle;
}

export interface HabitTemplate {
	key: string;
	name: string;
	emoji: string;
	color: HabitColor;
	kind: HabitKind;
	target: number;
	unit: string | null;
	schedule: Schedule;
	timeOfDay: TimeOfDay;
	cueTime: string | null;
	cueLocation: string | null;
	stackAfter: string | null;
	twoMinute: string | null;
	bundle: string | null;
	reward: string | null;
	environment: string | null;
	/** Tracker preset (Annex K §1.9); set only while the `requires` flag is on. */
	tracker: TrackerConfigInput | null;
	/** The feature flag that gates this template's tracker preset; null for plain templates. */
	requires: FeatureFlag | null;
}

export interface IdentityTemplate {
	key: string;
	statement: string;
	emoji: string;
	color: HabitColor;
	habits: HabitTemplate[];
}

interface RawHabit {
	key: string;
	name: Localized;
	emoji: string;
	kind?: HabitKind;
	target?: number;
	unit?: Localized;
	schedule?: Schedule;
	timeOfDay: TimeOfDay;
	cueTime?: string;
	cueLocation?: Localized;
	stackAfter?: Localized;
	twoMinute?: Localized;
	bundle?: Localized;
	reward?: Localized;
	environment?: Localized;
	/**
	 * Tracker preset and the overrides that come with it (spec §3.1). They
	 * apply only while `requires` is on; otherwise the template is plain.
	 */
	tracker?: {
		requires: FeatureFlag;
		preset: (locale: Locale) => TrackerConfigInput;
		target?: number;
		unit?: Localized;
		twoMinute?: Localized;
	};
	/** Listed only while this flag is on (templates that only make sense as trackers). */
	onlyWhen?: FeatureFlag;
}

interface RawIdentity {
	key: string;
	statement: Localized;
	/**
	 * Earlier wordings of the statement, still matched (identities created
	 * from an older template keep their ideas and translation).
	 */
	legacy?: string[];
	emoji: string;
	color: HabitColor;
	habits: RawHabit[];
}

const IDENTITIES: RawIdentity[] = [
	{
		key: "reader",
		statement: { en: "I am a reader", pt: "Uma pessoa que lê todos os dias" },
		legacy: ["Sou uma pessoa que lê todos os dias"],
		emoji: "📚",
		color: "amber",
		habits: [
			{
				key: "read",
				tracker: {
					requires: "templateTrackers",
					preset: () => ({ type: "reading", measure: "pages" }),
				},
				name: { en: "Read 10 pages", pt: "Ler 10 páginas" },
				emoji: "📖",
				target: 10,
				unit: { en: "pages", pt: "páginas" },
				timeOfDay: "evening",
				cueTime: "21:30",
				cueLocation: { en: "in bed", pt: "na cama" },
				twoMinute: { en: "Read one page", pt: "Ler uma página" },
				environment: {
					en: "Book on my pillow every morning",
					pt: "Livro no travesseiro toda manhã",
				},
				reward: { en: "A cup of tea while I read", pt: "Um chá enquanto leio" },
			},
		],
	},
	{
		key: "athlete",
		statement: { en: "I am an active person", pt: "Uma pessoa ativa" },
		legacy: ["Sou uma pessoa ativa"],
		emoji: "🏃",
		color: "ember",
		habits: [
			{
				key: "workout",
				tracker: { requires: "templateTrackers", preset: () => ({ type: "workout" }) },
				name: { en: "Work out", pt: "Treinar" },
				emoji: "💪",
				schedule: { type: "weekly", times: 3 },
				timeOfDay: "morning",
				cueTime: "07:00",
				twoMinute: { en: "Put on my workout clothes", pt: "Vestir a roupa de treino" },
				bundle: { en: "listen to my favorite podcast", pt: "ouvir meu podcast favorito" },
				environment: { en: "Gym bag packed by the door", pt: "Mochila de treino pronta na porta" },
			},
			{
				key: "walk",
				tracker: {
					requires: "templateTrackers",
					preset: () => ({ type: "workout", defaultActivity: "walk" }),
				},
				name: { en: "Take a walk", pt: "Caminhar" },
				emoji: "🚶",
				timeOfDay: "afternoon",
				stackAfter: { en: "finish lunch", pt: "terminar o almoço" },
				twoMinute: { en: "Walk to the end of the street", pt: "Andar até o fim da rua" },
			},
			{
				key: "progressPhoto",
				name: { en: "Progress photo", pt: "Foto de progresso" },
				emoji: "📸",
				schedule: { type: "weekly", times: 1 },
				timeOfDay: "morning",
				twoMinute: {
					en: "One photo, same spot, same light",
					pt: "Uma foto, mesmo lugar, mesma luz",
				},
				onlyWhen: "trackerPhotos",
				tracker: { requires: "trackerPhotos", preset: () => ({ type: "photo", compare: true }) },
			},
		],
	},
	{
		key: "mindful",
		statement: { en: "I am calm and present", pt: "Uma pessoa calma e presente" },
		legacy: ["Sou uma pessoa calma e presente"],
		emoji: "🧘",
		color: "teal",
		habits: [
			{
				key: "meditate",
				tracker: {
					requires: "templateTrackers",
					preset: () => ({
						type: "session",
						measure: "minutes",
						preset: 2,
						prompt: "felt",
						bell: true,
					}),
					target: 2,
					unit: { en: "min", pt: "min" },
				},
				name: { en: "Meditate", pt: "Meditar" },
				emoji: "🧘",
				timeOfDay: "morning",
				stackAfter: { en: "pour my morning coffee", pt: "passar o café da manhã" },
				twoMinute: { en: "Take ten slow breaths", pt: "Respirar fundo dez vezes" },
				cueLocation: { en: "on the living room couch", pt: "no sofá da sala" },
			},
			{
				key: "journal",
				tracker: {
					requires: "templateTrackers",
					preset: (locale) => ({
						type: "writing",
						measure: "entries",
						prompt: locale === "pt-BR" ? "Uma linha sobre o dia" : "One line about today",
					}),
				},
				name: { en: "Journal", pt: "Escrever no diário" },
				emoji: "📓",
				timeOfDay: "evening",
				twoMinute: { en: "Write one line about today", pt: "Escrever uma linha sobre o dia" },
				stackAfter: { en: "brush my teeth at night", pt: "escovar os dentes à noite" },
			},
		],
	},
	{
		key: "healthy",
		statement: { en: "I take care of my body", pt: "Uma pessoa que cuida bem do corpo" },
		legacy: ["Cuido bem do meu corpo"],
		emoji: "🥗",
		color: "emerald",
		habits: [
			{
				key: "water",
				name: { en: "Drink water", pt: "Beber água" },
				emoji: "💧",
				target: 8,
				unit: { en: "glasses", pt: "copos" },
				timeOfDay: "anytime",
				twoMinute: { en: "Drink one glass now", pt: "Beber um copo agora" },
				environment: { en: "Water bottle always on my desk", pt: "Garrafa sempre na mesa" },
			},
			{
				key: "vegetables",
				tracker: {
					requires: "trackerPhotos",
					preset: (locale) => ({
						type: "photo",
						photoRequired: false,
						prompt: locale === "pt-BR" ? "O que você comeu?" : "What did you eat?",
					}),
				},
				name: { en: "Eat vegetables", pt: "Comer vegetais" },
				emoji: "🥦",
				timeOfDay: "afternoon",
				twoMinute: { en: "Add one vegetable to lunch", pt: "Pôr um vegetal no almoço" },
			},
			{
				key: "sleep",
				tracker: {
					requires: "templateTrackers",
					preset: () => ({ type: "sleep", bedtime: "23:00", grace: 0 }),
				},
				name: { en: "In bed by 11pm", pt: "Deitar até 23h" },
				emoji: "😴",
				timeOfDay: "evening",
				cueTime: "22:30",
				twoMinute: { en: "Put the phone on the charger", pt: "Colocar o celular para carregar" },
			},
		],
	},
	{
		key: "writer",
		statement: { en: "I am a writer", pt: "Uma pessoa que escreve" },
		legacy: ["Sou uma pessoa que escreve"],
		emoji: "✍️",
		color: "violet",
		habits: [
			{
				key: "write",
				tracker: {
					requires: "templateTrackers",
					preset: () => ({ type: "writing", measure: "words" }),
					target: 300,
					unit: { en: "words", pt: "palavras" },
				},
				name: { en: "Write 300 words", pt: "Escrever 300 palavras" },
				emoji: "✍️",
				schedule: { type: "weekdays", days: [1, 2, 3, 4, 5] },
				timeOfDay: "morning",
				cueTime: "08:00",
				cueLocation: { en: "at my desk", pt: "na minha mesa" },
				twoMinute: { en: "Write one sentence", pt: "Escrever uma frase" },
			},
		],
	},
	{
		key: "learner",
		statement: { en: "I never stop learning", pt: "Uma pessoa que aprende sempre" },
		legacy: ["Sou uma pessoa que aprende sempre"],
		emoji: "🧠",
		color: "indigo",
		habits: [
			{
				key: "language",
				tracker: {
					requires: "templateTrackers",
					preset: () => ({ type: "session", measure: "minutes", preset: 15, prompt: "learned" }),
				},
				name: { en: "Practice a language", pt: "Praticar um idioma" },
				emoji: "🗣️",
				target: 15,
				unit: { en: "min", pt: "min" },
				timeOfDay: "anytime",
				stackAfter: { en: "sit on the bus", pt: "sentar no ônibus" },
				twoMinute: { en: "Do one lesson", pt: "Fazer uma lição" },
			},
			{
				key: "instrument",
				tracker: {
					requires: "templateTrackers",
					preset: () => ({ type: "session", measure: "sessions", preset: null }),
				},
				name: { en: "Practice an instrument", pt: "Tocar um instrumento" },
				emoji: "🎸",
				schedule: { type: "weekly", times: 4 },
				timeOfDay: "evening",
				twoMinute: { en: "Play one scale", pt: "Tocar uma escala" },
				environment: {
					en: "Guitar on a stand in the living room",
					pt: "Violão no suporte, no meio da sala",
				},
			},
		],
	},
	{
		key: "early",
		statement: { en: "I am an early riser", pt: "Uma pessoa que acorda cedo" },
		legacy: ["Sou uma pessoa que acorda cedo"],
		emoji: "🌅",
		color: "sky",
		habits: [
			{
				key: "wake",
				tracker: {
					requires: "templateTrackers",
					preset: () => ({ type: "wake", time: "06:30", grace: 10 }),
				},
				name: { en: "Wake up at 6:30", pt: "Acordar às 6h30" },
				emoji: "⏰",
				timeOfDay: "morning",
				cueTime: "06:30",
				twoMinute: {
					en: "Feet on the floor, open the curtains",
					pt: "Pés no chão, abrir a cortina",
				},
				environment: { en: "Alarm across the room", pt: "Despertador longe da cama" },
			},
		],
	},
	{
		key: "organized",
		statement: { en: "I am organized", pt: "Uma pessoa organizada" },
		legacy: ["Sou uma pessoa organizada"],
		emoji: "🗂️",
		color: "stone",
		habits: [
			{
				key: "plan",
				tracker: { requires: "trackerPhaseB", preset: () => ({ type: "plan", size: 3 }) },
				name: { en: "Plan tomorrow", pt: "Planejar o amanhã" },
				emoji: "🗒️",
				schedule: { type: "weekdays", days: [1, 2, 3, 4, 5] },
				timeOfDay: "evening",
				stackAfter: { en: "close my laptop", pt: "fechar o notebook" },
				twoMinute: { en: "Write my top 3 for tomorrow", pt: "Anotar 3 prioridades de amanhã" },
			},
			{
				key: "tidy",
				tracker: {
					requires: "templateTrackers",
					preset: () => ({ type: "session", measure: "minutes", preset: 5 }),
					target: 5,
					unit: { en: "min", pt: "min" },
				},
				name: { en: "Tidy up for 5 minutes", pt: "Arrumar por 5 minutos" },
				emoji: "🧹",
				timeOfDay: "evening",
				twoMinute: { en: "Put one thing back in place", pt: "Guardar uma coisa no lugar" },
			},
		],
	},
	{
		key: "saver",
		statement: { en: "I am good with money", pt: "Uma pessoa que cuida bem do dinheiro" },
		legacy: ["Cuido bem do meu dinheiro"],
		emoji: "💰",
		color: "lime",
		habits: [
			{
				key: "expenses",
				tracker: {
					requires: "templateTrackers",
					preset: (locale) => ({
						type: "expense",
						currency: locale === "pt-BR" ? "BRL" : "USD",
					}),
				},
				name: { en: "Log expenses", pt: "Anotar gastos" },
				emoji: "🧾",
				timeOfDay: "evening",
				twoMinute: {
					en: "Log just today's first purchase",
					pt: "Anotar só a primeira compra do dia",
				},
			},
			{
				key: "impulse",
				tracker: { requires: "templateTrackers", preset: () => ({ type: "slip", cost: "money" }) },
				name: { en: "Impulse buying", pt: "Compras por impulso" },
				emoji: "🛍️",
				kind: "break",
				timeOfDay: "anytime",
				cueLocation: { en: "Shopping apps at night", pt: "Apps de compras à noite" },
				environment: { en: "Delete saved cards from apps", pt: "Apagar cartões salvos nos apps" },
				twoMinute: {
					en: "Wait 30 days before any non-essential purchase",
					pt: "Esperar 30 dias antes de compras não essenciais",
				},
			},
		],
	},
	{
		key: "present",
		statement: {
			en: "I am present with the people I love",
			pt: "Uma pessoa presente para quem ama",
		},
		legacy: ["Estou presente para quem eu amo"],
		emoji: "🫶",
		color: "rose",
		habits: [
			{
				key: "doomscroll",
				tracker: { requires: "templateTrackers", preset: () => ({ type: "slip", cost: "time" }) },
				name: { en: "Doomscrolling", pt: "Rolar o feed sem parar" },
				emoji: "📵",
				kind: "break",
				timeOfDay: "anytime",
				cueLocation: { en: "Phone on the nightstand", pt: "Celular na mesa de cabeceira" },
				environment: {
					en: "Charge the phone outside the bedroom",
					pt: "Carregar o celular fora do quarto",
				},
				bundle: { en: "It steals my mornings and my focus", pt: "Rouba minhas manhãs e meu foco" },
				twoMinute: {
					en: "Log out of social apps after each use",
					pt: "Sair das redes depois de cada uso",
				},
			},
			{
				key: "call",
				tracker: { requires: "templateTrackers", preset: () => ({ type: "connection" }) },
				name: { en: "Call someone I love", pt: "Ligar para alguém que amo" },
				emoji: "📞",
				schedule: { type: "weekly", times: 2 },
				timeOfDay: "evening",
				twoMinute: { en: "Send a voice message", pt: "Mandar um áudio" },
			},
		],
	},
];

function localizeHabit(raw: RawHabit, color: HabitColor, locale: Locale): HabitTemplate {
	const opt = (v: Localized | undefined) => (v ? pick(v, locale) : null);
	const tracker = raw.tracker && FEATURES[raw.tracker.requires] ? raw.tracker : null;
	return {
		key: raw.key,
		name: pick(raw.name, locale),
		emoji: raw.emoji,
		color,
		kind: raw.kind ?? "build",
		target: tracker?.target ?? raw.target ?? 1,
		unit: opt(tracker?.unit ?? raw.unit),
		schedule: raw.schedule ?? { type: "daily" },
		timeOfDay: raw.timeOfDay,
		cueTime: raw.cueTime ?? null,
		cueLocation: opt(raw.cueLocation),
		stackAfter: opt(raw.stackAfter),
		twoMinute: opt(tracker?.twoMinute ?? raw.twoMinute),
		bundle: opt(raw.bundle),
		reward: opt(raw.reward),
		environment: opt(raw.environment),
		tracker: tracker ? tracker.preset(locale) : null,
		requires: raw.tracker?.requires ?? null,
	};
}

/**
 * Identities with their starter habits. Flag-gated templates (the progress
 * photo) are listed only while their flag is on, and tracker presets apply
 * only while theirs is (spec §3.1).
 */
export function identityTemplates(locale: Locale): IdentityTemplate[] {
	return IDENTITIES.map((identity) => ({
		key: identity.key,
		statement: pick(identity.statement, locale),
		emoji: identity.emoji,
		color: identity.color,
		habits: identity.habits
			.filter((h) => !h.onlyWhen || FEATURES[h.onlyWhen])
			.map((h) => localizeHabit(h, identity.color, locale)),
	}));
}

/**
 * Earlier Portuguese wordings of the template statements with today's
 * English one, so identities saved before a rewording still translate.
 */
export function legacyIdentityStatements(): { pt: string; en: string }[] {
	return IDENTITIES.flatMap((raw) =>
		(raw.legacy ?? []).map((pt) => ({ pt, en: raw.statement.en })),
	);
}

/** Case-, accent-, punctuation- and space-insensitive form of a statement. */
function statementKey(statement: string): string {
	return collapseSpaces(foldText(statement).replace(/[^a-z0-9\s]+/g, " "));
}

/**
 * The identity template an identity matches (Annex H §1.2): its statement
 * compared in both languages, ignoring case, accents and punctuation; else
 * its emoji. Drives "Ideas for “{identity}”" in the editor.
 */
export function matchIdentityTemplate(identity: {
	statement: string;
	emoji?: string | null;
}): string | null {
	const key = statementKey(identity.statement ?? "");
	if (key) {
		for (const raw of IDENTITIES) {
			const wordings = [raw.statement.en, raw.statement.pt, ...(raw.legacy ?? [])];
			if (wordings.some((wording) => statementKey(wording) === key)) return raw.key;
		}
	}
	const emoji = identity.emoji?.trim();
	if (emoji) {
		const byEmoji = IDENTITIES.find((raw) => raw.emoji === emoji);
		if (byEmoji) return byEmoji.key;
	}
	return null;
}

/**
 * The form for 1 of the units the templates and the sample data store, in both
 * languages. Units that don't change ("min", "kg") are left out.
 */
const UNIT_SINGULARS: ReadonlyMap<string, string> = new Map([
	["glasses", "glass"],
	["pages", "page"],
	["push-ups", "push-up"],
	["words", "word"],
	["copos", "copo"],
	["flexões", "flexão"],
	["palavras", "palavra"],
	["páginas", "página"],
]);

/**
 * `habit.unit` for an amount: "glass" for 1, "glasses" for the rest. A record
 * holds one form only, so a unit outside the catalog stays as it was typed.
 */
export function unitForCount(unit: string, count: number): string {
	return count === 1 ? (UNIT_SINGULARS.get(unit) ?? unit) : unit;
}

export function habitTemplates(locale: Locale): HabitTemplate[] {
	return identityTemplates(locale).flatMap((identity) => identity.habits);
}

/** Habit icon when no identity gives one (spec §3.1, Annex H §1.2). */
export const DEFAULT_HABIT_EMOJI: Record<HabitKind, string> = { build: "🌱", break: "🚫" };

/**
 * The icon of an `emojiAuto` habit: the linked identity's emoji (for break
 * habits too), else the kind default.
 */
export function autoHabitEmoji(kind: HabitKind, identityEmoji?: string | null): string {
	// Raw records (kept by hydration rule 2) may hold anything here.
	const own = typeof identityEmoji === "string" ? identityEmoji.trim() : "";
	if (own) return own;
	return kind === "break" ? DEFAULT_HABIT_EMOJI.break : DEFAULT_HABIT_EMOJI.build;
}

/** Curated emoji for the habit/identity picker. */
export const EMOJI_CHOICES = [
	"🌱",
	"🚫",
	"✨",
	"📖",
	"📚",
	"✍️",
	"🧘",
	"🏃",
	"💪",
	"🚶",
	"🚴",
	"🏊",
	"🧗",
	"⚽",
	"💧",
	"🥦",
	"🍎",
	"🥗",
	"😴",
	"⏰",
	"🌅",
	"☀️",
	"🌙",
	"🧠",
	"🗣️",
	"🎸",
	"🎹",
	"🎨",
	"📷",
	"💻",
	"🧾",
	"💰",
	"🗒️",
	"🧹",
	"🪴",
	"🐕",
	"📞",
	"🫶",
	"🙏",
	"😊",
	"🦷",
	"💊",
	"🚭",
	"📵",
	"🍷",
	"🍬",
	"🛍️",
	"🎮",
	"📺",
	"☕",
] as const;
