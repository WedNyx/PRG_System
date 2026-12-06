import type { NextConfig } from "next";
import pacote from "./package.json";

/**
 * Cabeçalhos de segurança (v0.37.5), em todas as páginas e rotas:
 * - frame-ancestors / X-Frame-Options: nenhum outro site pode “embrulhar” a plataforma num iframe para enganar alguém;
 * - nosniff: o navegador não “adivinha” o tipo de um arquivo (imagem enviada não vira script);
 * - Referrer-Policy: links para fora não levam o endereço completo da página (ids de campanha, convites);
 * - Permissions-Policy: câmera, microfone e localização desligados (a plataforma não usa; tela cheia e área de transferência continuam);
 * - HSTS: sempre HTTPS.
 * Sem CSP completa de scripts: o tema é aplicado por um script embutido antes da página aparecer (evita piscar).
 */
const SEGURANCA = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // v0.38.4: a versão entra no HTML já na hora do build (o rodapé não mostra mais um número velho até o navegador perguntar).
  env: { NEXT_PUBLIC_PRG_VERSAO: pacote.version },
  async headers() {
    return [{ source: "/:path*", headers: SEGURANCA }];
  },
};

export default nextConfig;
