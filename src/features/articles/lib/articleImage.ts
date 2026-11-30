import type { Article } from "../types";
import { safeUrl } from "@/shared/lib";
import image1 from "@/assets/Images/Image-1.jpg";
import image2 from "@/assets/Images/Image-2.jpg";
import image3 from "@/assets/Images/Image-3.jpg";
import image4 from "@/assets/Images/Image-4.jpg";
import image5 from "@/assets/Images/Image-5.jpg";
import image6 from "@/assets/Images/Image-6.jpg";
import image7 from "@/assets/Images/Image-7.jpg";
import image8 from "@/assets/Images/Image-8.png";
import image9 from "@/assets/Images/Image-9.png";
import image10 from "@/assets/Images/Image-10.jpg";
import image11 from "@/assets/Images/Image-11.jpg";

// Mapeamento individual para cada notícia do banco com imagens distintas
const localNewsImages: Record<string, string> = {
  // Notícias acadêmicas (seed principal)
  "noticia-workshop-python": image2,
  "noticia-bem-estar": image7,
  "noticia-quimica-lab": image4,
  "noticia-biodiversidade": image6,
  "noticia-alimentos-sensorial": image8,
  "noticia-matematica-aplicada": image5,
  "noticia-estagio-dev": image10,
  "noticia-projeto-biodiversidade": image3,
  "noticia-bolsa-nutricao": image1,
  "noticia-curso-python": image9,
  "noticia-projeto-agua": image11,
  "noticia-curso-seguranca-alimentos": image8,

  // Notícias das migrations iniciais (retrocompatibilidade)
  "ciclo-formacao-continuada-dai-anapne": image1,
  "concurso-cultural-raizes-em-movimento": image3,
  "semana-informatica-2026-porto-franco": image2,
  "oficina-projetos-pibic-pibit-ifma": image4,
  "vii-workshop-informatica-ifma": image5,
  "vii-edifica-projetos-de-impacto": image6,
};

const fallbackImages = [image1, image2, image3, image4, image5, image6, image7, image8, image9, image10, image11];

function getHashImage(slug: string): string {
  let hash = 0;
  for (let i = 0; i < slug.length; i++) {
    hash = (hash << 5) - hash + slug.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % fallbackImages.length;
  return fallbackImages[index];
}

export const articleImage = (article: Article) =>
  safeUrl(article.cover_url) || localNewsImages[article.slug] || getHashImage(article.slug || "default");
