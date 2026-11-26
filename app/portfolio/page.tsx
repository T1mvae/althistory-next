import { getUniverses } from '@/lib/universes';
import { PortfolioView, type PortfolioContent } from '@/components/PortfolioView';
import type { Locale } from '@/lib/types';

/** Hand-written case-study copy in every locale (no machine translation). */
const CONTENT: Record<Locale, PortfolioContent> = {
  en: {
    kicker: 'Project Case Study',
    title: 'AltHistory — worldbuilding as a research & systems-design practice',
    intro:
      'A long-running personal project: a structured archive of alternate-historical worlds, built from a Markdown research archive, historical research and multilingual documentation.',
    overview: {
      label: 'Overview',
      text: 'AltHistory is a collection of internally-consistent alternate timelines. Each world begins from a documented point of divergence and is developed through cascading consequences across politics, economy, religion and culture — fiction treated as a modelling exercise.',
    },
    role: {
      label: 'My role',
      text: 'Sole author and designer: historical research, world logic, the canon-and-draft method, the multilingual content model, and the presentation layer (this site, generated with Next.js from the Markdown archive).',
    },
    toolsLabel: 'Tools',
    tools: ['Markdown archive', 'Historical research', 'Cartography', 'Timeline design', 'Next.js / TypeScript', 'Tailwind CSS', 'DeepL'],
    processLabel: 'Process',
    process: [
      { title: 'Define the divergence', desc: 'Establish a single, documented point where history changes — and the real constraints around it.' },
      { title: 'Model the cascade', desc: 'Trace consequences across politics, economy, religion and culture, keeping each step plausible.' },
      { title: 'Structure the canon', desc: 'Keep every world in the same shape — a canon of decisions plus a chronology — so it can be compared, published and translated.' },
      { title: 'Document & present', desc: 'Publish it as a navigable archive with full texts, chronologies and multilingual versions.' },
    ],
    skillsLabel: 'Skills',
    skills: [
      { title: 'Research', desc: 'Grounding each premise in real historical conditions.' },
      { title: 'Historical analysis', desc: 'Reasoning about cause, contingency and consequence.' },
      { title: 'Systems thinking', desc: 'Modelling how political, economic and cultural systems interact.' },
      { title: 'Worldbuilding', desc: 'Designing coherent, original settings at scale.' },
      { title: 'Narrative design', desc: 'Turning a model into readable institutions and figures.' },
      { title: 'Knowledge organisation', desc: 'A consistent archive of 90+ worlds with an index, canon and drafts.' },
      { title: 'Data structuring', desc: 'Consistent sections, statuses, categories and chronologies.' },
      { title: 'Multilingual presentation', desc: 'Publishing the same archive in four languages, with fallbacks.' },
    ],
    selectedLabel: 'Selected universes',
    cta: 'Browse the full archive →',
  },
  ru: {
    kicker: 'Кейс проекта',
    title: 'AltHistory — миростроительство как исследовательская и системная практика',
    intro:
      'Многолетний личный проект: структурированный архив альтернативно-исторических миров, собранный из markdown-архива, исторических исследований и многоязычной документации.',
    overview: {
      label: 'Обзор',
      text: 'AltHistory — собрание внутренне непротиворечивых альтернативных историй. Каждый мир начинается с чётко зафиксированной точки расхождения и развивается через цепочку последствий в политике, экономике, религии и культуре — художественный вымысел как упражнение в моделировании.',
    },
    role: {
      label: 'Моя роль',
      text: 'Единственный автор и дизайнер: исторические исследования, логика миров, метод «канон и черновик», многоязычная модель контента и витрина — этот сайт, который собирается на Next.js прямо из markdown-архива.',
    },
    toolsLabel: 'Инструменты',
    tools: ['Markdown-архив', 'Исторические исследования', 'Картография', 'Проектирование хронологий', 'Next.js / TypeScript', 'Tailwind CSS', 'DeepL'],
    processLabel: 'Процесс',
    process: [
      { title: 'Задать развилку', desc: 'Зафиксировать одну точку, где история меняется, и реальные ограничения вокруг неё.' },
      { title: 'Смоделировать каскад', desc: 'Проследить последствия в политике, экономике, религии и культуре, сохраняя правдоподобие каждого шага.' },
      { title: 'Структурировать канон', desc: 'Держать каждый мир в одной форме — канон решений плюс хронология, — чтобы миры можно было сравнивать, публиковать и переводить.' },
      { title: 'Оформить и показать', desc: 'Опубликовать всё как навигируемый архив с полными текстами, хронологиями и версиями на нескольких языках.' },
    ],
    skillsLabel: 'Навыки',
    skills: [
      { title: 'Исследование', desc: 'Каждая посылка опирается на реальные исторические условия.' },
      { title: 'Исторический анализ', desc: 'Рассуждение о причинах, случайности и последствиях.' },
      { title: 'Системное мышление', desc: 'Моделирование взаимодействия политических, экономических и культурных систем.' },
      { title: 'Миростроительство', desc: 'Проектирование цельных оригинальных сеттингов большого масштаба.' },
      { title: 'Нарративный дизайн', desc: 'Превращение модели в понятные институты и персонажей.' },
      { title: 'Организация знаний', desc: 'Единый архив из 90+ миров с указателем, каноном и черновиками.' },
      { title: 'Структурирование данных', desc: 'Единые разделы, статусы, категории и хронологии.' },
      { title: 'Многоязычная подача', desc: 'Один архив на четырёх языках с откатом на оригинал.' },
    ],
    selectedLabel: 'Избранные вселенные',
    cta: 'Весь архив →',
  },
  uk: {
    kicker: 'Кейс проєкту',
    title: 'AltHistory — світобудування як дослідницька та системна практика',
    intro:
      'Багаторічний особистий проєкт: структурований архів альтернативно-історичних світів, зібраний із markdown-архіву, історичних досліджень і багатомовної документації.',
    overview: {
      label: 'Огляд',
      text: 'AltHistory — зібрання внутрішньо несуперечливих альтернативних історій. Кожен світ починається з чітко зафіксованої точки розходження й розвивається через ланцюг наслідків у політиці, економіці, релігії та культурі — художня вигадка як вправа з моделювання.',
    },
    role: {
      label: 'Моя роль',
      text: 'Єдиний автор і дизайнер: історичні дослідження, логіка світів, метод «канон і чернетка», багатомовна модель контенту та вітрина — цей сайт, що збирається на Next.js безпосередньо з markdown-архіву.',
    },
    toolsLabel: 'Інструменти',
    tools: ['Markdown-архів', 'Історичні дослідження', 'Картографія', 'Проєктування хронологій', 'Next.js / TypeScript', 'Tailwind CSS', 'DeepL'],
    processLabel: 'Процес',
    process: [
      { title: 'Визначити розвилку', desc: 'Зафіксувати одну точку, де історія змінюється, і реальні обмеження довкола неї.' },
      { title: 'Змоделювати каскад', desc: 'Простежити наслідки в політиці, економіці, релігії та культурі, зберігаючи правдоподібність кожного кроку.' },
      { title: 'Структурувати канон', desc: 'Тримати кожен світ в одній формі — канон рішень плюс хронологія, — щоб світи можна було порівнювати, публікувати й перекладати.' },
      { title: 'Оформити й показати', desc: 'Опублікувати все як навігований архів із повними текстами, хронологіями та версіями кількома мовами.' },
    ],
    skillsLabel: 'Навички',
    skills: [
      { title: 'Дослідження', desc: 'Кожне припущення спирається на реальні історичні умови.' },
      { title: 'Історичний аналіз', desc: 'Міркування про причини, випадковість і наслідки.' },
      { title: 'Системне мислення', desc: 'Моделювання взаємодії політичних, економічних і культурних систем.' },
      { title: 'Світобудування', desc: 'Проєктування цілісних оригінальних сетингів великого масштабу.' },
      { title: 'Наративний дизайн', desc: 'Перетворення моделі на зрозумілі інституції та персонажів.' },
      { title: 'Організація знань', desc: 'Єдиний архів із 90+ світів із покажчиком, каноном і чернетками.' },
      { title: 'Структурування даних', desc: 'Єдині розділи, статуси, категорії та хронології.' },
      { title: 'Багатомовна подача', desc: 'Один архів чотирма мовами з відкатом на оригінал.' },
    ],
    selectedLabel: 'Вибрані всесвіти',
    cta: 'Весь архів →',
  },
  pt: {
    kicker: 'Estudo de caso do projeto',
    title: 'AltHistory — a construção de mundos como prática de investigação e de design de sistemas',
    intro:
      'Um projeto pessoal de longa duração: um arquivo estruturado de mundos de história alternativa, construído a partir de um arquivo de investigação em Markdown, de pesquisa histórica e de documentação multilingue.',
    overview: {
      label: 'Visão geral',
      text: 'O AltHistory é uma coleção de linhas temporais alternativas internamente coerentes. Cada mundo parte de um ponto de divergência bem documentado e desenvolve-se através de consequências em cadeia na política, na economia, na religião e na cultura — a ficção tratada como um exercício de modelação.',
    },
    role: {
      label: 'O meu papel',
      text: 'Autor e designer único: investigação histórica, lógica dos mundos, o método «cânone e rascunho», o modelo de conteúdos multilingue e a camada de apresentação — este site, gerado com Next.js diretamente a partir do arquivo em Markdown.',
    },
    toolsLabel: 'Ferramentas',
    tools: ['Arquivo em Markdown', 'Investigação histórica', 'Cartografia', 'Design de cronologias', 'Next.js / TypeScript', 'Tailwind CSS', 'DeepL'],
    processLabel: 'Processo',
    process: [
      { title: 'Definir a divergência', desc: 'Estabelecer um único ponto documentado em que a história muda — e as restrições reais à sua volta.' },
      { title: 'Modelar a cascata', desc: 'Seguir as consequências na política, na economia, na religião e na cultura, mantendo cada passo plausível.' },
      { title: 'Estruturar o cânone', desc: 'Manter cada mundo na mesma forma — um cânone de decisões mais uma cronologia — para que possa ser comparado, publicado e traduzido.' },
      { title: 'Documentar e apresentar', desc: 'Publicar tudo como um arquivo navegável, com textos completos, cronologias e versões em várias línguas.' },
    ],
    skillsLabel: 'Competências',
    skills: [
      { title: 'Investigação', desc: 'Fundamentar cada premissa em condições históricas reais.' },
      { title: 'Análise histórica', desc: 'Raciocinar sobre causas, contingência e consequências.' },
      { title: 'Pensamento sistémico', desc: 'Modelar a interação entre sistemas políticos, económicos e culturais.' },
      { title: 'Construção de mundos', desc: 'Conceber cenários originais e coerentes em grande escala.' },
      { title: 'Design narrativo', desc: 'Transformar um modelo em instituições e personagens legíveis.' },
      { title: 'Organização do conhecimento', desc: 'Um arquivo coerente de mais de 90 mundos, com índice, cânone e rascunhos.' },
      { title: 'Estruturação de dados', desc: 'Secções, estados, categorias e cronologias consistentes.' },
      { title: 'Apresentação multilingue', desc: 'Publicar o mesmo arquivo em quatro línguas, com recurso ao original.' },
    ],
    selectedLabel: 'Universos em destaque',
    cta: 'Ver todo o arquivo →',
  },
};

export default async function Page() {
  const universes = await getUniverses();
  const selected = universes.filter((u) => u.featured).slice(0, 3);
  return <PortfolioView content={CONTENT} selected={selected.length ? selected : universes.slice(0, 3)} />;
}
