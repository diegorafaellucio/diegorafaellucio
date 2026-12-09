import { useState } from "react";
import {
  Activity,
  Trophy,
  BookOpen,
  ArrowDownRight,
  ChevronDown,
} from "lucide-react";

export default function Highlights({ t }) {
  const [active, select] = useState(null);
  const items = [
    {
      icon: Activity,
      title: t("Biometric verification", "Verificação biométrica"),
      subtitle: t(
        "API latency · 450 ms to 120 ms",
        "Latência da API · de 450 ms para 120 ms",
      ),
      description: t(
        "I built biometric verification services that handle more than five million requests a month. With model quantization, ONNX Runtime and GPU acceleration, I cut API latency by 73%, from 450 ms to 120 ms. I also built document automation systems for six financial institutions.",
        "Desenvolvi serviços de verificação biométrica que processam mais de cinco milhões de requisições por mês. Com quantização de modelos, ONNX Runtime e aceleração por GPU, reduzi a latência da API em 73%, de 450 ms para 120 ms. Também desenvolvi sistemas de automação de documentos para seis instituições financeiras.",
      ),
      href: "#experience",
      link: t("Explore experience", "Ver experiência"),
    },
    {
      icon: Trophy,
      title: t("Two IEEE awards", "Dois prêmios IEEE"),
      subtitle: t("Ocular biometrics · 2020", "Biometria ocular · 2020"),
      description: t(
        "My work on recognizing people from the area around the eyes took first place in the periocular biometrics competition at IEEE WCCI 2020. I also placed second in the sclera segmentation competition at IEEE IJCB 2020.",
        "Conquistei o primeiro lugar na competição de biometria periocular do IEEE WCCI 2020 com uma pesquisa sobre reconhecimento de pessoas pela região ao redor dos olhos. Também fiquei em segundo lugar na competição de segmentação da esclera do IEEE IJCB 2020.",
      ),
      href: "#work",
      link: t("Explore the projects", "Ver projetos"),
    },
    {
      icon: BookOpen,
      title: "Nature Communications",
      subtitle: t(
        "Federated learning · 2022 & 2025",
        "Aprendizado federado · 2022 e 2025",
      ),
      description: t(
        "I co-authored two studies on brain tumor segmentation. We investigated how hospitals can train a shared model without moving patient scans off site and how to compare the performance of algorithms across institutions.",
        "Sou coautor de dois estudos sobre segmentação de tumores cerebrais. Investigamos como hospitais podem treinar um modelo em conjunto mantendo os exames em cada instituição e como comparar o desempenho de algoritmos entre hospitais.",
      ),
      href: "#research",
      link: t("Browse publications", "Ver publicações"),
    },
  ];
  const item = items[active];
  return (
    <aside
      aria-label={t("Career highlights", "Destaques da carreira")}
      className="highlights"
    >
      <div className="highlights-grid">
        {items.map(({ icon: Icon, title, subtitle }, i) => (
          <button
            key={i}
            aria-expanded={active === i}
            aria-controls="highlight-info"
            onClick={() => select(active === i ? null : i)}
          >
            <Icon className="symbol" size={25} strokeWidth={1.75} />
            <span>
              <strong>{title}</strong>
              <span>{subtitle}</span>
            </span>
            <ChevronDown size={16} className="chevron" />
          </button>
        ))}
      </div>
      <div id="highlight-info" hidden={!item}>
        {item && (
          <div key={active}>
            <p>{item.description}</p>
            <a className="more" href={item.href}>
              {item.link}
              <ArrowDownRight size={17} />
            </a>
          </div>
        )}
      </div>
    </aside>
  );
}
