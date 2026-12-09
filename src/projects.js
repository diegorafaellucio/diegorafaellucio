import iris from "../img/iris.webp";
import vision from "../img/vision.webp";
import brain from "../img/brain.webp";

export function projects(t) {
  return [
    {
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
