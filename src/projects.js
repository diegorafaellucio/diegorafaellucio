import rag from "../img/rag.svg";
import agents from "../img/agents.svg";
import iris from "../img/iris.webp";
import vision from "../img/vision.webp";
import brain from "../img/brain.webp";

export function projects(t) {
  return [
    {
      group: "vision",
      image: "/biometrics.svg",
      category: t("Biometrics · 2026", "Biometria · 2026"),
      title: t("Facial recognition API", "API de reconhecimento facial"),
      summary: t(
        "I built an API that connects enrollment and recognition to a dedicated facial feature extraction service.",
        "Criei uma API que integra cadastro e reconhecimento a um serviço de extração de características faciais.",
      ),
      org: t("Private project · July 2026", "Projeto privado · Julho de 2026"),
      tags: ["Python", "FastAPI", "React"],
      body: t(
        "Enrollment and recognition both need a numerical representation of a face. I built a FastAPI layer that coordinates the requests from a React interface and delegates feature extraction to a separate service.",
        "O cadastro e o reconhecimento precisam de uma representação numérica do rosto. Desenvolvi uma API em FastAPI que coordena as solicitações da interface em React e delega a extração de características a um serviço separado.",
      ),
      outcome: t(
        "Both workflows use the same feature extraction service. The interface only needs to call the API.",
        "Os dois fluxos usam o mesmo serviço de extração. A interface se comunica apenas com a API.",
      ),
      link: "#contact",
      label: t("Discuss the architecture", "Conversar sobre a arquitetura"),
    },
    {
      group: "vision",
      summary: t(
        "I cut processing time by 35% by optimizing model inference for quality inspection across production sites.",
        "Reduzi em 35% o tempo de processamento ao otimizar a inferência na inspeção de qualidade em várias unidades industriais.",
      ),
      image: vision,
      category: t("Computer vision", "Visão computacional"),
      title: t("Industrial inspection", "Inspeção industrial"),
      org: "Ecotrace",
      tags: ["Python", "PyTorch", "Neo4j"],
      body: t(
        "At Ecotrace, I helped bring a computer vision system for quality inspection to multiple production sites. I improved the inference pipeline, cutting processing time by 35%, and used graph databases to trace relationships between products.",
        "Na Ecotrace, ajudei a levar um sistema de visão computacional para inspeção de qualidade a várias unidades industriais. Reduzi o tempo de processamento em 35% ao otimizar a inferência e usei bancos de dados de grafos para rastrear relações entre produtos.",
      ),
      link: "#experience",
      label: t("Explore my experience", "Ver minha experiência"),
    },
    {
      group: "gen",
      image: agents,
      category: t(
        "AI agents · Personal project",
        "Agentes de IA · Projeto pessoal",
      ),
      title: t("Multi-agent writing workflow", "Escrita com múltiplos agentes"),
      summary: t(
        "Three AI agents divide the work of researching, drafting and reviewing a text.",
        "Três agentes de IA dividem as tarefas de pesquisa, redação e revisão.",
      ),
      org: t("Personal project · 2024", "Projeto pessoal · 2024"),
      tags: ["Python", "LangGraph", "GPT-4", "Claude", "Redis"],
      body: t(
        "I used LangGraph to coordinate three agents. A researcher gathers material, a writer prepares a draft, and a critic reviews it. I used Redis to keep track of the workflow and implemented error handling so each step can pass its work to the next.",
        "Usei o LangGraph para coordenar três agentes. Um pesquisador reúne o material, um redator prepara o texto e um revisor avalia o resultado. Usei o Redis para acompanhar o estado do fluxo e implementei o tratamento de erros na passagem de uma etapa para a outra.",
      ),
      link: "#contact",
      label: t("Discuss this project", "Conversar sobre o projeto"),
    },
    {
      group: "gen",
      image: rag,
      category: t(
        "Generative AI · Personal project",
        "IA generativa · Projeto pessoal",
      ),
      title: t("Document Q&A with RAG", "Perguntas e respostas com RAG"),
      summary: t(
        "Ask a question across multiple PDFs and retrieve relevant passages by meaning.",
        "Uma pergunta, vários PDFs. A busca semântica encontra os trechos relevantes.",
      ),
      org: t("Personal project · 2024", "Projeto pessoal · 2024"),
      tags: [
        "Python",
        "LangChain",
        "GPT-4",
        "Pinecone",
        "FastAPI",
        "Streamlit",
      ],
      body: t(
        "I built a tool for answering technical questions across a collection of PDFs. It splits documents into passages, indexes their embeddings in Pinecone, then retrieves the passages closest to each question. LangChain supplies that context to GPT-4 to generate an answer.",
        "Criei uma ferramenta para responder a perguntas técnicas sobre vários PDFs. Ela divide os documentos em trechos, armazena suas representações vetoriais no Pinecone e recupera os trechos mais próximos da pergunta. O LangChain envia esse contexto ao GPT-4 para gerar a resposta.",
      ),
      link: "#contact",
      label: t("Discuss this project", "Conversar sobre o projeto"),
    },
    {
      group: "systems",
      image: "/agriculture.svg",
      category: t("Data engineering · 2026", "Engenharia de dados · 2026"),
      title: t("Agricultural ERP migration", "Migração de ERP agrícola"),
      summary: t(
        "I built checks to compare inventory balances in MySQL and PostgreSQL during a system migration.",
        "Criei verificações para comparar saldos de estoque no MySQL e no PostgreSQL durante a migração.",
      ),
      org: t(
        "Private project · December 2026",
        "Projeto privado · Dezembro de 2026",
      ),
      body: t(
        "The new ERP needed to preserve inventory balances from a legacy database. I worked on the migration from MySQL to PostgreSQL, built reconciliation checks and tested the restore process. I also worked on the API and the React screens for tracking production by harvest.",
        "O novo ERP precisava preservar os saldos de estoque do sistema anterior. Trabalhei na migração de MySQL para PostgreSQL, criei verificações de conciliação e testei a restauração dos dados. Também atuei na API e nas telas em React para acompanhar a produção por safra.",
      ),
      outcome: t(
        "The team can identify discrepancies between the two databases without modifying the source records.",
        "A equipe consegue identificar divergências entre as bases sem alterar os registros de origem.",
      ),
      tags: [
        "PostgreSQL",
        "MySQL",
        "FastAPI",
        "SQLAlchemy",
        "React",
        "TypeScript",
      ],
      link: "#contact",
      label: t("Discuss the migration", "Conversar sobre a migração"),
    },
    {
      group: "systems",
      image: "/logs.svg",
      category: t("Public code · Python", "Código público · Python"),
      title: t("AI agent log analyzer", "Analisador de logs de agentes"),
      summary: t(
        "A command-line tool that finds recurring errors and counts messages by severity across log files.",
        "Uma ferramenta de linha de comando que identifica erros recorrentes e conta mensagens por nível de severidade.",
      ),
      org: t("Public repository · 2025", "Repositório público · 2025"),
      tags: ["Python", "CLI", "Regex"],
      body: t(
        "To see which failures repeat across agent runs, I wrote a Python tool that reads a log file or a whole directory. It parses each entry with regular expressions and uses Counter to group recurring errors and responses.",
        "Para descobrir quais falhas se repetem entre execuções de agentes, escrevi uma ferramenta em Python que lê um arquivo ou diretório de logs. Usei expressões regulares para interpretar os registros e Counter para agrupar erros e respostas recorrentes.",
      ),
      outcome: t(
        "Run it on the sample logs in the repository to see message counts and frequent errors in the terminal.",
        "Com os logs de exemplo do repositório, é possível ver no terminal a contagem de mensagens e os erros mais frequentes.",
      ),
      link: "https://github.com/diegorafaellucio/ai_agent_log_analyzer",
      label: t("View code on GitHub", "Ver código no GitHub"),
    },
    {
      group: "research",
      summary: t(
        "I studied how lighting, pupil size and camera sensors affect recognition from the eye region.",
        "Estudei como a iluminação, o tamanho da pupila e o sensor da câmera afetam o reconhecimento pela região dos olhos.",
      ),
      image: iris,
      category: t("Biometrics", "Biometria"),
      title: t("Ocular recognition", "Reconhecimento ocular"),
      org: "UFPR · Vision, Robotics and Imaging",
      tags: ["PyTorch", "OpenCV", "TensorFlow"],
      body: t(
        "How much of a face does a recognition system need? During my PhD, I trained neural networks to recognize people from the region around their eyes. My research explored how changes in lighting, pupil size and camera sensors affect recognition.",
        "Que parte do rosto é necessária para reconhecer uma pessoa? No doutorado, treinei redes neurais para reconhecer pessoas pela região ao redor dos olhos. Estudei como a iluminação, o tamanho da pupila e o sensor da câmera afetam o reconhecimento.",
      ),
      link: "https://doi.org/10.1007/s11063-025-11731-3",
      label: t("Read the ORCNet paper", "Ler o artigo sobre o ORCNet"),
    },
    {
      group: "research",
      summary: t(
        "I co-authored research on training brain tumor segmentation models while keeping scans at each hospital.",
        "Sou coautor de pesquisas sobre segmentação de tumores cerebrais em que os exames permanecem em cada hospital.",
      ),
      image: brain,
      category: t("Medical imaging", "Imagens médicas"),
      title: t("Federated learning", "Aprendizado federado"),
      org: "Nature Communications · 2022 / 2025",
      tags: ["FeTS", "MRI", t("Segmentation", "Segmentação")],
      body: t(
        "How can hospitals train a shared model while keeping patient scans on site? I co-authored research on federated learning for brain tumor segmentation and on how to compare algorithms fairly across participating institutions.",
        "Como hospitais podem treinar um modelo em conjunto mantendo os exames em cada instituição? Sou coautor de pesquisas sobre aprendizado federado para segmentação de tumores cerebrais e avaliação justa de algoritmos entre as instituições participantes.",
      ),
      link: "https://scholar.google.com/scholar?q=Towards+fair+decentralized+benchmarking+FeTS+Lucio",
      label: t("Find the paper on Scholar", "Buscar artigo no Scholar"),
    },
  ];
}
